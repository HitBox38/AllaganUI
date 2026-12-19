import * as T from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import type { CombatEvent } from "../combat"
import { mesh, noise, TAU } from "./common"
import { binding, sack, thatch } from "./fibres"
import { surface } from "./textures"

const turn = 0.405
export const footDepth = 0.74 * Math.cos(turn) + 0.081 * Math.sin(turn) - 0.006
export const helmetHeight = 3

function frame(
  root: T.Group,
  wood: T.MeshStandardMaterial,
  iron: T.MeshStandardMaterial
) {
  const base = new T.Group()
  base.rotation.y = turn
  root.add(base)
  const beam = new RoundedBoxGeometry(0.162, 1.48, 0.132, 2, 0.015)
  const brace = new RoundedBoxGeometry(0.086, 0.79, 0.097, 2, 0.009)
  const pin = new T.CylinderGeometry(0.018, 0.018, 0.013, 10)
  for (let i = 0; i < 4; i++) {
    const leg = new T.Group()
    leg.rotation.y = (i * TAU) / 4
    base.add(leg)
    if (i < 2)
      mesh(leg, beam, wood, 0, 0.066 - i * 0.001).rotation.x = Math.PI / 2
    mesh(leg, brace, wood, 0, 0.412, 0.287).rotation.x = -0.667
    mesh(leg, pin, iron, 0, 0.132, 0.61)
  }
  const ao = mesh(
    base,
    new T.PlaneGeometry(2.8, 2.8),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 local;
      void main(){
        local=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 local;
      void main(){
        vec2 p = abs(local);
        float d = length(max(vec2(min(p.x,p.y),max(p.x,p.y))-vec2(.077,.73),vec2(0.)));
        float shade = .58*exp(-d*24.)+.44*exp(-dot(p,p)*3.9);
        gl_FragColor = vec4(.003,.0015,.001,min(.96,shade));
      }`,
    }),
    0,
    0.003
  )
  ao.rotation.x = -Math.PI / 2
  ao.layers.set(1)
}

function helmet(parent: T.Group, iron: T.MeshStandardMaterial) {
  const profile = [
    [0.241, 2.748],
    [0.277, 2.748],
    [0.29, 2.758],
    [0.292, 2.773],
    [0.286, 2.784],
    [0.271, 2.79],
    [0.259, 2.841],
    [0.231, 2.89],
    [0.19, 2.932],
    [0.135, 2.966],
    [0.094, 2.979],
    [0.08, 2.984],
    [0.08, 2.994],
    [0.07, helmetHeight],
    [0.001, helmetHeight],
  ]
  const shape = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    76
  )
  const pos = shape.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      y = pos.getY(i)
    const dent = 0.012 * (noise(x * 25, z * 23) - 0.5)
    if (y > 2.787 && y < 2.976)
      pos.setXYZ(i, x * (1 + dent), y + dent * 0.46, z * (1 + dent))
    shape.attributes.uv.setY(i, (y - 2.748) * 2)
  }
  shape.computeVertexNormals()
  mesh(parent, shape, iron)
  const rivets = new T.InstancedMesh(
    new T.SphereGeometry(0.009, 8, 6),
    iron,
    14
  )
  const m = new T.Matrix4()
  for (let i = 0; i < rivets.count; i++) {
    const a = (i * TAU) / rivets.count
    rivets.setMatrixAt(
      i,
      m.makeTranslation(0.269 * Math.sin(a), 2.804, 0.269 * Math.cos(a))
    )
  }
  parent.add(rivets)
}

export function dummy(scene: T.Scene) {
  const root = new T.Group(),
    pivot = new T.Group(),
    trunk = new T.Group()
  const arms = new T.Group(),
    cuffs: T.Group[] = []
  scene.add(root)
  root.add(pivot)
  pivot.position.y = 0.16
  pivot.add(trunk)
  trunk.position.y = -0.16
  trunk.add(arms)
  arms.position.y = 2.105
  const wood = surface("timber"),
    iron = surface("iron"),
    hemp = surface("hemp")
  const flax = surface("flax"),
    target = surface("target"),
    straw = surface("straw")
  flax.vertexColors = target.vertexColors = straw.vertexColors = true
  hemp.color.setHex(0xe2d4bf)
  const impact = { value: new T.Color(0) }
  for (const material of [wood, iron, hemp, flax, target, straw]) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.impact = impact
      shader.fragmentShader =
        "uniform vec3 impact;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
          float rim = pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.);
          outgoingLight += impact*(rim+.019);
          #include <opaque_fragment>`
        )
    }
  }
  frame(root, wood, iron)
  mesh(
    trunk,
    new RoundedBoxGeometry(0.169, 1.37, 0.178, 2, 0.012),
    wood,
    0,
    0.79
  )
  mesh(
    arms,
    new RoundedBoxGeometry(0.148, 1.59, 0.151, 2, 0.012),
    wood
  ).rotation.z = Math.PI / 2
  mesh(trunk, sack(), target)
  mesh(trunk, sack(true), flax)
  helmet(trunk, iron)
  const skirt = mesh(
    trunk,
    thatch(481, 1150, 0.227, 0.445, 0.127),
    straw,
    0,
    1.155
  )
  mesh(trunk, thatch(983, 380, 0.16, 0.218, 0.157), straw, 0, 2.399)
  for (const side of [-1, 1]) {
    const cuff = new T.Group()
    cuff.position.x = side * 0.666
    cuff.rotation.z = (side * Math.PI) / 2
    cuffs.push(cuff)
    arms.add(cuff)
    mesh(cuff, thatch(side * 921, 515, 0.079, 0.482, 0.128), straw)
    mesh(cuff, binding(0.101, 0.099, 0.017), hemp, 0, -0.039)
  }
  mesh(trunk, binding(0.418, 0.346, 0.028), hemp, 0, 1.816)
  mesh(trunk, binding(0.374, 0.313, 0.027), hemp, 0, 1.377)
  mesh(trunk, binding(0.166, 0.147, 0.023), hemp, 0, 2.412)
  // A tucked tail and two loose strands break the regular chest coils.
  const knot = mesh(
    trunk,
    new T.TorusGeometry(0.042, 0.014, 6, 14),
    hemp,
    -0.315,
    1.82,
    0.239
  )
  knot.rotation.set(0.25, -0.69, 1.22)
  for (const side of [-1, 1]) {
    const end = new T.CatmullRomCurve3([
      new T.Vector3(-0.32, 1.84, 0.237),
      new T.Vector3(-0.342, 1.805, 0.257),
      new T.Vector3(-0.338 + side * 0.01, 1.749, 0.255),
      new T.Vector3(-0.328 + side * 0.025, 1.705 + side * 0.022, 0.267),
    ])
    mesh(trunk, new T.TubeGeometry(end, 10, 0.009, 5), hemp)
  }
  const depth = new T.MeshDepthMaterial()
  root.traverse((o) => {
    if (o instanceof T.Mesh && !o.material.transparent) {
      o.layers.set(1)
      o.customDepthMaterial = depth
      o.castShadow = true
      o.receiveShadow = true
    }
  })

  const velocity = new T.Vector3(),
    angle = new T.Vector3(),
    rest = new T.Vector3()
  const tint = new T.Color()
  let flash = 0,
    shudder = 0,
    lastDown = false
  return {
    root,
    hit(event: CombatEvent, color: number, reduced: boolean) {
      if (
        event.kind === "cast-start" ||
        (event.kind === "action" && !event.damage)
      )
        return
      const rise = event.kind === "respawn",
        tick = event.kind === "dot-tick"
      const sign = event.id % 2 ? 1 : -1
      const side = rise
        ? 0
        : event.action === "blizzard"
          ? -1
          : event.action === "fire"
            ? 1
            : sign
      const strength = rise
        ? 0
        : tick
          ? 0.84
          : (2.1 + Math.sqrt(event.damage ?? 0) * 0.052) *
            (event.critical ? 1.16 : 1) *
            (event.directHit ? 1.12 : 1)
      if (!reduced) {
        if (rise) velocity.set(0.72, -1.14, 6.1)
        else {
          velocity.x -= strength * 0.74
          velocity.y += side * strength * 0.77
          velocity.z -= side * strength * 0.5
        }
        shudder = rise ? 0.77 : Math.min(1, strength / 5)
      }
      tint.setHex(color)
      flash = reduced ? 0.12 : rise ? 1.5 : tick ? 0.49 : 0.98
    },
    update(dt: number, t: number, down: boolean, reduced: boolean) {
      const changed = lastDown !== down
      lastDown = down
      if (down) rest.set(-0.16, 0.19, -0.93)
      else rest.set(0, 0, 0)
      if (reduced) {
        angle.copy(rest)
        velocity.setScalar(0)
        shudder = 0
      } else {
        // Semi-implicit Euler substeps keep the spring stable after a slow frame.
        const stiffness = down ? 98 : 236
        for (let left = Math.min(0.05, dt); left > 0; left -= 0.006) {
          const step = Math.min(0.006, left)
          velocity
            .addScaledVector(rest, stiffness * step)
            .addScaledVector(angle, -stiffness * step)
            .multiplyScalar(Math.exp(-(down ? 12.6 : 10.85) * step))
          angle.addScaledVector(velocity, step)
        }
        shudder *= Math.exp(-7.6 * dt)
      }
      flash *= Math.exp(-12 * dt)
      if (flash < 0.002) flash = 0
      if (shudder < 0.001) shudder = 0
      const settling =
        angle.distanceToSquared(rest) > 1e-7 || velocity.lengthSq() > 1e-6
      if (!settling) {
        angle.copy(rest)
        velocity.setScalar(0)
      }
      pivot.rotation.set(angle.x, angle.y - 0.052, angle.z)
      arms.rotation.z = shudder * 0.095 * Math.sin(t * 44)
      skirt.rotation.x = shudder * 0.15 * Math.cos(t * 32)
      for (let i = 0; i < cuffs.length; i++)
        cuffs[i].rotation.x = shudder * 0.21 * Math.sin(t * 55 + i * 1.9)
      impact.value.copy(tint).multiplyScalar(flash)
      return changed || settling || shudder > 0 || flash > 0
    },
  }
}
