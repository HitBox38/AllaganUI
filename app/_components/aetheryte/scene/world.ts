import * as T from "three"
import type { Combat, CombatEvent } from "../combat"
import { disposeTree, uniforms } from "./common"
import { dummy, footDepth, helmetHeight } from "./dummy"
import { environment } from "./environment"
import { film, lighting } from "./lighting"
import { grainTexture, prepareSurfaces, surfaceProgress } from "./textures"
import { effects, elements, travelTime } from "./vfx"

type Box = Pick<DOMRect, "width" | "height" | "left" | "top" | "bottom">

// Solve both perspective constraints simultaneously. The front edge of the
// timber foot is closer to the lens than the helmet, especially on tall stages.
export function fitStage(
  camera: T.PerspectiveCamera,
  root: T.Group,
  bounds: Box,
  box?: Box
) {
  const { width, height } = bounds
  const stage = box?.height && box.width ? box : null
  const x = stage ? (stage.left + stage.width / 2 - bounds.left) / width : 0.5
  const bottom = stage ? (stage.bottom - bounds.top) / height : 0.795
  const top = stage
    ? (stage.top - bounds.top + Math.min(5, stage.height * 0.014)) / height
    : bottom - Math.min(0.35, camera.aspect * 0.76)
  const slope = (y: number) => {
    const p = new T.Vector3(2 * x - 1, 1 - 2 * y, 0)
      .unproject(camera)
      .sub(camera.position)
    return p.divideScalar(-p.z)
  }
  const eye = camera.position
  const front = eye.y / Math.max(0.08, -slope(bottom).y)
  const high = slope(top).y
  const scale = Math.max(
    0.01,
    (eye.y + high * front) / (helmetHeight - high * footDepth)
  )
  const depth = front + scale * footDepth
  root.position.set(
    eye.x + slope((bottom + top) * 0.5).x * depth,
    0,
    eye.z - depth
  )
  root.scale.setScalar(scale)
  root.updateMatrixWorld()
  return (eye.y + slope(0.171).y * depth) / scale
}

export type World = {
  compile: ReturnType<typeof film>["compile"]
  resize(bounds: Box, stage: Box | undefined, pixelRatio: number): void
  draw(state: Combat, now: number, elapsed: number, reduced: boolean): boolean
  dispose(): void
}

export type SceneStage = { progress: number; stage: string }

// Build in stages so the HUD stays interactive on a cold load. Calling
// return() between stages releases everything already built. Once complete,
// the caller owns the returned world's lifetime instead.
export function* createWorld(
  renderer: T.WebGLRenderer,
  initial: Combat
): Generator<SceneStage, World | undefined> {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(43, 1, 0.055, 320)
  // The close dummy is behind the mirror camera’s visible shoreline.
  // Spells stay on the default layer and remain visible to both views.
  camera.layers.enable(1)
  camera.position.set(0, 2.55, 10)
  camera.rotation.x = -0.012
  camera.updateMatrixWorld()
  const resources: { dispose(): void }[] = []
  function dispose() {
    disposeTree(scene)
    for (const item of resources) item.dispose()
    scene.clear()
  }
  let complete = false
  try {
    while (!prepareSurfaces())
      yield {
        progress: 0.08 + surfaceProgress() * 0.37,
        stage: "Preparing surface textures…",
      }
    const lights = lighting(scene, renderer)
    resources.push(lights)
    yield { progress: 0.54, stage: "Attuning twilight lighting…" }
    const post = film(renderer, scene, camera)
    resources.push(post)
    const dusk = uniforms(grainTexture())
    const landscape = yield* environment(scene, camera, dusk)
    resources.push(landscape)
    yield { progress: 0.84, stage: "Shaping the lakeside meadow…" }
    const body = dummy(scene)
    const fx = effects(body.root, dusk)
    const pending: CombatEvent[] = []
    let lastEvent = initial.events.at(-1)?.id ?? 0
    let sky = 6,
      breeze = 0
    const size = new T.Vector2()
    yield { progress: 0.9, stage: "Summoning the striking dummy…" }
    complete = true
    return {
      compile: post.compile,
      resize(bounds: Box, stage: Box | undefined, pixelRatio: number) {
        const dpr = Math.min(Math.max(pixelRatio || 1, 1), 2)
        if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr)
        renderer.setSize(bounds.width, bounds.height, false)
        renderer.getDrawingBufferSize(size)
        if (!size.x || !size.y) return
        camera.aspect = bounds.width / bounds.height
        camera.updateProjectionMatrix()
        sky = fitStage(camera, body.root, bounds, stage)
        dusk.aspect.value = camera.aspect
        post.resize(size.x, size.y)
        landscape.resize(size.x, size.y)
        lights.fit(body.root)
      },
      draw(state: Combat, now: number, elapsed: number, reduced: boolean) {
        const t = now / 1000
        const dt = T.MathUtils.clamp(elapsed, 0, 0.05)
        if (!reduced) breeze += dt
        dusk.time.value = reduced ? 0 : breeze
        for (const event of state.events) {
          if (event.id <= lastEvent) continue
          lastEvent = event.id
          if (event.kind === "cast-start" || now - event.at > 2300) continue
          fx.push(event)
          if (event.kind === "respawn" || event.damage) pending.push(event)
        }
        let down = state.downAt !== null
        for (let i = 0; i < pending.length;) {
          const event = pending[i]
          const age = t - event.at / 1000
          if (!reduced && age < travelTime(event)) {
            if (event.kind === "action" && event.defeated) down = false
            i++
            continue
          }
          pending.splice(i, 1)
          if (age < 0.65)
            body.hit(
              event,
              event.kind === "respawn" ? 0x9affff : elements[event.action],
              reduced
            )
        }
        const moving = body.update(dt, t, down, reduced)
        const active = fx.update(state, t, reduced, sky)
        landscape.reflect(renderer)
        if (moving) renderer.shadowMap.needsUpdate = true
        post.render(dt)
        return moving || active || pending.length > 0
      },
      dispose,
    }
  } finally {
    if (!complete) dispose()
  }
}
