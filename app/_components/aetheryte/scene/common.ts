import * as T from "three"

export const TAU = Math.PI * 2
export const waterY = -0.2
export const shoreZ = -8.1

export function randomSequence(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

const random = randomSequence(7812)
const lattice = Float32Array.from({ length: 256 * 256 }, random)

// Power-of-two periods also let the surface baker sample across a UV seam.
export function noise(x: number, y: number, period = 256) {
  const i = Math.floor(x),
    j = Math.floor(y),
    mask = period - 1
  const x0 = i & mask,
    x1 = (i + 1) & mask
  const y0 = (j & mask) * 256,
    y1 = ((j + 1) & mask) * 256
  const u = x - i,
    v = y - j
  const s = u * u * (3 - 2 * u),
    t = v * v * (3 - 2 * v)
  return (
    (lattice[y0 + x0] * (1 - s) + lattice[y0 + x1] * s) * (1 - t) +
    (lattice[y1 + x0] * (1 - s) + lattice[y1 + x1] * s) * t
  )
}

export function fbm(x: number, y: number, octaves = 5) {
  let n = 0,
    a = 0.52
  for (let i = 0; i < octaves; i++) {
    n += a * noise(x, y)
    const nx = x * 1.64 - y * 1.21 + 43
    y = x * 1.21 + y * 1.64 + 7
    x = nx
    a *= 0.49
  }
  return n
}

export function mesh<G extends T.BufferGeometry, M extends T.Material>(
  parent: T.Object3D,
  geometry: G,
  material: M,
  x = 0,
  y = 0,
  z = 0
) {
  const object = new T.Mesh(geometry, material)
  object.position.set(x, y, z)
  parent.add(object)
  return object
}

export function geometry(
  vertices: number[],
  indices: number[],
  uvs?: number[],
  colors?: number[]
) {
  const g = new T.BufferGeometry()
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3))
  g.setIndex(indices)
  if (uvs) g.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2))
  if (colors) g.setAttribute("color", new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

export function uniforms(grain: T.Texture) {
  return {
    grain: { value: grain },
    time: { value: 0 },
    aspect: { value: 1 },
    moon: { value: new T.Vector2() },
    crystal: { value: new T.Vector3() },
    elevation: new T.Uniform<T.DataTexture | null>(null),
    terrainUV: { value: new T.Vector4() },
    flashPosition: { value: new T.Vector3() },
    radiance: { value: new T.Color(0) },
  }
}
export type Dusk = ReturnType<typeof uniforms>

// A small periodic noise tile, sampled with derivatives so distant ripples and
// wisps naturally lose their highest frequencies.
export const turbulence = `
  uniform sampler2D grain;
  float field(vec2 p) { return texture2D(grain, p / 128.).r; }
  float mist(vec2 p) {
    mat2 m = mat2(1.62,1.23,-1.23,1.62);
    float f = field(p) * .54;
    p = m * p + 13.2;
    f += field(p) * .27;
    p = m * p + 7.5;
    return f + field(p) * .13 + field(m * p) * .06;
  }
`

export const worldVertex = `
  varying vec3 world;
  void main(){
    world = (modelMatrix * vec4(position, 1.)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
  }
`

export function disposeTree(root: T.Object3D) {
  const resources = new Set<T.BufferGeometry | T.Material | T.Texture>()
  function track(value: unknown) {
    if (value instanceof T.Texture && !value.isRenderTargetTexture)
      resources.add(value)
  }
  root.traverse((o) => {
    if (o instanceof T.InstancedMesh) o.dispose()
    if (o instanceof T.DirectionalLight || o instanceof T.PointLight)
      o.shadow.dispose()
    if (!(
      o instanceof T.Mesh ||
      o instanceof T.Points ||
      o instanceof T.Line ||
      o instanceof T.Sprite
    ))
      return
    if (!(o instanceof T.Sprite)) resources.add(o.geometry)
    if (o.customDepthMaterial) resources.add(o.customDepthMaterial)
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (resources.has(m)) continue
      resources.add(m)
      Object.values(m).forEach(track)
      if (m instanceof T.ShaderMaterial)
        for (const uniform of Object.values(m.uniforms)) track(uniform.value)
    }
  })
  resources.forEach((r) => r.dispose())
}
