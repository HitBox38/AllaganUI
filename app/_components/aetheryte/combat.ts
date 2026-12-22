"use client"

import * as React from "react"

import { completeObjective } from "@/app/_components/aetheryte/tour"

/*
 * The fight in the hero: a Black Mage against a striking dummy. One small store holds it, so each part
 * of the HUD re-renders only when the value it reads changes, not on every frame of a cast.
 */

const DUMMY_HP = 24000
const MAX_MP = 10000
const GCD_MS = 1800
const DOT_MS = 9000
const DOT_TICK_MS = 1500
const RESET_MS = 2400
const LOG_LINES = 40
const MAX_EVENTS = 16

type ActionId =
  | "fire"
  | "blizzard"
  | "thunder"
  | "scathe"
  | "flare"
  | "swiftcast"
  | "manafont"
  | "limit-break"

type Action = {
  name: string
  /* Share of the dummy's bar a plain hit takes. */
  damage?: number
  cast?: number
  mp?: number
  restore?: number
  recast?: number
  gcd?: boolean
}

const ACTIONS: Record<ActionId, Action> = {
  fire: { name: "Fire", damage: 2300, cast: 1100, mp: 800, gcd: true },
  blizzard: {
    name: "Blizzard",
    damage: 1400,
    cast: 1100,
    restore: 3000,
    gcd: true,
  },
  thunder: { name: "Thunder", damage: 700, cast: 900, mp: 400, gcd: true },
  scathe: { name: "Scathe", damage: 950, mp: 800, gcd: true },
  flare: { name: "Flare", damage: 5200, cast: 1700, mp: 2400, gcd: true },
  swiftcast: { name: "Swiftcast", recast: 20000 },
  manafont: { name: "Manafont", restore: 5000, recast: 30000 },
  "limit-break": { name: "Meteor", damage: 14000, cast: 1900 },
}

type LogPart = string | { mark: "hit" | "status" }
type LogLine = {
  id: number
  tone: "action" | "damage" | "effect"
  arrow?: boolean
  parts: LogPart[]
}

type Fly = {
  id: number
  kind: "damage-dealt" | "mp" | "exp" | "buff"
  amount?: number
  label?: string
  critical?: boolean
  directHit?: boolean
  /* Where around the dummy it appears, so numbers in a row don't overlap. */
  lane: number
}

type CombatEvent =
  | {
      id: number
      at: number
      kind: "cast-start"
      action: ActionId
      duration: number
    }
  | {
      id: number
      at: number
      kind: "action"
      action: ActionId
      damage?: number
      critical?: boolean
      directHit?: boolean
      defeated?: boolean
    }
  | {
      id: number
      at: number
      kind: "dot-tick"
      action: "thunder"
      damage: number
      defeated?: boolean
    }
  | {
      id: number
      at: number
      kind: "respawn"
    }

type Combat = {
  now: number
  hp: number
  mp: number
  limit: number
  exp: number
  cast: { id: ActionId; start: number; duration: number } | null
  queued: ActionId | null
  gcdEnd: number
  readyAt: Partial<Record<ActionId, number>>
  dot: { end: number; next: number } | null
  swift: boolean
  /* Counts hits, so the dummy can flinch once for each. */
  hits: number
  lastHit: number
  downAt: number | null
  started: boolean
  log: LogLine[]
  fly: Fly[]
  events: CombatEvent[]
}

const INITIAL: Combat = {
  now: 0,
  hp: DUMMY_HP,
  mp: MAX_MP,
  limit: 0.52,
  exp: 500,
  cast: null,
  queued: null,
  gcdEnd: 0,
  readyAt: {},
  dot: null,
  swift: false,
  hits: 0,
  lastHit: 0,
  downAt: null,
  started: false,
  log: [],
  fly: [],
  events: [],
}

let state = INITIAL
let frame = 0
let nextId = 1
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

function say(tone: LogLine["tone"], parts: LogPart[], arrow = false): LogLine {
  return { id: nextId++, tone, parts, arrow }
}

function withLog(log: LogLine[], ...lines: LogLine[]) {
  return [...log, ...lines].slice(-LOG_LINES)
}

function withEvent(events: CombatEvent[], event: CombatEvent) {
  return [...events, event].slice(-MAX_EVENTS)
}

function withFly(fly: Fly[], item: Fly) {
  if (listeners.size === 0) return fly
  return [...fly, item].slice(-12)
}

const figure = (value: number) => value.toLocaleString("en-US")

/* One hit on the dummy, with the game's spread, critical and direct hits. */
function hit(
  current: Combat,
  base: number,
  dot = false,
  action: ActionId = "thunder"
): Combat {
  const critical = !dot && Math.random() < 0.22
  const directHit = !dot && Math.random() < 0.18
  const amount = Math.round(
    base *
      (0.94 + Math.random() * 0.12) *
      (critical ? 1.5 : 1) *
      (directHit ? 1.25 : 1)
  )
  const hp = Math.max(0, current.hp - amount)
  const fly: Fly = {
    id: nextId++,
    kind: "damage-dealt",
    amount,
    critical,
    directHit,
    lane: nextId % 4,
  }
  const event: CombatEvent = dot
    ? {
        id: nextId++,
        at: current.now,
        kind: "dot-tick",
        action: "thunder",
        damage: amount,
        defeated: hp === 0,
      }
    : {
        id: nextId++,
        at: current.now,
        kind: "action",
        action,
        damage: amount,
        critical,
        directHit,
        defeated: hp === 0,
      }
  const opening =
    critical && directHit
      ? "Critical direct hit! The"
      : critical
        ? "Critical! The"
        : directHit
          ? "Direct hit! The"
          : "The"
  let next: Combat = {
    ...current,
    hp,
    hits: current.hits + 1,
    lastHit: amount,
    limit: Math.min(1, current.limit + (dot ? 0.01 : 0.06)),
    fly: withFly(current.fly, fly),
    events: withEvent(current.events, event),
    log: withLog(
      current.log,
      say(
        "damage",
        [
          `${opening} striking dummy takes `,
          { mark: "hit" },
          `${figure(amount)} damage.`,
        ],
        !dot
      )
    ),
  }
  if (hp === 0) {
    const exp = 320
    next = {
      ...next,
      downAt: current.now,
      dot: null,
      exp: (next.exp + exp) % 1940,
      fly: withFly(next.fly, {
        id: nextId++,
        kind: "exp",
        amount: exp,
        lane: 4,
      }),
      log: withLog(
        next.log,
        say("action", ["You defeat the striking dummy."]),
        say("effect", [`You gain ${exp} experience points.`])
      ),
    }
    completeObjective("defeat")
  }
  return next
}

function resolve(current: Combat, id: ActionId): Combat {
  const action = ACTIONS[id]
  let next: Combat = {
    ...current,
    mp: Math.min(
      MAX_MP,
      Math.max(0, current.mp - (action.mp ?? 0)) + (action.restore ?? 0)
    ),
    log: withLog(
      current.log,
      say("action", [`You ${action.cast ? "cast" : "use"} ${action.name}.`])
    ),
  }
  if (action.recast)
    next.readyAt = { ...next.readyAt, [id]: current.now + action.recast }
  if (id === "limit-break") next.limit = 0
  if (action.restore)
    next.fly = withFly(next.fly, {
      id: nextId++,
      kind: "mp",
      amount: action.restore,
      lane: 5,
    })
  if (id === "swiftcast") {
    next.swift = true
    next.fly = withFly(next.fly, {
      id: nextId++,
      kind: "buff",
      label: "Swiftcast",
      lane: 5,
    })
    next.log = withLog(
      next.log,
      say(
        "effect",
        ["You gain the effect of ", { mark: "status" }, "Swiftcast."],
        true
      )
    )
  }
  if (action.damage && next.hp > 0) {
    next = hit(next, action.damage, false, id)
    /* Meteor empties the gauge; its own hit doesn't start the next one. */
    if (id === "limit-break") next.limit = 0
  } else {
    next.events = withEvent(next.events, {
      id: nextId++,
      at: current.now,
      kind: "action",
      action: id,
    })
  }
  if (id === "thunder" && next.hp > 0) {
    next.dot = { end: current.now + DOT_MS, next: current.now + DOT_TICK_MS }
    next.log = withLog(
      next.log,
      say("effect", [
        "The striking dummy suffers the effect of ",
        { mark: "status" },
        "Thunder.",
      ])
    )
  }
  return next
}

/* Why an action can't go off now, or null when it can. Busy actions wait in the queue instead. */
function blocked(current: Combat, id: ActionId): "busy" | "unusable" | null {
  const action = ACTIONS[id]
  if ((current.readyAt[id] ?? 0) > current.now) return "unusable"
  if (id === "limit-break" && current.limit < 1) return "unusable"
  if ((action.mp ?? 0) > current.mp) return "unusable"
  if (current.downAt !== null && action.damage) return "unusable"
  if (current.cast) return "busy"
  if (action.gcd && current.gcdEnd > current.now) return "busy"
  return null
}

function begin(current: Combat, id: ActionId): Combat {
  const action = ACTIONS[id]
  const instant = !action.cast || (current.swift && id !== "limit-break")
  const next: Combat = {
    ...current,
    started: true,
    queued: null,
    gcdEnd: action.gcd ? current.now + GCD_MS : current.gcdEnd,
    swift: action.cast && instant ? false : current.swift,
  }
  if (instant) return resolve(next, id)
  return {
    ...next,
    cast: { id, start: current.now, duration: action.cast ?? 0 },
    events: withEvent(next.events, {
      id: nextId++,
      at: current.now,
      kind: "cast-start",
      action: id,
      duration: action.cast ?? 0,
    }),
  }
}

function advance(current: Combat, now: number): Combat {
  let next: Combat = { ...current, now }
  if (next.cast && now >= next.cast.start + next.cast.duration) {
    const { id } = next.cast
    next = resolve({ ...next, cast: null }, id)
  }
  if (next.dot && now >= next.dot.next) {
    const { end, next: due } = next.dot
    const missed = Math.floor((now - due) / DOT_TICK_MS)
    const nextDue = due + (missed + 1) * DOT_TICK_MS
    next = hit(
      {
        ...next,
        dot: nextDue > end ? null : { end, next: nextDue },
      },
      320,
      true
    )
  }
  if (next.downAt !== null && now >= next.downAt + RESET_MS)
    next = {
      ...next,
      downAt: null,
      hp: DUMMY_HP,
      events: withEvent(next.events, {
        id: nextId++,
        at: now,
        kind: "respawn",
      }),
    }
  if (next.queued && blocked(next, next.queued) !== "busy")
    next =
      blocked(next, next.queued) === null
        ? begin(next, next.queued)
        : { ...next, queued: null }
  return next
}

function running(current: Combat) {
  return (
    current.cast !== null ||
    current.dot !== null ||
    current.downAt !== null ||
    current.queued !== null ||
    current.gcdEnd > current.now ||
    Object.values(current.readyAt).some((at) => at > current.now)
  )
}

function tick(now: number) {
  state = advance(state, now)
  emit()
  frame = listeners.size > 0 && running(state) ? requestAnimationFrame(tick) : 0
}

function performAction(id: ActionId) {
  const now = performance.now()
  const current = { ...state, now }
  const reason = blocked(current, id)
  if (reason === "unusable") return
  state =
    reason === "busy"
      ? { ...current, queued: id }
      : advance(begin(current, id), now)
  emit()
  if (!frame && running(state)) frame = requestAnimationFrame(tick)
}

function clearFly(id: number) {
  state = { ...state, fly: state.fly.filter((fly) => fly.id !== id) }
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!frame && running(state) && typeof requestAnimationFrame !== "undefined")
    frame = requestAnimationFrame(tick)
  return () => {
    listeners.delete(listener)
  }
}

function getCombatState() {
  return state
}

/* Reads one value. Return a primitive or a reference held in the store, so equal values skip the render. */
function useCombat<T>(select: (combat: Combat) => T): T {
  return React.useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(INITIAL)
  )
}

export {
  ACTIONS,
  DUMMY_HP,
  GCD_MS,
  MAX_MP,
  clearFly,
  getCombatState,
  subscribe as subscribeCombat,
  useCombat,
  performAction,
  type ActionId,
  type Combat,
  type CombatEvent,
  type Fly,
  type LogLine,
}
