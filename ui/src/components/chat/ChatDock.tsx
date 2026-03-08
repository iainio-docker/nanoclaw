'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useUIStore, type ChatMessage } from '@/store/ui-store'
import { sendChat } from '@/lib/api-client'

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user'
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-2`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
          isUser
            ? 'bg-indigo-600/80 text-white'
            : 'glass text-white/90'
        }`}
      >
        {msg.streaming ? (
          <span>
            {msg.content}
            <span className="ml-0.5 inline-block w-1.5 h-3.5 bg-white/60 animate-pulse rounded-sm" />
          </span>
        ) : (
          msg.content
        )}
      </div>
    </motion.div>
  )
}

export function ChatDock() {
  const [expanded, setExpanded] = useState(false)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const chatMessages = useUIStore((s) => s.chatMessages)
  const addChatMessage = useUIStore((s) => s.addChatMessage)
  const appendStreamToken = useUIStore((s) => s.appendStreamToken)
  const finalizeStream = useUIStore((s) => s.finalizeStream)
  const streamingContent = useUIStore((s) => s.streamingContent)
  const applyPatch = useUIStore((s) => s.applyPatch)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Auto-scroll to bottom
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [chatMessages, streamingContent])

  // Focus input when expanded
  useEffect(() => {
    if (expanded) inputRef.current?.focus()
  }, [expanded])

  const send = useCallback(async () => {
    const text = input.trim()
    if (!text || sending) return

    setInput('')
    setSending(true)
    setExpanded(true)

    const userMsgId = `u-${Date.now()}`
    addChatMessage({ id: userMsgId, role: 'user', content: text, timestamp: Date.now() })

    const assistantMsgId = `a-${Date.now()}`
    addChatMessage({ id: assistantMsgId, role: 'assistant', content: '', streaming: true, timestamp: Date.now() })

    try {
      const data = await sendChat({ message: text })
      appendStreamToken(data.response)
      // Apply any UI patches the intent classifier returned
      if (data.patches) {
        for (const patch of data.patches) applyPatch(patch)
      }
    } catch (err) {
      appendStreamToken(`[Error: ${err instanceof Error ? err.message : 'unknown'}]`)
    } finally {
      finalizeStream(assistantMsgId)
      setSending(false)
    }
  }, [input, sending, addChatMessage, appendStreamToken, finalizeStream])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      send()
    }
  }

  // Combine confirmed messages + current streaming content
  const displayMessages = chatMessages.map((m) =>
    m.streaming ? { ...m, content: streamingContent || m.content } : m,
  )

  return (
    <motion.div
      layout
      className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-50"
    >
      <motion.div
        layout
        className="glass-heavy shadow-[0_8px_64px_rgba(0,0,0,0.5)] overflow-hidden"
      >
        {/* Message list */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 240, opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            >
              <div
                ref={listRef}
                className="h-60 overflow-y-auto px-4 pt-4 pb-2 scroll-smooth"
                aria-live="polite"
                aria-label="Chat messages"
              >
                {displayMessages.length === 0 && (
                  <p className="text-white/30 text-sm text-center mt-8">
                    Ask anything about your agents, tasks, or schedule.
                  </p>
                )}
                <AnimatePresence mode="popLayout">
                  {displayMessages.map((m) => (
                    <MessageBubble key={m.id} msg={m} />
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input row */}
        <div className="flex items-end gap-2 px-4 py-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setExpanded(true)}
            onKeyDown={handleKeyDown}
            placeholder="Ask NanoClaw… (⌘↵ to send)"
            rows={1}
            aria-label="Chat input"
            className="flex-1 resize-none bg-transparent text-sm text-white placeholder-white/30 focus:outline-none max-h-24 leading-relaxed"
            style={{ fieldSizing: 'content' } as React.CSSProperties}
          />
          {sending && (
            <div className="flex gap-0.5 mb-1" aria-label="Sending…">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1 h-1 rounded-full bg-indigo-400 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          )}
          {!sending && input.trim() && (
            <button
              onClick={send}
              aria-label="Send message"
              className="mb-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1 text-xs text-white transition-colors"
            >
              Send
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
