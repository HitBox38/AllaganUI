import * as T from "three"
import {
  fbm,
  geometry,
  mesh,
  randomSequence,
  TAU,
  turbulence,
  waterY,
  type Dusk,
} from "./common"

// Irregular prismatic growth, with an offset termination and thinner faces
// between the broad cleavages of each spike.
function quartz(seed: number) {
  const rnd = randomSequence(seed)
  const p: number[] = [],
    uv: number[] = [],
    ix: number[] = []
  const sides = 9
  const tilt = rnd() * 0.32 - 0.16
  for (let j = 0; j < sides; j++) {
    const a = (TAU * (j + 0.26 * rnd())) / sides
    const r = 0.88 + rnd() * 0.21
    const end = 0.72 + rnd() * 0.14
    const column = [
      [0.84, 0],
      [1, 0.23 + rnd() * 0.12],
      [0.82, end - 0.23],
      [0.67, end],
      [0.0, 1],
    ]
    for (const [w, y] of column) {
      p.push(Math.sin(a) * r * w + tilt * y, y, Math.cos(a) * r * w)
      uv.push(j / sides, y)
    }
    for (let i = 0; i < 4; i++) {
      const a = j * 5 + i,
        b = ((j + 1) % sides) * 5 + i
      ix.push(a, b, a + 1)
      if (i < 3) ix.push(a + 1, b, b + 1)
    }
  }
  const g = geometry(p, ix, uv)
  const flat = g.toNonIndexed()
  g.dispose()
  flat.computeVertexNormals()
  return flat
}

export function crystalIsland(
  scene: T.Scene,
  dusk: Dusk,
  moss: T.MeshStandardMaterial
) {
  const rnd = randomSequence(4980)
  const island = new T.Group()
  island.position.set(0, waterY, -28)
  scene.add(island)
  moss.vertexColors = true
  moss.roughness = 0.58
  const shoal = new T.SphereGeometry(1, 88, 28)
  const pos = shoal.attributes.position
  const tint: number[] = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const n = fbm(x * 4.6 + 7, z * 4.6 + 9)
    pos.setXYZ(i, x * (5.9 + n), y * (0.47 + n * 0.36) - 0.12, z * (3.1 + n))
    const color = new T.Color(0x485952).lerp(new T.Color(0x849477), n)
    color.multiplyScalar((0.6 + 0.58 * n) * (0.38 + 0.62 * Math.max(y, 0)))
    tint.push(color.r, color.g, color.b)
  }
  shoal.setAttribute("color", new T.Float32BufferAttribute(tint, 3))
  shoal.computeVertexNormals()
  mesh(island, shoal, moss)
  const stones = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshStandardMaterial({
      color: 0x3b494c,
      roughness: 0.56,
    }),
    83
  )
  const stone = new T.Object3D()
  for (let i = 0; i < stones.count; i++) {
    const a = i * 2.39996,
      r = 0.63 + 0.35 * rnd()
    stone.position.set(
      6.1 * r * Math.sin(a),
      0.38 * (1 - r),
      3.4 * r * Math.cos(a)
    )
    const s = 0.08 + rnd() ** 2 * 0.51
    stone.rotation.set(0.14 * rnd(), a, 0.4 * rnd())
    stone.scale.set(s * 1.6, s * 0.62, s)
    stone.updateMatrix()
    stones.setMatrixAt(i, stone.matrix)
  }
  island.add(stones)
  const inner = new T.ShaderMaterial({
    uniforms: { ...dusk },
    vertexShader: `
      varying vec3 vGem;
      void main(){
        vGem = position;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 vGem;
      uniform float time;
      void main(){
        float flux = .94+.06*sin(time*1.23+vGem.y*4.);
        float beam = pow(max(0.,1.-abs(vGem.x)),3.);
        vec3 c = mix(vec3(.008,.22,.81),vec3(.62,2.27,3.7),beam);
        gl_FragColor = vec4(c*flux*(.68+.32*vGem.y),1.);
      }`,
  })
  const outer = new T.MeshPhysicalMaterial({
    color: 0x4989ab,
    roughness: 0.14,
    metalness: 0.16,
    ior: 1.47,
    clearcoat: 0.94,
    clearcoatRoughness: 0.11,
    envMapIntensity: 1.4,
    transparent: true,
    opacity: 0.74,
    depthWrite: true,
  })
  outer.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { time: dusk.time, grain: dusk.grain })
    shader.vertexShader =
      "varying vec3 vGem;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n vGem = position;"
      )
    shader.fragmentShader =
      "varying vec3 vGem;\nuniform float time;\n" +
      turbulence +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        float facing = clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        float edge = pow(1.-facing,2.25);
        float h = vGem.y;
        float cleave = abs(normal.x*.87+normal.y*.52);
        float striae = mist(vec2(vGem.x*9.+vGem.z*7.,h*4.+vGem.x*.65));
        float fracture = pow(1.-abs(2.*striae-1.),21.);
        float vein = smoothstep(.58,.86,striae)*smoothstep(.05,.43,h);
        float light = .94+.06*sin(time*1.23+h*4.);
        vec3 azure = mix(vec3(.006,.045,.185),vec3(.061,.318,.714),smoothstep(.02,.64,h));
        vec3 ice = mix(azure,vec3(.54,.89,1.21),smoothstep(.67,1.,h));
        vec3 glint = vec3(.37,.83,1.49) * (edge*.46 + .13*vein + fracture*.069);
        glint += vec3(.8,1.,1.08)*pow(cleave,9.)*(.45+h);
        float bevel = .32+.43*cleave+.29*striae+.26*normal.x;
        outgoingLight = outgoingLight*.29 + (ice*bevel+glint)*light;
        diffuseColor.a = clamp(.81+edge*.17-.23*vein-.15*cleave,.52,1.);
        #include <opaque_fragment>`
      )
  }
  const spikes = [
    // x, z, height, radius, outward lean, turn
    [0, -0.12, 13.75, 1.05, -0.008, 0.22],
    [-0.84, -0.34, 7.48, 0.69, 0.113, 2.2],
    [0.83, -0.51, 8.1, 0.61, -0.154, 0.61],
    [-1.54, 0.03, 5.26, 0.56, 0.2, 1.9],
    [1.68, -0.14, 5.98, 0.54, -0.193, 0.17],
    [-2.18, 0.27, 3.03, 0.46, 0.35, 3.4],
    [2.25, 0.18, 3.65, 0.48, -0.21, 2.04],
    [-0.56, 0.72, 5.13, 0.51, 0.19, 0.63],
    [0.64, 0.64, 4.62, 0.54, -0.083, 1.4],
    [-1.11, 0.83, 3.12, 0.38, 0.23, 4.4],
    [1.47, 0.78, 3.38, 0.46, -0.21, 0.42],
    [-0.02, 1.03, 3.72, 0.49, 0.042, 3.9],
    [0.71, 1.24, 2.21, 0.38, -0.17, 1.25],
    [-1.83, 0.97, 1.59, 0.35, 0.41, 2.1],
    [1.82, 1.21, 2.03, 0.39, -0.24, 1.27],
  ]
  const forms = [quartz(405), quartz(72), quartz(97), quartz(384)]
  spikes.forEach(([x, z, h, r, lean, turn], i) => {
    const growth = new T.Group()
    growth.position.set(x, 0.17, z)
    growth.rotation.set(0.06 * (rnd() - 0.5), turn, lean, "ZXY")
    island.add(growth)
    const shape = forms[i % forms.length]
    mesh(growth, shape, inner).scale.set(r * 0.69, h * 0.966, r * 0.69)
    const skin = mesh(growth, shape, outer)
    skin.scale.set(r, h, r)
    skin.renderOrder = 1 + Math.floor((z + 1) * 3)
  })
  const shine = new T.PointLight(0x61ceff, 51, 11)
  shine.position.set(0.1, 2.3, 2.7)
  island.add(shine)

  const aura = mesh(
    island,
    new T.PlaneGeometry(18, 19),
    new T.ShaderMaterial({
      uniforms: { time: dusk.time },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `
      varying vec2 v;
      void main() {
        v = uv*2.-1.;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 v;
      uniform float time;
      void main() {
        float air = exp(-dot(v,v)*5.7);
        gl_FragColor=vec4(.066,.33,.64,air*(.44+.05*sin(time*1.23)));
      }`,
    }),
    0,
    4.7,
    -1
  )
  aura.material.forceSinglePass = true
  const dust = new T.BufferGeometry()
  const seeds: number[] = []
  for (let i = 0; i < 185; i++) seeds.push(rnd(), rnd(), rnd())
  dust.setAttribute("position", new T.Float32BufferAttribute(seeds, 3))
  const points = new T.Points(
    dust,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { time: dusk.time },
      vertexShader: `
      uniform float time;
      varying float energy;
      void main() {
        float h = fract(position.y+time*(.019+.034*position.z));
        float a = 6.283*position.x + time*.14;
        float r = (2.+position.z*2.4)*(1.-h*.46);
        vec3 p = vec3(sin(a)*r,h*(7.+9.*position.x),cos(a)*r);
        energy = sin(3.14159*h)*(.55+.45*sin(time*1.7+position.y*39.));
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize = 1.+position.z*3.;
      }`,
      fragmentShader: `
      varying float energy;
      void main() {
        float d = length(gl_PointCoord-.5);
        gl_FragColor = vec4(.83,1.8,2.8,energy*(1.-smoothstep(.0,.49,d)));
      }`,
    })
  )
  points.frustumCulled = false
  points.renderOrder = 9
  island.add(points)
  return (view: number, portrait: number) => {
    const s = 1 - 0.24 * portrait
    island.position.x = view * 38 * (0.212 + 0.031 * portrait)
    island.scale.set(s * (1 - 0.38 * portrait), s, s)
    shine.intensity = 51 * s * s
    dusk.crystal.value.copy(island.position)
  }
}
