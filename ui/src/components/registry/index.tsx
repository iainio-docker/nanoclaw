import type React from 'react'
import type { ComponentId, UIBlock } from '@/schemas/ui-protocol'
import { AgentGrid } from './AgentGrid'
import { AgentTile } from './AgentTile'
import { StatCard } from './StatCard'
import { ActivityFeed } from './ActivityFeed'
import { TaskList } from './TaskList'
import { TaskDetail } from './TaskDetail'
import { ProgressBar } from './ProgressBar'
import { BuildTimeline } from './BuildTimeline'
import { LogViewer } from './LogViewer'
import { WizardStep } from './WizardStep'
import { ConfigForm } from './ConfigForm'
import { SuggestionPanel } from './SuggestionPanel'
import { SuggestionCard } from './SuggestionCard'
import { DiffView } from './DiffView'
import { ErrorCard } from './ErrorCard'
// Toast is rendered by ToastStack in layout, not via patches
import { ToastStack } from '@/components/shell/Toast'

type ComponentType = ComponentId

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const COMPONENT_REGISTRY: Record<ComponentType, React.ComponentType<any>> = {
  AgentGrid,
  AgentTile,
  StatCard,
  ActivityFeed,
  TaskList,
  TaskDetail,
  ProgressBar,
  BuildTimeline,
  LogViewer,
  WizardStep,
  ConfigForm,
  SuggestionPanel,
  SuggestionCard,
  Toast: ToastStack,
  DiffView,
  ErrorCard,
}

export function renderBlock(block: UIBlock): React.ReactElement | null {
  const Comp = COMPONENT_REGISTRY[block.component]
  if (!Comp) {
    console.error('[NanoClaw UI] Unknown component:', block.component)
    return null
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <Comp {...(block.props as any)} />
}
