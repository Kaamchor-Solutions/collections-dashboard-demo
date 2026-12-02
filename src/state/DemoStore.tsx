/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { applyCommand, initialDemoState } from './reducer'
import type { DemoCommand, DemoState, TimelineEvent } from '../domain/types'

interface DemoStoreValue {
  state: DemoState
  lastEvents: TimelineEvent[]
  lastError?: string
  dispatchCommand: (command: DemoCommand) => void
}

const DemoStoreContext = createContext<DemoStoreValue | null>(null)

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(initialDemoState)
  const stateRef = useRef(state)
  const [lastEvents, setLastEvents] = useState<TimelineEvent[]>([])
  const [lastError, setLastError] = useState<string | undefined>(undefined)
  const dispatchCommand = useCallback((command: DemoCommand) => {
    const result = applyCommand(stateRef.current, command)
    setLastEvents(result.events)
    setLastError(result.error)
    if (!result.error) { stateRef.current = result.state; setState(result.state) }
  }, [])
  const value = useMemo(() => ({ state, lastEvents, lastError, dispatchCommand }), [state, lastEvents, lastError, dispatchCommand])
  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>
}

export function useDemoStore(): DemoStoreValue {
  const value = useContext(DemoStoreContext)
  if (!value) throw new Error('useDemoStore must be used inside DemoStoreProvider')
  return value
}
