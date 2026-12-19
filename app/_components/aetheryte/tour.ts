"use client"

import * as React from "react"

/* The three objectives in the hero's Duty List. Each is completed by doing the thing anywhere on the page. */
type Objective = "defeat" | "theme" | "copy"

const NONE: readonly Objective[] = []
let done = NONE
const listeners = new Set<() => void>()

function completeObjective(objective: Objective) {
  if (done.includes(objective)) return
  done = [...done, objective]
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function useTour() {
  return React.useSyncExternalStore(
    subscribe,
    () => done,
    () => NONE
  )
}

export { completeObjective, useTour, type Objective }
