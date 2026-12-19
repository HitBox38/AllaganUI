import * as T from "three"
import { geometry, noise, randomSequence, TAU } from "./common"

// UVs follow real height instead of the spacing of the profile control points.
// The centre of the target stays aligned when the ties compress the sack.
export function sack(head = false) {
  const profile = head
    ? [
        [0, 2.396],
        [0.154, 2.422],
        [0.211, 2.458],
        [0.249, 2.524],
        [0.26, 2.656],
        [0.246, 2.764],
        [0.205, 2.831],
        [0, 2.845],
      ]
    : [
        [0, 1.105],
        [0.221, 1.121],
        [0.274, 1.175],
        [0.338, 1.282],
        [0.363, 1.341],
        [0.355, 1.39],
        [0.397, 1.435],
        [0.426, 1.506],
        [0.432, 1.626],
        [0.415, 1.743],
        [0.388, 1.808],
        [0.404, 1.899],
        [0.388, 2.017],
        [0.337, 2.128],
        [0.274, 2.221],
        [0.202, 2.315],
        [0.157, 2.376],
        [0.122, 2.423],
        [0, 2.425],
      ]
  const curve = new T.SplineCurve(profile.map(([x, y]) => new T.Vector2(x, y)))
  const points = curve.getPoints(head ? 34 : 84)
  const g = new T.LatheGeometry(points, 104, -Math.PI)
  const pos = g.attributes.position
  const ao: number[] = []
  for (let i = 0; i < pos.count; i++) {
    const u = g.attributes.uv.getX(i)
    const a = (u - 0.5) * TAU
    const y = pos.getY(i)
    const v = head ? (y - 2.396) / 0.449 : (y - 1.105) / 1.32
    const bands = head
      ? Math.min(y - 2.405, 2.816 - y)
      : Math.min(
          Math.abs(y - 1.377),
          Math.abs(y - 1.819),
          Math.abs(y - 2.39),
          y - 1.102
        )
    const bound = Math.exp(-((bands / 0.077) ** 2))
    const fold = Math.cos(18 * a + 2.1 * Math.sin(4 * a + v * 6) + v * 7)
    const seam = Math.exp(
      -((Math.abs(a) - 1.22 - 0.06 * Math.sin(v * 11)) ** 2) * 1480
    )
    const sag =
      0.009 * Math.sin(3 * a + v * 6.4) + 0.005 * Math.sin(7 * a - v * 8)
    const radius = points[i % points.length].x
    const wrinkle =
      0.006 * (noise(pos.getX(i) * 23, y * 19) - 0.5) +
      0.007 * Math.sin(11 * a + v * 9.4) +
      bound * (0.012 * fold - 0.006) -
      seam * 0.009
    const r = Math.max(0, radius + sag + wrinkle)
    pos.setXYZ(
      i,
      r * Math.sin(a),
      y + 0.007 * Math.sin(2 * a + v * 7),
      r * Math.cos(a) * (head ? 0.91 : 0.835)
    )
    g.attributes.uv.setY(i, v)
    const value =
      0.97 - 0.28 * bound - 0.23 * seam + 0.055 * Math.cos(9 * a + v * 10)
    ao.push(value, value, value)
  }
  g.setAttribute("color", new T.Float32BufferAttribute(ao, 3))
  g.computeVertexNormals()
  return g
}

// Two slightly uneven turns of three-strand rope. Strand twist is resolved
// in the silhouette. The normal map supplies the much finer hemp filaments.
export function binding(radius: number, depth: number, size: number) {
  const p: number[] = [],
    uv: number[] = [],
    ix: number[] = []
  const twists = Math.max(8, Math.round((radius * 1.74) / size))
  const steps = twists * 9,
    sides = 6
  for (const row of [-1, 1]) {
    for (let strand = 0; strand < 3; strand++) {
      const start = p.length / 3
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU
        const twist = a * twists + (strand * TAU) / 3 + 0.41 * row
        const wave =
          0.23 * Math.sin(a * 3 + 0.3 * row) + 0.17 * Math.cos(a * 2.0)
        for (let k = 0; k <= sides; k++) {
          const f = (k / sides) * TAU
          const thickness =
            size * (0.366 * Math.cos(twist) + 0.656 * Math.cos(f))
          const lift =
            size *
            (0.366 * Math.sin(twist) + 0.656 * Math.sin(f) + 0.923 * row + wave)
          p.push(
            (radius + thickness) * Math.sin(a),
            lift,
            (depth + thickness) * Math.cos(a)
          )
          uv.push((k / sides) * 0.16, (i / steps) * twists * 0.175)
          if (k < sides && i < steps) {
            const j = start + i * (sides + 1) + k
            ix.push(
              j,
              j + sides + 1,
              j + 1,
              j + 1,
              j + sides + 1,
              j + sides + 2
            )
          }
        }
      }
    }
  }
  return geometry(p, ix, uv)
}

export function thatch(
  seed: number,
  count: number,
  radius: number,
  length: number,
  spread: number
) {
  const random = randomSequence(seed)
  const p: number[] = [],
    uv: number[] = [],
    ix: number[] = [],
    color: number[] = []
  const sides = 4,
    sections = 6
  for (let i = 0; i < count; i++) {
    const a = i * 2.399963 + random() * 0.09
    const layer = i % 3 === 0 ? Math.sqrt(random()) : 0.55 + 0.45 * random()
    const width = (0.0036 + 0.0049 * random()) * (1.43 - 0.61 * layer)
    const fan = spread * layer * (0.53 + 0.66 * random())
    const drop = length * (0.64 + 0.47 * random()) + 0.021 * Math.sin(6 * a)
    const sway = (random() - 0.5) * length * 0.18
    const curl = (random() - 0.5) * length * 0.14
    const u = random()
    const tone = (0.43 + 0.73 * random()) * (0.39 + 0.56 * layer)
    const start = p.length / 3
    for (let j = 0; j <= sections; j++) {
      const t = j / sections
      const r =
        radius * layer +
        fan * t * (1.44 - 0.44 * t) +
        sway * t * t +
        curl * Math.sin(t * 3.5)
      const bend = a + 0.14 * t * Math.sin(a * 24)
      const droop = radius < 0.1 ? Math.sign(seed) * t * t * 0.045 : 0
      const x = r * Math.cos(bend) - droop,
        z = r * Math.sin(bend)
      const w = width * (1 - 0.85 * t ** 5)
      for (let k = 0; k < sides; k++) {
        const phi = u * TAU + (k * TAU) / sides
        p.push(x + w * Math.cos(phi), -drop * t, z + w * Math.sin(phi))
        uv.push(u + k * 0.008, t * 0.92)
        const c = tone * (0.58 + 0.54 * t + 0.054 * k)
        color.push(c, c, c)
        if (j < sections) {
          const m = start + j * sides + k,
            n = start + j * sides + ((k + 1) % sides)
          ix.push(m, n, m + sides, n, n + sides, m + sides)
        }
      }
    }
  }
  return geometry(p, ix, uv, color)
}
