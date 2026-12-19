"use client"

import * as React from "react"

/* The components ticked in the gallery. Kept outside React so they survive a visit to another page. */
let picks: string[] = []
const NONE: string[] = []
const listeners = new Set<() => void>()

function setPicks(next: string[]) {
  picks = next
  for (const listener of listeners) listener()
}

function togglePick(name: string) {
  setPicks(
    picks.includes(name)
      ? picks.filter((pick) => pick !== name)
      : [...picks, name]
  )
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function usePicks() {
  return React.useSyncExternalStore(
    subscribe,
    () => picks,
    () => NONE
  )
}

export { setPicks, togglePick, usePicks }
