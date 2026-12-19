import * as T from "three"
import type { ActionId, Combat, CombatEvent } from "../combat"
import { noise, TAU, type Dusk } from "./common"
import { spellBatches } from "./spell-batches"
import { spellSurfaces } from "./spell-shaders"

export const elements: Record<ActionId, number> = {
  fire: 0xff6824,
  blizzard: 0x65dfff,
  thunder: 0xb076ff,
  scathe: 0xd746ff,
  flare: 0xff982b,
  swiftcast: 0xffd477,
  manafont: 0x26acff,
  "limit-break": 0xff4a17,
}

export function travelTime(event: CombatEvent) {
  if (event.kind !== "action") return 0
  switch (event.action) {
    case "fire":
      return 0.254
    case "blizzard":
      return 0.23
    case "scathe":
      return 0.092
    case "flare":
      return 0.17
    default:
      return 0
  }
}
const duration: Record<ActionId, number> = {
  fire: 1,
  blizzard: 1.28,
  thunder: 0.68,
  scathe: 0.62,
  flare: 1.41,
  swiftcast: 1.1,
  manafont: 1.36,
  "limit-break": 2.27,
}
const Y = 1.59
const flat = -Math.PI / 2
const { sin, cos, sqrt, exp } = Math
const clamp = (n: number) => T.MathUtils.clamp(n, 0, 1)
const fract = (n: number) => n - Math.floor(n)
const hash = (n: number) => fract(sin(n * 73.481 + 23.41) * 32789.128)
const ease = (x: number) => 1 - (1 - x) ** 3
const ice = 0xa7f6ff,
  gold = 0xffc462,
  ivory = 0xffefcc,
  violet = 0xa753ff

export function effects(root: T.Group, dusk: Dusk) {
  const batches = spellBatches(root, dusk)
  const { sprite, trail, shard } = batches
  const forms = spellSurfaces(root, dusk)
  const { seal, orb, asteroid } = forms
  const direct = new T.PointLight(0xffffff, 0),
    bounce = new T.PointLight(0xffffff, 0)
  root.add(direct, bounce)
  const active: Exclude<CombatEvent, { kind: "cast-start" }>[] = []
  let clock = 0
  function illuminate(
    x: number,
    y: number,
    z: number,
    color: number,
    power: number
  ) {
    const scaled = power * root.scale.x ** 2
    if (scaled <= direct.intensity) return
    direct.position.set(x, y, z)
    direct.intensity = scaled
    direct.color.setHex(color)
    bounce.position.set(-x * 0.67, 0.7 + y * 0.54, -1.21)
    bounce.intensity = scaled * 0.43
    bounce.color.copy(direct.color)
  }

  function flash(
    x: number,
    y: number,
    z: number,
    r: number,
    c: number,
    power: number
  ) {
    sprite(x, y, z, r, c, 0.39 * power)
    sprite(x, y, z, 0.33 * r, ivory, 2.41 * power)
    sprite(x, y, z, 0.84 * r, c, power * 0.56, 1, 0.019)
    sprite(x, y, z, 0.57 * r, ivory, 0.78 * power, 3)
  }

  function arc(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    color: number,
    power: number,
    width: number,
    jitter: number,
    seed: number
  ) {
    const beat = seed + Math.floor(clock * 21) * 4.83
    const point = (u: number, o: T.Vector3) => {
      const amount = sin(Math.PI * u) ** 0.53 * jitter
      const lift =
        noise(u * 5, beat) -
        0.5 +
        0.56 * (noise(u * 13, beat + 35) - 0.5) +
        0.31 * (noise(u * 37, beat + 17) - 0.5)
      o.set(
        x + u * dx + amount * lift,
        y + u * dy + amount * (noise(u * 23, beat + 12) - 0.5) * 0.57,
        z + u * dz + amount * (noise(u * 16, beat + 41) - 0.5)
      )
    }
    trail(Math.abs(dy) > 2 ? 46 : 14, width, color, power, point, 1, 0.19)
    return point
  }
  const fork = new T.Vector3()

  function orbit(power: number, tick = false) {
    for (let i = 0; i < (tick ? 8 : 4); i++) {
      const angle = clock * 3.64 + i * 2.39996
      const x = cos(angle) * 0.59,
        z = sin(angle) * 0.51
      const y = 1.35 + 0.68 * sin(clock * 2.64 + i * 3.4)
      const reach = angle + 0.94
      arc(
        x,
        y,
        z,
        cos(reach) * 0.61 - x,
        0.46 + 0.24 * cos(angle * 3),
        sin(reach) * 0.57 - z,
        i % 2 ? 0x7abfff : violet,
        power,
        tick ? 0.042 : 0.021,
        0.32,
        i * 3.5
      )
      sprite(x, y, z, 0.103, 0x9bbaff, power, 1)
    }
  }

  function implosion(progress: number) {
    const p = clamp(progress)
    for (let i = 0; i < 11; i++) {
      const phase = i * 2.4 + clock * 3.8
      trail(
        20,
        0.043 + (i % 3) * 0.013,
        i % 3 ? 0xff6414 : gold,
        p * 0.79,
        (u, o) => {
          const distance =
            0.055 + u * (1.43 + 0.9 * hash(i)) * (1.22 - 0.77 * p)
          const a = phase + u * 3.42
          o.set(
            distance * cos(a),
            Y + distance * sin(a),
            0.39 + distance * 0.39 * cos(a * 0.5 + i)
          )
        }
      )
    }
    for (let i = 0; i < 95; i++) {
      const u = fract(hash(i) - clock * 1.87)
      const a = i * 2.39996 + u * 4.2 + clock
      const r = u * (1.8 + 0.85 * hash(i + 52)) * (1.1 - 0.64 * p)
      sprite(
        r * cos(a),
        Y + sin(a) * r,
        0.56 + 0.43 * sin(i * 13) * u,
        0.024,
        i % 4 ? gold : ivory,
        p * (1 - u) * 2,
        1,
        2.5,
        a
      )
    }
    const core = 0.48 - 0.34 * p
    flash(0, Y, 0.52, 0.4 + core * 1.9, gold, p * 1.6)
    seal(0, Y, 0.49, core * 1.12, ivory, p * 1.5, 1, clock * 4, 0, 0, clock)
    illuminate(0, Y, 0.95, gold, 2.4 * p)
  }

  function summon(p: number, sky: number) {
    const opened = clamp(p * 4.4)
    const descent = clamp((p - 0.45) / 0.55) ** 2.53
    const angle = clamp((sky - 2.9) * 0.23)
    const wide = T.MathUtils.smoothstep(dusk.aspect.value, 0.46, 1.5)
    const sx =
      -Math.min(1.89, sky * 0.31) * (0.36 + 0.64 * angle) * (0.22 + 0.78 * wide)
    const radius =
      Math.min(2.23, sky * (0.29 + 0.103 * wide)) * (0.26 + 0.74 * ease(opened))
    const sealPower = opened * (1 - clamp((p - 0.87) * 7.7))
    seal(
      sx,
      sky,
      -0.74,
      radius,
      0xff240d,
      1.26 * sealPower,
      0,
      clock * 0.69,
      1.18,
      0.12
    )
    seal(
      sx,
      sky + 0.033,
      -0.73,
      radius * 0.79,
      gold,
      0.93 * sealPower,
      4,
      -clock * 1.07,
      1.18,
      0.12
    )
    sprite(sx, sky, -0.77, radius * 1.11, 0xff3312, 0.31 * sealPower, 0, 0.41)
    const size = 0.71 * ease(clamp((p - 0.165) * 2.79))
    if (size < 0.01) return
    const x = sx * (1 - descent),
      y = sky + (Y - sky) * descent
    const z = -0.52 + 0.96 * descent
    asteroid(
      x,
      y,
      z,
      size,
      0xff4f19,
      1,
      2,
      clock * 0.46,
      clock * 0.91,
      clock * 1.2,
      clock * 0.43
    )
    sprite(x, y, z - 0.04, size * 2.96, 0xff3a0d, 0.61)
    const tail = 0.18 + descent * 1.82
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4,
        spread = 0.29 + 0.7 * hash(i)
      trail(
        16,
        size * (0.18 + 0.27 * hash(i + 31)),
        i % 4 ? 0xff460d : gold,
        0.54 * opened,
        (u, o) => {
          const r = size * (1 - 0.61 * u) * spread
          const spin = a + u * 2.8 + clock * 2.7
          const offset = u * tail * (0.56 + hash(i + 84))
          o.set(
            x + sx * offset * 0.65 + r * cos(spin),
            y + offset * 2.17 + 0.27 * size,
            z - 0.42 * offset + r * sin(spin)
          )
        },
        3,
        0.94
      )
    }
    for (let i = 0; i < 163; i++) {
      const u = fract(i * 0.6132 + clock * 0.92)
      const a = i * 4.78,
        r = size * (0.68 + 0.89 * hash(i))
      sprite(
        x + r * cos(a) + sx * u * tail * 0.5,
        y + u * tail * 2.4,
        z + r * sin(a) - u * 0.75,
        0.014 + 0.026 * hash(i + 4),
        i % 3 ? 0xff6c15 : gold,
        2 * (1 - u),
        1,
        1 + u * 4,
        0.39
      )
    }
    illuminate(x, y, z + 0.65, 0xff561a, (1.5 + descent * 11) * opened)
  }

  function casting(
    cast: NonNullable<Combat["cast"]>,
    now: number,
    sky: number,
    reduced: boolean
  ) {
    const color = elements[cast.id]
    if (reduced) {
      seal(0, 0.065, 0, 1.65, color, 0.54, 0, 0, flat)
      return
    }
    const p = clamp((now * 1000 - cast.start) / cast.duration)
    const a = clamp(p * 6.5 + 0.21)
    const r = 1.47 + 0.43 * ease(p)
    seal(0, 0.05, 0, r, color, a * 1.42, 0, clock * 1.13, flat)
    seal(
      0,
      0.067,
      0,
      r * 0.76,
      cast.id === "blizzard" ? ice : ivory,
      0.6 * a,
      4,
      -clock * 1.4,
      flat
    )
    for (let i = 0; i < 88; i++) {
      const u = fract(hash(i) + clock * (0.48 + 0.34 * hash(i + 5)))
      const theta = TAU * hash(i + 171) + u * 2.96 + clock
      const radius = r * (0.54 + 0.32 * hash(i + 98)) * (1 - 0.48 * u)
      sprite(
        radius * cos(theta),
        0.08 + u * (1.71 + hash(i) * 1.24),
        radius * sin(theta),
        0.016 + 0.016 * hash(i + 1),
        i % 5 ? color : ivory,
        (1 - u) * a * 1.45,
        1,
        2.5,
        0.24 * sin(theta)
      )
    }
    illuminate(-0.27, 0.86, 0.8, color, 0.95 * a)
    if (cast.id === "limit-break") summon(p, sky)
    if (cast.id === "flare" && p > 0.49) implosion((p - 0.49) * 1.47)
  }

  function fireball(p: number) {
    const q = 1 - p
    const x = -1.84 * q,
      y = Y + sin(p * Math.PI) * 0.73 - 0.48 * q,
      z = 0.49 + 2.64 * q
    orb(x, y, z, 0.278, 0xff7419, 0.97, 0, clock * 5)
    flash(x, y, z + 0.03, 0.78, 0xff6511, 0.56)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39996
      trail(
        18,
        0.063 + 0.047 * hash(i),
        i % 3 ? 0xff5211 : 0xffaf28,
        0.95,
        (u, o) => {
          const f = q + u * (0.49 + hash(i) * 0.38)
          const r = (0.064 + hash(i + 33) * 0.14) * (1 - 0.71 * u)
          const spin = a + u * 6.26 + clock * 8
          o.set(
            -1.84 * f + cos(spin) * r,
            Y + sin((1 - f) * Math.PI) * 0.73 - 0.48 * f + sin(spin) * r,
            0.49 + 2.64 * f
          )
        }
      )
    }
    for (let i = 0; i < 58; i++) {
      const u = fract(i * 0.783 + clock * 3)
      const f = q + u * 0.72
      sprite(
        -1.84 * f + u * 0.36 * cos(i),
        Y + sin((1 - f) * Math.PI) * 0.73 - 0.48 * f + 0.35 * u * sin(i),
        0.51 + 2.64 * f,
        0.021,
        gold,
        1.75 * (1 - u),
        1,
        2.5,
        -0.72
      )
    }
    illuminate(x, y, z + 0.47, 0xff7e28, 4)
  }

  function frost(progress: number, flight: boolean) {
    const p = clamp(progress),
      a = 1 - p
    if (flight) {
      for (let i = 0; i < 7; i++) {
        const angle = 0.28 + i * 2.39996
        const f = clamp(p * 1.27 - 0.04 * i)
        const r = 2.8 * (1 - f ** 1.62) + 0.08
        const x = cos(angle),
          y = sin(angle) * 0.57 + 0.34,
          z = 0.46 + hash(i) * 0.54
        const len = 0.94 + 0.69 * hash(i + 55)
        shard(
          r * x,
          Y + r * y,
          0.36 + z * r,
          x * len,
          y * len,
          z * len,
          0.082 + 0.046 * hash(i + 11),
          0x49cfff,
          1.23 * f
        )
        sprite(r * x, Y + r * y, 0.36 + z * r, 0.164, ice, 1.16 * f, 3)
        // A freezing vapor trail, lit from the sharpened end of each lance.
        for (let j = 0; j < 11; j++) {
          const u = fract(j * 0.618 + i * 0.137 + p * 0.49)
          const along = r + u * (len + 0.65)
          const scatter = (0.05 + 0.15 * u) * sin(i + j * 7.13)
          const px = x * along - y * scatter,
            py = Y + y * along + x * scatter,
            pz = 0.36 + z * along
          if (j % 4 === 0)
            sprite(px, py, pz, 0.37, 0x72c9fc, 0.33 * f * (1 - 0.69 * u), 2)
          else
            sprite(
              px,
              py,
              pz,
              0.014 + 0.033 * hash(j + i * 13),
              ice,
              f * (1 - u) * 2.5,
              j % 2 ? 1 : 3
            )
        }
        trail(7, 0.11, 0x2facff, f * 0.53, (u, o) => {
          const along = r + u * (len + 1.16)
          o.set(x * along, Y + y * along, z * along + 0.31)
        })
      }
      illuminate(0.1, Y, 1.7, 0x6ccaff, 3.1 * p ** 2)
      return
    }
    const size = 2.25 * ease(clamp(p * 2.16))
    seal(0, 0.074, 0, size, 0x488dff, 1.3 * a, 2, clock * 0.58, flat)
    seal(0, 0.1, 0, size * 0.76, ice, 0.74 * a, 2, -clock * 0.47, flat)
    for (let i = 0; i < 50; i++) {
      const k = hash(i),
        theta = i * 2.4,
        fall = clamp(p * (1.34 + 0.61 * k))
      const r = (0.47 + 1.32 * k) * sqrt(fall)
      const y = Y + (1.32 + 2.71 * hash(i + 51)) * fall - 5.08 * fall * fall
      const spin = theta + fall * 8
      const l = 0.11 + hash(i + 29) * 0.37
      shard(
        r * cos(theta),
        y,
        0.21 + r * sin(theta),
        l * sin(spin),
        l * cos(spin),
        l * 0.6 * sin(theta),
        0.017 + 0.052 * hash(i + 79),
        i % 3 ? 0x4cb6ff : ice,
        1.43 * (1 - fall)
      )
      if (i % 3 === 0)
        sprite(
          r * cos(theta),
          y,
          0.29 + r * sin(theta),
          0.146,
          ice,
          (1 - fall) * 2,
          3
        )
    }
    for (let i = 0; i < 18; i++) {
      const a0 = i * 2.39996,
        r = p * (1.24 + 0.92 * hash(i))
      sprite(
        r * cos(a0),
        0.36 + 0.68 * hash(i + 2) + a * 0.69,
        0.34 + sin(a0) * r,
        0.53 + 0.41 * p,
        ice,
        0.21 * a,
        2
      )
    }
    for (let i = 0; i < 78; i++) {
      const y = hash(i) * 2.32 + 0.33 - p * 0.91
      const r = (0.44 + hash(i + 47) * 1.41) * ease(clamp(p * 3))
      sprite(
        cos(i) * r,
        y,
        sin(i) * r + 0.29,
        0.017 + 0.03 * hash(i + 3),
        ice,
        a * 1.45,
        i % 3 ? 1 : 3
      )
    }
    flash(0, Y, 0.5, 1.4, ice, exp(-p * 12))
    illuminate(0.31, 1.45, 1.1, 0x65ccff, 8.2 * a ** 4)
  }

  function thunder(p: number, sky: number, tick: boolean) {
    const power = (1 - p) ** 3
    if (tick) orbit(power * 1.88, true)
    else {
      const strobe = (0.64 + 0.36 * cos(p * 34)) * power
      const length = sky * 1.64 - 2.93
      const bolt = arc(
        0,
        2.94,
        0.08,
        -0.64,
        length,
        -0.3,
        violet,
        strobe * 2.28,
        0.139,
        0.97,
        45
      )
      arc(
        0.04,
        2.94,
        0.13,
        -0.64,
        length,
        -0.3,
        0x5fceff,
        strobe,
        0.077,
        0.97,
        45
      )
      for (let i = 0; i < 7; i++) {
        bolt((1 + i * 4) / 46, fork)
        arc(
          fork.x,
          fork.y,
          fork.z,
          (i % 2 ? -1 : 1) * (0.62 + hash(i) * 1.55),
          length * 0.34,
          -0.45,
          i % 2 ? violet : ice,
          strobe * 0.85,
          0.043,
          0.63,
          i * 13
        )
      }
      for (let i = 0; i < 14; i++) {
        const a = i * 2.4,
          r = (0.74 + hash(i) * 1.59) * ease(clamp(p * 7))
        arc(
          0,
          0.12,
          0,
          r * cos(a),
          0.08 + hash(i + 2) * 0.29,
          r * sin(a),
          violet,
          strobe * 1.49,
          0.056,
          0.47,
          i
        )
      }
      flash(0, 2.96, 0.04, 1.46, 0xc371ff, strobe * 0.96)
      orbit(strobe * 1.1, true)
    }
    for (let i = 0; i < (tick ? 26 : 74); i++) {
      const a = i * 2.4,
        r = (0.28 + hash(i)) * (tick ? 0.79 : 1.57) * sqrt(p)
      const y = tick
        ? Y + 0.64 * cos(i * 7) + p * 0.55
        : 2.93 - p * 2.87 + sin(i) * p * 1.52
      sprite(
        r * cos(a),
        y,
        0.32 + r * sin(a),
        0.036,
        i % 3 ? 0x996cff : ice,
        power * 2.85,
        1,
        2.4,
        a
      )
    }
    illuminate(0, tick ? 1.67 : 2.47, 0.85, 0xab69ff, (tick ? 2.3 : 15) * power)
  }

  function voidLance(p: number, flight: boolean) {
    const head = flight ? 1 - p : -p * 2.7
    const fade = flight ? 1 : (1 - p) ** 4
    for (let i = 0; i < 4; i++) {
      trail(
        28,
        i === 0 ? 0.209 : 0.038,
        i ? 0xe842ff : 0xba3bff,
        fade * (i ? 0.73 : 1.84),
        (u, o) => {
          const f = head + u * 1.52
          const r = i === 0 ? 0 : 0.138 * u
          const spin = (i * TAU) / 3 + u * 11 + clock * 8
          o.set(
            -2.92 * f,
            Y - 0.87 * f + r * sin(spin),
            0.395 + f * 2.48 + r * cos(spin)
          )
        },
        i === 0 ? 2 : 0,
        0.985
      )
    }
    for (let i = 0; i < 68; i++) {
      const u = hash(i + 32)
      const f = head + 1.52 * u
      const spread = (0.033 + 0.23 * u) * sin(i * 12.1 + clock * 8)
      sprite(
        -2.92 * f + 0.42 * spread,
        Y - 0.87 * f + spread,
        0.39 + f * 2.48 + 0.23 * cos(i),
        0.012 + 0.014 * hash(i),
        i % 3 ? 0x872aff : 0xe651ff,
        fade * 1.8 * (1 - u),
        1,
        4.6,
        -1.22
      )
    }
    if (flight) {
      illuminate(
        -2.92 * head,
        Y - 0.87 * head,
        0.7 + 2.48 * head,
        0x9940ff,
        2.6
      )
      return
    }
    const r = 1.57 * sqrt(p)
    for (const s of [-1, 1])
      seal(
        0,
        Y,
        0.51,
        r * (1 + s * 0.16),
        s < 0 ? 0xff3ab4 : 0x8533ff,
        (1 - p) * 1.67,
        3,
        s * clock * 5.31,
        0.41 * s,
        -0.49,
        0.17 * s
      )
    for (let i = 0; i < 72; i++) {
      const a = i * 2.4,
        q = r * hash(i + 3)
      sprite(
        q * cos(a) + 0.63 * p,
        Y + q * sin(a) + 0.24 * p,
        0.42 + 0.67 * cos(i * 7),
        0.034,
        0xbd42ff,
        (1 - p) * 1.41,
        1,
        4.2,
        -1.28
      )
    }
    flash(0, Y, 0.55, 1.41, 0xe82dff, fade)
    illuminate(-0.38, Y, 1.1, 0xd446ff, 5.8 * fade)
  }

  function restore(id: "manafont" | "swiftcast" | "respawn", p: number) {
    const swift = id === "swiftcast",
      rise = id === "respawn"
    const c = rise ? 0x63fff9 : elements[id]
    const z = rise ? 0 : 1.26
    const a = (1 - p) * clamp(p * 15 + 0.36)
    const y = (swift ? 0.62 : 0.28) + ease(p) * (rise ? 2.35 : 0.86)
    if (swift) {
      for (let i = 0; i < 3; i++) {
        seal(
          0,
          y,
          z,
          (1.18 - 0.15 * i) * (0.47 + 0.53 * ease(clamp(p * 3.51))),
          i === 1 ? ivory : gold,
          1.15 * a,
          i ? 4 : 0,
          (i === 1 ? -1 : 1) * clock * 2.4,
          -0.71 + i * 0.72,
          0.48 * cos(i * 2.4 + clock * 5.3),
          clock * 1.41 + i
        )
      }
      flash(0, y, z, 0.84, gold, a * 0.91)
    } else {
      seal(0, y, z, 1.13, c, a * 1.39, 4, clock * 2.51, flat + 0.18)
      for (let i = 0; i < 6; i++) {
        trail(
          31,
          0.059,
          i % 3 ? c : ice,
          0.84 * a,
          (u, o) => {
            const h = clamp(p * 1.49 - u * 0.62)
            const angle = (i * TAU) / 6 + h * 6.24 + clock * 2.9 - u * 0.62
            const r = (0.56 + 0.39 * sin(h * 3.14)) * (rise ? 0.8 : 1)
            o.set(r * cos(angle), 0.068 + h * 3.26, z + r * sin(angle))
          },
          0,
          0.92
        )
      }
      for (let i = 0; i < 20; i++) {
        const h = fract(p + i * 0.618),
          theta = i * 2.4 + clock * 2.8
        const r = 0.78 + 0.2 * cos(i)
        shard(
          r * cos(theta),
          0.14 + h * 2.37,
          z + r * sin(theta),
          0.058 * sin(theta),
          0.24,
          0.05 * cos(theta),
          0.048,
          c,
          1.82 * a
        )
      }
      for (let i = 0; i < 8; i++)
        sprite(
          0.58 * cos(i),
          0.16 + p * 1.16,
          z + 0.45 * sin(i),
          0.93,
          c,
          0.32 * a,
          2
        )
    }
    for (let i = 0; i < 113; i++) {
      const h = fract(p * 1.25 + i * 0.6819),
        angle = hash(i) * TAU + h * 4.37
      const r = (0.23 + 0.84 * hash(i + 51)) * (1 - 0.34 * h)
      sprite(
        r * cos(angle),
        h * 2.96,
        z + r * sin(angle),
        i % 5 ? 0.025 : 0.093,
        i % 3 ? c : ivory,
        a * 2,
        i % 5 ? 1 : 3
      )
    }
    illuminate(0, y, z + 0.41, c, a * 3.6)
  }

  function eruption(id: "fire" | "flare" | "limit-break", p: number) {
    const meteor = id === "limit-break",
      flare = id === "flare"
    const c = elements[id]
    const r = meteor ? 4.36 : flare ? 2.73 : 1.26
    const life = 1 - p
    const light = exp(-p * (meteor ? 7.4 : 9.1))
    const front = ease(clamp(p * 1.65))
    const zone = r * (0.063 + 0.937 * front)
    const pulse = exp(-p * 18)
    // Keep the white-hot singularity compact. Most of the blast energy is
    // carried by the airborne fragments and two independently moving fronts.
    flash(
      0,
      Y,
      0.53,
      (meteor ? 2.13 : flare ? 1.57 : 1.04) * (0.69 + 0.62 * front),
      gold,
      pulse * 1.61
    )
    const shell = orb(
      0,
      Y,
      0.04,
      zone,
      c,
      life ** 2 * (meteor ? 1.63 : 1.11),
      1,
      clock * 2.17
    )
    if (shell) shell.scale.y *= meteor ? 0.69 : 0.84
    seal(0, 0.085, 0, zone * 1.44, c, life ** 2 * 1.83, 1, clock * 2.6, flat)
    if (meteor || flare) {
      seal(
        0,
        0.14,
        0,
        zone * 1.13,
        gold,
        life ** 2 * 1.62,
        1,
        -clock * 2.2,
        flat - 0.03
      )
      seal(
        0,
        Y,
        0.19,
        zone * 1.16,
        0xffb052,
        life ** 3 * 0.91,
        1,
        clock * 1.68,
        flat + 0.28,
        0.08
      )
    }
    for (let i = 0; i < (meteor ? 21 : flare ? 14 : 7); i++) {
      const k = hash(i + 17),
        phase = i * 2.39996
      const f = clamp(p * (1.34 + 0.6 * hash(i + 7)))
      const q = sin(f * Math.PI)
      const l = r * (0.29 + 0.68 * k)
      trail(
        24,
        (0.135 + 0.205 * k) * (meteor ? 1.42 : 1),
        i % 4 ? 0xff3e0b : gold,
        (1 - f) ** 1.11 * 1.52,
        (u, o) => {
          const w = phase + u * (0.74 + 2.32 * k) + f * 2.03
          const radius = l * (0.17 + 0.78 * sqrt(f)) * (0.23 + 0.97 * u)
          const h = (0.29 + q) * (0.49 + 0.75 * hash(i)) * r * u
          o.set(
            cos(w) * radius,
            Y - 0.61 + sin(phase) * 0.57 + h + 0.11 * sin(8 * u + clock * 8),
            0.14 + sin(w) * radius
          )
        },
        3,
        0.94
      )
    }
    for (let i = 0; i < (meteor ? 468 : flare ? 277 : 124); i++) {
      const f = clamp((p - 0.096 * hash(i)) * (1.04 + hash(i + 12) * 1.46))
      if (f === 0 || f === 1) continue
      const a = i * 2.39996 + f * (1 + hash(i + 41) * 0.84)
      const reach = r * (0.28 + hash(i + 3) * 0.99) * Math.sqrt(f)
      const y = Y + (1 + hash(i + 52) * r * 3.16) * f - (r * 1.66 + 1.8) * f * f
      if (y < 0.018) continue
      const x = cos(a) * reach,
        z = 0.31 + sin(a) * reach
      const size = (0.008 + 0.023 * hash(i * 7.23)) * (meteor ? 1.13 : 1)
      sprite(
        x,
        y,
        z,
        size,
        i % 7 === 0 ? ivory : i % 3 ? 0xff6616 : gold,
        (1 - f) * 2.46,
        1,
        1.16 + hash(i) * 3.76,
        -cos(a) * 1.03
      )
    }
    if (meteor) {
      for (let i = 0; i < 47; i++) {
        const f = clamp(p * (1.09 + 0.45 * hash(i + 61)))
        const a = i * 2.39996,
          radius = 4.76 * (0.27 + 0.79 * hash(i + 42))
        const speed = 4.26 + hash(i) * 9.7
        const h = Y + f * speed - f * f * 16.73
        if (h < 0) continue
        const dx = cos(a) * radius,
          dz = sin(a) * radius
        const x = dx * f,
          y = h,
          z = dz * f
        const length = 0.086 + 0.16 * hash(i + 81)
        shard(
          x,
          y,
          z,
          length * sin(26 * f + i),
          length * cos(26 * f + i),
          length * 0.49,
          length * 0.41,
          0xff5015,
          life * 1.54,
          true
        )
        trail(8, length * 0.39, 0xff4d0c, 0.91 * life, (u, o) => {
          const q = Math.max(0, f - u * 0.083)
          o.set(dx * q, Y + q * speed - q * q * 16.73, dz * q)
        })
      }
      for (let i = 0; i < 20; i++) {
        const a = i * 2.4
        sprite(
          cos(a) * zone * 0.67,
          0.51 + p * hash(i) * 1.64,
          sin(a) * zone * 0.67,
          0.63 + 1.24 * p,
          0xff521a,
          life ** 2 * 0.48,
          2
        )
      }
    }
    illuminate(
      -0.13,
      Y,
      1.42,
      c,
      (meteor ? 49 : flare ? 20 : 8) * light + (meteor ? 6 : 2) * life ** 3
    )
  }

  return {
    push(event: CombatEvent) {
      if (event.kind !== "cast-start") active.push(event)
    },
    update(state: Combat, now: number, reduced: boolean, sky: number) {
      clock = reduced ? 0 : now % 4096
      forms.reset()
      direct.intensity = bounce.intensity = 0
      if (state.cast) casting(state.cast, now, sky, reduced)
      if (state.dot && !reduced) orbit(0.44 + 0.13 * sin(clock * 11.9))
      for (let i = active.length - 1; i >= 0; i--) {
        const event = active[i],
          age = Math.max(0, now - event.at / 1000)
        const id = event.kind === "respawn" ? "respawn" : event.action
        const tick = event.kind === "dot-tick"
        const life = reduced
          ? 0.24
          : tick
            ? 0.38
            : id === "respawn"
              ? 1.07
              : duration[id]
        const travel = reduced ? 0 : travelTime(event)
        if (age >= life + travel) {
          active.splice(i, 1)
          continue
        }
        if (reduced) {
          const color = id === "respawn" ? ice : elements[id]
          const a = 1 - age / life
          sprite(0, Y, 0.43, 0.82, color, 0.23 * a)
          illuminate(0.23, Y, 1.1, color, a * 0.72)
          continue
        }
        const flight = age < travel
        const p = flight ? age / travel : (age - travel) / life
        switch (id) {
          case "respawn":
          case "swiftcast":
          case "manafont":
            restore(id, p)
            break
          case "scathe":
            voidLance(p, flight)
            break
          case "blizzard":
            frost(p, flight)
            break
          case "thunder":
            thunder(p, sky, tick)
            break
          case "fire":
          case "flare":
          case "limit-break":
            if (!flight) eruption(id, p)
            else if (id === "fire") fireball(p)
            else implosion(0.71 + 0.29 * p)
            break
        }
      }
      batches.commit()
      direct.getWorldPosition(dusk.flashPosition.value)
      dusk.radiance.value.copy(direct.color).multiplyScalar(direct.intensity)
      return active.length > 0 || (!reduced && !!(state.dot || state.cast))
    },
  }
}
