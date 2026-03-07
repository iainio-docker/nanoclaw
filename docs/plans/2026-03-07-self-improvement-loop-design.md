# Self-Improvement Loop Design

**Date:** 2026-03-07
**Status:** Implemented

## Problem

DockerClawbot forgets learnings between sessions. User preferences, recurring workflows, and corrections have to be repeated.

## Approach

Instructions-only (no code changes). Add a self-improvement section to `groups/global/CLAUDE.md` that tells the agent how and when to update its own memory files.

## Design

### Triggers
- **Opportunistic** — update immediately when: user corrects the agent, expresses a preference, repeats a request, or shares context worth keeping
- **End of conversation** — brief reflection pass before finishing

### Memory targets
- `groups/global/CLAUDE.md` — universal learnings (preferences, communication style, recurring workflows)
- `/workspace/group/CLAUDE.md` — per-group context (people, projects, local preferences); created on first write

### Behaviour
- Silent updates with a brief report: *"Updated my memory: [what changed]"*
- Targeted edits only — never rewrite wholesale
- Never touch identity, persona name, or anything outside `/workspace/`

## Trade-offs considered

| Approach | Pros | Cons |
|----------|------|------|
| Instructions-only (chosen) | Zero code changes, immediate | Relies on agent following instructions |
| Structured scratch-pad | Auditable log | Overhead every conversation |
| Hook-triggered reflection | Most systematic | Requires code changes |
