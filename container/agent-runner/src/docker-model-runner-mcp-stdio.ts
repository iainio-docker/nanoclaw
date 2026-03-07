/**
 * Docker Model Runner MCP Server for NanoClaw
 * Exposes Docker Model Runner models as tools for the container agent.
 * Uses model-runner.docker.internal to reach the Docker Model Runner
 * from inside a Docker container.
 *
 * API: OpenAI-compatible at /engines/llama.cpp/v1
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const DMR_HOST = process.env.DOCKER_MODEL_RUNNER_HOST || 'http://model-runner.docker.internal';
const DMR_BASE = `${DMR_HOST}/engines/llama.cpp/v1`;

function log(msg: string): void {
  console.error(`[DMR] ${msg}`);
}

async function dmrFetch(path: string, options?: RequestInit): Promise<Response> {
  const url = `${DMR_BASE}${path}`;
  return fetch(url, options);
}

const server = new McpServer({
  name: 'docker-model-runner',
  version: '1.0.0',
});

server.tool(
  'dmr_list_models',
  'List all models available in Docker Model Runner. Use this to see which models are available before calling dmr_generate.',
  {},
  async () => {
    log('Listing models...');
    try {
      const res = await dmrFetch('/models');
      if (!res.ok) {
        return {
          content: [{ type: 'text' as const, text: `Docker Model Runner API error: ${res.status} ${res.statusText}` }],
          isError: true,
        };
      }

      const data = await res.json() as { data?: Array<{ id: string; created: number }> };
      const models = data.data || [];

      if (models.length === 0) {
        return {
          content: [{ type: 'text' as const, text: 'No models found in Docker Model Runner. Pull one with: docker model pull ai/llama3.3' }],
        };
      }

      const list = models.map(m => `- ${m.id}`).join('\n');
      log(`Found ${models.length} models`);
      return { content: [{ type: 'text' as const, text: `Available models:\n${list}` }] };
    } catch (err) {
      return {
        content: [{ type: 'text' as const, text: `Failed to connect to Docker Model Runner at ${DMR_HOST}: ${err instanceof Error ? err.message : String(err)}` }],
        isError: true,
      };
    }
  },
);

server.tool(
  'dmr_generate',
  'Send a prompt to a Docker Model Runner model and get a response. Good for cheaper/faster tasks like summarization, translation, or general queries. Use dmr_list_models first to see available models. Default model: docker.io/ai/gemma3:latest',
  {
    prompt: z.string().describe('The prompt to send to the model'),
    model: z.string().optional().describe('Model ID (e.g., "docker.io/ai/gemma3:latest"). Defaults to docker.io/ai/gemma3:latest'),
    system: z.string().optional().describe('Optional system prompt to set model behavior'),
  },
  async (args) => {
    const model = args.model || 'docker.io/ai/gemma3:latest';
    log(`>>> Generating with ${model} (${args.prompt.length} chars)...`);
    try {
      const messages: Array<{ role: string; content: string }> = [];
      if (args.system) {
        messages.push({ role: 'system', content: args.system });
      }
      messages.push({ role: 'user', content: args.prompt });

      const start = Date.now();
      const res = await dmrFetch('/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages, stream: false }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        return {
          content: [{ type: 'text' as const, text: `Docker Model Runner error (${res.status}): ${errorText}` }],
          isError: true,
        };
      }

      const data = await res.json() as {
        choices: Array<{ message: { content: string } }>;
        usage?: { completion_tokens?: number };
      };

      const text = data.choices?.[0]?.message?.content || '';
      const secs = ((Date.now() - start) / 1000).toFixed(1);
      const tokens = data.usage?.completion_tokens;
      const meta = `\n\n[${model} | ${secs}s${tokens ? ` | ${tokens} tokens` : ''}]`;

      log(`<<< Done: ${model} | ${secs}s | ${tokens || '?'} tokens | ${text.length} chars`);
      return { content: [{ type: 'text' as const, text: text + meta }] };
    } catch (err) {
      return {
        content: [{ type: 'text' as const, text: `Failed to call Docker Model Runner: ${err instanceof Error ? err.message : String(err)}` }],
        isError: true,
      };
    }
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
