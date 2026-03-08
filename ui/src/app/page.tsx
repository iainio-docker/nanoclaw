'use client'

import { useEffect } from 'react'
import { DynamicCanvas } from '@/components/canvas/DynamicCanvas'
import { ChatDock } from '@/components/chat/ChatDock'
import { SuggestionPanel } from '@/components/registry/SuggestionPanel'
import { ToastStack } from '@/components/shell/Toast'
import { VantaBackground } from '@/components/background/VantaBackground'
import { useUIStore } from '@/store/ui-store'
import { useSuggestions } from '@/hooks/useSuggestions'
import { fetchBridgeState } from '@/lib/api-client'

function useBootstrap() {
  const seedFromState = useUIStore((s) => s.seedFromState)
  const applyPatch = useUIStore((s) => s.applyPatch)
  const agents = useUIStore((s) => s.agents)

  useEffect(() => {
    fetchBridgeState().then((state) => {
      if (!state) return
      seedFromState(state)

      // Seed AgentGrid with real groups immediately
      applyPatch({
        op: 'replace',
        regionId: 'main',
        block: {
          regionId: 'main',
          component: 'AgentGrid',
          props: {
            groups: state.groups.map((g) => ({
              folder: g.folder,
              name: g.name,
              isMain: g.isMain,
              status: 'idle',
            })),
          },
          animate: 'entrance',
        },
      })

      // Seed TaskList if there are tasks
      if (state.tasks.length > 0) {
        applyPatch({
          op: 'replace',
          regionId: 'tasks',
          block: {
            regionId: 'tasks',
            component: 'TaskList',
            props: { tasks: state.tasks },
            animate: 'entrance',
          },
        })
      }

      // Stat cards
      applyPatch({
        op: 'replace',
        regionId: 'stat-agents',
        block: {
          regionId: 'stat-agents',
          component: 'StatCard',
          props: { label: 'Agents', value: state.groupCount, icon: '🤖' },
          animate: 'entrance',
        },
      })
      applyPatch({
        op: 'replace',
        regionId: 'stat-tasks',
        block: {
          regionId: 'stat-tasks',
          component: 'StatCard',
          props: { label: 'Tasks', value: state.taskCount, icon: '⏱' },
          animate: 'entrance',
        },
      })
      applyPatch({
        op: 'replace',
        regionId: 'stat-sessions',
        block: {
          regionId: 'stat-sessions',
          component: 'StatCard',
          props: { label: 'Active Sessions', value: state.activeSessionCount, icon: '💬' },
          animate: 'entrance',
        },
      })
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep AgentGrid in sync with live agent states from SSE events
  useEffect(() => {
    const agentList = Object.values(agents)
    if (agentList.length === 0) return
    applyPatch({
      op: 'replace',
      regionId: 'main',
      block: {
        regionId: 'main',
        component: 'AgentGrid',
        props: { groups: agentList },
        animate: 'none',
      },
    })
  }, [agents, applyPatch])
}

export default function HomePage() {
  useBootstrap()
  useSuggestions()

  return (
    <>
      <VantaBackground />
      <ToastStack />
      <SuggestionPanel />
      <main className="min-h-screen">
        <DynamicCanvas />
      </main>
      <ChatDock />
    </>
  )
}
