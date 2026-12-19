import * as T from "three"
import { fbm, noise, randomSequence, TAU } from "./common"

type Finish = "timber" | "iron" | "flax" | "target" | "straw" | "hemp" | "soil"
type Maps = { albedo: Uint8Array; normal: Uint8Array; orm: Uint8Array }
const size = 512
const clamp = T.MathUtils.clamp
const smooth = T.MathUtils.smoothstep
const byte = (n: number) => clamp(Math.round(n), 0, 255)

// Cache only immutable CPU pixels. Each mount gets its own disposable GL
// textures, even if two heroes are visible or a context has just been restored.
const surfaces = new Map<Finish, Maps>()
const tiles = new Map<string, Uint8Array>()

export function tile(
  name: string,
  w: number,
  h: number,
  bake: () => Uint8Array
) {
  let bytes = tiles.get(name)
  if (!bytes) {
    bytes = bake()
    tiles.set(name, bytes)
  }
  return texture(bytes, w, h)
}

function texture(bytes: Uint8Array, w = size, h = size) {
  const map = new T.DataTexture(bytes, w, h, T.RGBAFormat)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

export function grainTexture() {
  return tile("grain", 512, 512, () => {
    const data = new Uint8Array(512 * 512 * 4)
    const random = randomSequence(831)
    for (let i = 0; i < 512 * 512; i++) {
      const x = (i % 512) / 4,
        y = Math.floor(i / 512) / 4
      data[4 * i] = noise(x, y, 128) * 255
      data[4 * i + 1] = noise(x + 41, y - 13, 128) * 255
      data[4 * i + 2] = random() * 255
      data[4 * i + 3] = 255
    }
    return data
  })
}

export function lunarTerrain() {
  return tile("moon", size, size, () => {
    const pixels = new Uint8Array(size * size * 4)
    const random = randomSequence(487)
    const heights = new Float32Array(size * size)
    for (let i = 0; i < heights.length; i++) {
      const u = (i % size) / size,
        v = Math.floor(i / size) / size
      const rock = fbm(u * 10 + 7, v * 10 + 3)
      const maria = fbm(u * 3.8 + 1.6 + rock * 0.55, v * 4.5 + 54, 6)
      heights[i] =
        0.71 +
        rock * 0.31 -
        smooth(maria, 0.46, 0.67) * 0.46 +
        (random() - 0.5) * 0.08
    }
    // Lithic basins, shaded floors and sun-facing ejecta rims.
    for (let i = 0; i < 1700; i++) {
      const cx = random() * size,
        cy = random() * size
      const radius = 1 + random() ** 6 * 17
      for (
        let y = Math.max(0, Math.floor(cy - radius * 1.4));
        y < Math.min(size, cy + radius * 1.4);
        y++
      ) {
        for (
          let x = Math.max(0, Math.floor(cx - radius * 1.4));
          x < Math.min(size, cx + radius * 1.4);
          x++
        ) {
          const dx = (x - cx) / radius,
            dy = (y - cy) / radius
          const r = Math.sqrt(dx * dx + dy * dy)
          const rim = Math.exp(-((r - 0.91) ** 2) * 32)
          heights[y * size + x] +=
            rim * (0.08 - 0.13 * dx + 0.15 * dy) -
            0.11 * (1 - smooth(r, 0.25, 0.82))
        }
      }
    }
    for (let i = 0; i < heights.length; i++) {
      pixels[i * 4] = byte(heights[i] * 255)
      pixels[i * 4 + 3] = 255
    }
    return pixels
  })
}

function* bake(kind: Finish): Generator<void, Maps> {
  const n = size * size
  const albedo = new Uint8Array(n * 4),
    normal = new Uint8Array(n * 4)
  const orm = new Uint8Array(n * 4),
    relief = new Float32Array(n)
  const random = randomSequence(5917)
  for (let i = 0; i < n; i++) {
    if ((i & 8191) === 0) yield
    const u = (i % size) / size,
      v = Math.floor(i / size) / size
    const coarse = noise(u * 8, v * 8, 8) - 0.5
    const mid = noise(u * 32, v * 32, 32) - 0.5
    const grit = random() - 0.5
    const fine = noise(u * 128, v * 128, 128) - 0.5
    let r: number, g: number, b: number, h: number, rough: number
    let light = 1,
      cavity = 1
    switch (kind) {
      case "target":
      case "flax": {
        const body = kind === "target"
        // Warp and weft alternate which strand passes over the crossing.
        const x = u * (body ? 144 : 94) + 0.36 * coarse + mid * 0.12
        const y = v * (body ? 74 : 35) + 0.19 * coarse + fine * 0.05
        const a = Math.abs(Math.sin(Math.PI * x)),
          d = Math.abs(Math.sin(Math.PI * y))
        const over = 0.5 + 0.5 * Math.sin(Math.PI * x) * Math.sin(Math.PI * y)
        const thread =
          (a * over + d * (1 - over)) * 0.66 + Math.max(a, d) * 0.34
        const fuzz = 0.12 * grit + fine * 0.15
        light = 0.762 + thread * 0.319 + coarse * 0.27 + mid * 0.125 + fuzz
        r = 165
        g = 131
        b = 98
        h = thread * 0.64 + fuzz * 0.75 + 0.25 * mid
        cavity = 0.76 + thread * 0.24
        rough = 0.95 - thread * 0.12 + grit * 0.12
        if (body) {
          // Project the paint onto the front of the *actual* sack profile.
          // The UV seam is hidden on the back. Pigment soaks into the fibres.
          const theta = (u - 0.5) * TAU
          const dx = 0.424 * Math.sin(theta) + 0.006
          const dy = (v * 1.32 + 1.105 - 1.59) * 0.998
          const distance =
            Math.sqrt(dx * dx + dy * dy) +
            0.011 * mid +
            0.006 * fine +
            grit * 0.003
          const wear = smooth(
            mid * 0.56 + fine * 0.65 + grit * 0.44,
            0.39,
            0.69
          )
          const pigment =
            Math.abs(theta) < 1.2
              ? (1 - smooth(distance, 0.207, 0.216)) * (0.95 - wear * 0.81)
              : 0
          const cream =
            smooth(distance, 0.071, 0.082) *
            (1 - smooth(distance, 0.143, 0.153))
          r += (171 + 53 * cream - r) * pigment
          g += (35 + 163 * cream - g) * pigment
          b += (19 + 146 * cream - b) * pigment
          h += pigment * (0.28 - thread * 0.14)
          rough -= 0.15 * pigment
        }
        break
      }
      case "timber": {
        const curl = noise(4 * u + 0.4, v * 4, 4)
        const rings = u * 14 + coarse * 0.65 + curl * 0.91 + mid * 0.08
        const latewood = Math.abs(Math.sin(TAU * rings)) ** 12
        const grain = noise(u * 128 + curl * 5, v * 8, 128)
        const splits = smooth(grain + fine * 0.15, 0.78, 0.98)
        light =
          0.92 +
          coarse * 0.42 +
          grain * 0.29 -
          latewood * 0.23 -
          splits * 0.4 +
          0.12 * grit
        r = 100
        g = 73
        b = 54
        h =
          0.2 * coarse +
          grain * 0.38 -
          0.17 * latewood -
          splits * 0.5 +
          0.06 * grit
        cavity = 1 - splits * 0.5
        rough = 0.79 - grain * 0.17 + fine * 0.2
        break
      }
      case "iron": {
        const dent = noise(u * 64 + mid * 0.75, v * 64 + coarse, 64)
        const scale = smooth(
          0.5 + mid * 0.7 + fine * 0.4 + grit * 0.25,
          0.68,
          0.95
        )
        const oxide = smooth(coarse + 0.56 * mid + fine * 0.36, 0.35, 0.66)
        light = 0.91 + coarse * 0.25 + mid * 0.2 + 0.16 * grit + 0.2 * dent
        r = 82 + 30 * oxide
        g = 81 - 17 * oxide
        b = 92 - 43 * oxide
        h = 0.6 * mid + dent * 0.55 + fine * 0.21 + grit * 0.09 - 0.3 * scale
        rough = 0.36 + 0.23 * mid + 0.19 * fine + 0.28 * oxide + 0.19 * scale
        cavity = 1 - scale * 0.22
        break
      }
      case "hemp":
      case "straw": {
        const rope = kind === "hemp"
        const x = u * (rope ? 30 : 72) + v * (rope ? 16 : 0) + coarse * 0.47
        const twist = Math.abs(Math.sin(Math.PI * x))
        const fiber = noise(u * 256 + (rope ? v * 128 : 0), v * 8, 256)
        light =
          0.49 +
          0.31 * twist +
          fiber * 0.53 +
          coarse * 0.29 +
          mid * 0.18 +
          0.15 * grit
        r = rope ? 161 : 183
        g = rope ? 128 : 149
        b = rope ? 91 : 99
        h = 0.33 * twist + 0.48 * fiber + mid * 0.23 + 0.09 * grit
        cavity = 0.63 + 0.37 * twist
        rough = 0.76 + 0.18 * mid - fiber * 0.08
        break
      }
      case "soil": {
        const stone = smooth(mid * 0.4 + fine + 0.14 * grit, 0.28, 0.54)
        const dust = noise(u * 64, v * 64, 64)
        light =
          0.75 +
          0.19 * dust +
          0.28 * coarse +
          0.23 * mid +
          0.32 * fine +
          0.23 * grit +
          0.2 * stone
        r = 210
        g = 208
        b = 202
        rough = 0.94 - stone * 0.26 - 0.15 * dust + fine * 0.18
        cavity = 0.88 + fine * 0.26 + mid * 0.09
        h =
          coarse +
          mid * 0.7 +
          0.28 * fine +
          stone * 0.4 +
          0.28 * dust +
          grit * 0.2
        break
      }
    }
    const k = i * 4
    albedo[k] = byte(r * light)
    albedo[k + 1] = byte(g * light)
    albedo[k + 2] = byte(b * light)
    albedo[k + 3] = orm[k + 3] = 255
    orm[k] = byte(255 * cavity)
    orm[k + 1] = byte(255 * rough)
    relief[i] = h
  }
  const mask = size - 1
  for (let y = 0; y < size; y++) {
    if ((y & 31) === 0) yield
    for (let x = 0; x < size; x++) {
      const i = y * size + x
      const dx =
        relief[y * size + ((x - 1) & mask)] -
        relief[y * size + ((x + 1) & mask)]
      const dy =
        relief[((y - 1) & mask) * size + x] -
        relief[((y + 1) & mask) * size + x]
      const k = 127 / Math.sqrt(1 + dx * dx + dy * dy)
      normal[i * 4] = 128 + dx * k
      normal[i * 4 + 1] = 128 + dy * k
      normal[i * 4 + 2] = 128 + k
      normal[i * 4 + 3] = 255
    }
  }
  return { albedo, normal, orm }
}

// Keep the initial weave/normal bake out of a single long animation frame.
// The shared iterator is synchronous, so a second mount can resume it safely.
function* bakeSurfaces() {
  for (const kind of [
    "flax",
    "target",
    "timber",
    "hemp",
    "iron",
    "straw",
    "soil",
  ] as const)
    surfaces.set(kind, yield* bake(kind))
}
const preparation = bakeSurfaces()

export function surfaceProgress() {
  return clamp(surfaces.size / 7, 0, 1)
}

export function prepareSurfaces() {
  const deadline = performance.now() + 8
  do {
    if (preparation.next().done) return true
  } while (performance.now() < deadline)
  return false
}

export function surface(kind: Finish) {
  const set = surfaces.get(kind)
  if (!set) throw new Error(`Material ${kind} was not prepared`)
  const map = texture(set.albedo),
    normalMap = texture(set.normal)
  const orm = texture(set.orm)
  map.colorSpace = T.SRGBColorSpace
  for (const t of [map, normalMap, orm]) t.anisotropy = kind === "soil" ? 8 : 4
  const relief =
    kind === "iron"
      ? 0.67
      : kind === "soil"
        ? 1.15
        : kind === "straw"
          ? 0.31
          : 0.82
  return new T.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new T.Vector2(relief, relief),
    roughnessMap: orm,
    aoMap: orm,
    roughness: 1,
    metalness: kind === "iron" ? 0.88 : 0,
  })
}
