"use client"

import { useEffect, useRef } from "react"
import { cn } from "cn"
import * as T from "three"
import { getCombatState, subscribeCombat } from "../combat"
import { createWorld, type World } from "./world"

export type SceneLoadStatus = "loading" | "ready" | "fallback" | "restoring"
export type SceneLoadState = {
  status: SceneLoadStatus
  progress: number
  stage: string
}

export type AetheryteSceneProps = {
  className?: string
  /** Transparent HUD box in the scene's containing section. */
  stageSelector?: string
  onLoadState?: (state: SceneLoadState) => void
}

export function AetheryteScene({
  className,
  stageSelector = "[data-dummy-stage]",
  onLoadState,
}: AetheryteSceneProps): React.JSX.Element {
  const container = useRef<HTMLDivElement>(null)
  const onLoadStateRef = useRef(onLoadState)
  useEffect(() => {
    onLoadStateRef.current = onLoadState
  }, [onLoadState])
  useEffect(() => {
    const host = container.current
    if (!host) return

    const canvas = document.createElement("canvas")
    canvas.style.cssText = "width:100%;height:100%;display:block;opacity:0"
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let context: WebGL2RenderingContext | null = null
    let renderer: T.WebGLRenderer | undefined
    let building: ReturnType<typeof createWorld> | undefined
    let world: World | undefined
    let stage: Element | null | undefined
    let state = getCombatState()
    let lastDrawn = state
    let unsubscribe: (() => void) | undefined
    let observer: ResizeObserver | undefined
    let viewport: IntersectionObserver | undefined
    let lost = false,
      closed = false,
      visible = true,
      dirty = true,
      compiling = false
    let frame = 0,
      reveal = 0,
      previous = 0
    let lastReportKey = ""

    function report(next: SceneLoadState) {
      if (closed) return
      const key = `${next.status}:${Math.round(next.progress * 100)}:${next.stage}`
      if (key === lastReportKey) return
      lastReportKey = key
      onLoadStateRef.current?.(next)
    }

    function stop() {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(reveal)
      frame = reveal = previous = 0
    }
    function wake() {
      if (
        !closed &&
        !lost &&
        !compiling &&
        !document.hidden &&
        visible &&
        !frame
      )
        frame = requestAnimationFrame(draw)
    }
    function resize() {
      dirty = true
      wake()
    }
    function visibility() {
      stop()
      wake()
    }
    function releaseWorld() {
      building?.return(undefined)
      building = undefined
      world?.dispose()
      world = undefined
    }
    function onContextLost(event: Event) {
      event.preventDefault()
      lost = true
      compiling = false
      stop()
      canvas.style.opacity = "0"
      releaseWorld()
      report({
        status: "restoring",
        progress: 0.25,
        stage: "Restoring 3D scene…",
      })
    }
    function onContextRestored() {
      // The PMREM and framebuffer contents cannot survive context loss.
      lost = false
      resize()
    }
    function cleanup() {
      if (closed) return
      closed = true
      stop()
      unsubscribe?.()
      observer?.disconnect()
      viewport?.disconnect()
      document.removeEventListener("visibilitychange", visibility)
      window.removeEventListener("resize", resize)
      motion.removeEventListener("change", resize)
      canvas.removeEventListener("webglcontextlost", onContextLost)
      canvas.removeEventListener("webglcontextrestored", onContextRestored)
      canvas.remove()
      try {
        releaseWorld()
      } finally {
        try {
          renderer?.dispose()
        } finally {
          if (!context?.isContextLost()) {
            if (renderer) renderer.forceContextLoss()
            else context?.getExtension("WEBGL_lose_context")?.loseContext()
          }
        }
      }
    }
    function fail(error: unknown) {
      if (closed || context?.isContextLost()) return
      report({ status: "fallback", progress: 1, stage: "Ready" })
      cleanup()
      console.error("Aetheryte scene unavailable", error)
    }
    function draw(now: number) {
      frame = 0
      if (!host || closed || lost || document.hidden || !visible) return
      try {
        if (dirty) {
          const bounds = host.getBoundingClientRect()
          if (bounds.width < 1 || bounds.height < 1) return
          if (!renderer) {
            context = canvas.getContext("webgl2", {
              alpha: false,
              antialias: false,
            })
            if (
              !context ||
              !(
                context.getExtension("EXT_color_buffer_float") ||
                context.getExtension("EXT_color_buffer_half_float")
              )
            ) {
              report({ status: "fallback", progress: 1, stage: "Ready" })
              cleanup()
              return
            }
            renderer = new T.WebGLRenderer({ canvas, context })
            renderer.debug.onShaderError = (gl, program, vs, fs) => {
              throw new Error(
                [
                  gl.getProgramInfoLog(program),
                  gl.getShaderInfoLog(vs),
                  gl.getShaderInfoLog(fs),
                ].join("\n")
              )
            }
            canvas.addEventListener("webglcontextlost", onContextLost)
            canvas.addEventListener("webglcontextrestored", onContextRestored)
          }
          if (!world) {
            building ??= createWorld(renderer, lastDrawn)
            const step = building.next()
            if (!step.done) {
              report({
                status: "loading",
                progress: step.value.progress,
                stage: step.value.stage,
              })
              wake()
              return
            }
            const next = step.value
            if (!next) {
              fail(new Error("Aetheryte world failed to initialize"))
              return
            }
            building = undefined
            world = next
            compiling = true
            report({
              status: "loading",
              progress: 0.94,
              stage: "Compiling shaders…",
            })
            next.compile().then(
              () => {
                if (closed || world !== next) return
                compiling = false
                wake()
              },
              (error) => {
                if (world === next) fail(error)
              }
            )
            return
          }
          world.resize(
            bounds,
            stage?.getBoundingClientRect(),
            Math.min(window.devicePixelRatio, 2)
          )
          canvas.style.transition = motion.matches
            ? "none"
            : "opacity 450ms ease"
          dirty = false
        }
        if (!world) return
        const active = world.draw(
          state,
          now,
          previous ? (now - previous) / 1000 : 0,
          motion.matches
        )
        lastDrawn = state
        if (!canvas.parentNode) host.append(canvas)
        if (!reveal && canvas.style.opacity !== "1") {
          reveal = requestAnimationFrame(() => {
            canvas.style.opacity = "1"
            reveal = 0
            report({ status: "ready", progress: 1, stage: "Attuned" })
          })
        }
        if (active || !motion.matches) {
          previous = now
          wake()
        } else previous = 0
      } catch (error) {
        fail(error)
      }
    }
    try {
      stage = host.parentElement?.querySelector(stageSelector)
      observer = new ResizeObserver(resize)
      observer.observe(host)
      if (stage) observer.observe(stage)
      if (typeof IntersectionObserver !== "undefined") {
        viewport = new IntersectionObserver((entries) => {
          const entry = entries[entries.length - 1]
          if (!entry) return
          visible = entry.isIntersecting
          visibility()
        })
        viewport.observe(host)
      }
      document.fonts?.ready.then(() => {
        if (!closed) resize()
      })
      document.addEventListener("visibilitychange", visibility)
      window.addEventListener("resize", resize)
      motion.addEventListener("change", resize)
      unsubscribe = subscribeCombat(() => {
        const next = getCombatState()
        // Recast timers can continue ticking for 30 seconds after a spell.
        const changed =
          next.events !== state.events ||
          next.cast !== state.cast ||
          next.dot !== state.dot ||
          next.downAt !== state.downAt
        state = next
        if (changed) wake()
      })
      // Strict Mode's throwaway mount ends before this frame allocates WebGL.
      report({
        status: "loading",
        progress: 0.06,
        stage: "Initializing WebGL2…",
      })
      wake()
    } catch (error) {
      fail(error)
    }
    return cleanup
  }, [stageSelector])

  return (
    <div
      ref={container}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[linear-gradient(to_bottom,#1c2d48_0%,#3a4864_38%,#5a5462_55%,#1b231d_65%,#0a0e0c_100%)]",
        className
      )}
    />
  )
}
