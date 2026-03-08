'use client'

import { useEffect } from 'react'
import { useUIStore } from '@/store/ui-store'
import { getInitialSuggestions } from '@/lib/suggestions'

/**
 * Seeds the suggestion store on mount from localStorage-aware seed list.
 * Periodic LLM-powered generation is a post-MVP enhancement.
 */
export function useSuggestions() {
  const addSuggestion = useUIStore((s) => s.addSuggestion)

  useEffect(() => {
    const suggestions = getInitialSuggestions()
    for (const s of suggestions) {
      addSuggestion(s)
    }
  }, [addSuggestion])
}
