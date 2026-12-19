import * as T from "three"
import {
  fbm,
  geometry,
  mesh,
  noise,
  randomSequence,
  shoreZ,
  TAU,
  turbulence,
  type Dusk,
} from "./common"

const smooth = T.MathUtils.smoothstep
function path(z: number) {
  return (
    0.17 * Math.sin(z * 0.59) +
    0.42 * smooth(-z, 2.4, 7.8) -
    0.11 * smooth(z, 1.5, 4.5)
  )
}
function width(z: number) {
  return 0.94 + 0.098 * Math.cos(z * 1.22) - 0.36 * smooth(-z, 3.1, 8)
}
function verge(x: number, z: number) {
  return (
    Math.abs(x - path(z)) - width(z) + 0.34 * (noise(x * 2.4, z * 2.4) - 0.5)
  )
}
function ground(x: number, z: number) {
  const soil = fbm(x * 0.67, z * 0.67, 4)
  const ridge = smooth(verge(x, z), -0.22, 0.82)
  const lip = 0.45 * (noise(x * 0.71, 6) - 0.5)
  return (
    ridge * (0.048 + 0.185 * soil + 0.034 * noise(x * 6, z * 6)) -
    (0.39 + 0.29 * ridge) * (1 - smooth(z + lip, shoreZ - 0.65, shoreZ + 0.94))
  )
}

function pathAndBank(root: T.Group, mat: T.MeshStandardMaterial, dusk: Dusk) {
  const land = new T.PlaneGeometry(43, 16, 288, 142)
  land.rotateX(-Math.PI / 2)
  land.translate(0, 0, -1.5)
  const p = land.attributes.position,
    tones: number[] = []
  const height = new Uint8Array(p.count)
  const moss = new T.Color(0x33412b),
    bare = new T.Color(0x65534b)
  const damp = new T.Color(0x393339)
  const tone = new T.Color()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      n = fbm(x * 0.83 + 81, z * 1.13)
    const t = verge(x, z) + 0.65 * (n - 0.5)
    const wear = 0.8 + 0.59 * (n - 0.5) + 0.24 * noise(x * 5.3, z * 6.1)
    tone.copy(bare).lerp(moss, smooth(t, -0.29, 0.27))
    tone.lerp(damp, 1 - smooth(z, shoreZ, shoreZ + 1.65))
    tone.multiplyScalar(wear * (1 - 0.41 * smooth(t, 0.12, 1.4)))
    tones.push(tone.r, tone.g, tone.b)
    const elevation = ground(x, z)
    height[i] = Math.round(Math.max(0, elevation) * 255)
    p.setY(i, elevation)
    land.attributes.uv.setXY(i, x / 2.63, z / 2.63)
  }
  land.setAttribute("color", new T.Float32BufferAttribute(tones, 3))
  land.computeVertexNormals()
  mat.vertexColors = true
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      #include <roughnessmap_fragment>
      roughnessFactor *= mix(.33,1.,smoothstep(-3.1,-2.45,vMapUv.y));
    `
    )
  }
  mesh(root, land, mat).receiveShadow = true
  // Ground seals sample the very same height field as the soil. Use texel
  // centres at the vertices and bilinear interpolation between them.
  const { widthSegments: nx, heightSegments: ny } = land.parameters
  const map = new T.DataTexture(height, nx + 1, ny + 1, T.RedFormat)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  dusk.elevation.value = map
  const sx = nx / (land.parameters.width * (nx + 1))
  const sz = ny / (land.parameters.height * (ny + 1))
  return () =>
    dusk.terrainUV.value.set(sx / root.scale.x, sz, 0.5, 0.5 + 1.5 * sz)
}

function grass(root: T.Group, dusk: Dusk) {
  const random = randomSequence(23952)
  const shape = geometry(
    [
      -0.5, 0, 0, 0.5, 0, 0, -0.44, 0.4, 0.044, 0.44, 0.4, 0.044, -0.3, 0.77,
      0.174, 0.3, 0.77, 0.174, 0, 1, 0.385,
    ],
    [0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6]
  )
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    lights: true,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...dusk },
    vertexShader: `
      #include <common>
      #include <shadowmap_pars_vertex>
      uniform float time;
      uniform vec3 flashPosition, radiance;
      varying vec3 base, bounce;
      void main(){
        vec4 worldPosition = modelMatrix*instanceMatrix*vec4(position,1.);
        vec3 p = worldPosition.xyz;
        float h = position.y;
        float bend = sin(p.x*1.4+p.z*1.14+time*1.74)+.58*cos(p.z*2.4-time*1.06);
        worldPosition.x += (bend*.035+.014*sin(p.x*10.+time*2.45))*h*h;
        worldPosition.z += .019*sin(p.z*3.2+p.x+time)*h*h;
        vec3 transformedNormal = mat3(viewMatrix)*vec3(0.,1.,0.);
        vec4 mvPosition = viewMatrix*worldPosition;
        #include <shadowmap_vertex>
        float tip = h*h;
        float facing = abs(normalize(instanceMatrix[0].xyz).x);
        float ao = .19+.81*h;
        float bank = 1.-.33*smoothstep(1.,4.,p.z);
        vec3 tint = mix(vec3(.011,.017,.008),instanceColor,tip);
        tint += mix(vec3(.021,.019,.018),vec3(.007,.024,.041),smoothstep(-5.,4.,p.x))*tip*facing;
        base = tint*(.52+.44*facing+.11*bend)*ao*bank;
        vec3 d = flashPosition-p;
        bounce = radiance*(.023+.029*facing)*ao/(.72+dot(d,d));
        gl_Position = projectionMatrix*mvPosition;
      }`,
    fragmentShader: `
      #include <common>
      #include <bsdfs>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      varying vec3 base, bounce;
      void main() {
        gl_FragColor = vec4(base*(.46+.54*getShadowMask())+bounce,1.);
      }`,
  })
  const blades = new T.InstancedMesh(shape, mat, 62000)
  blades.receiveShadow = true
  const o = new T.Object3D(),
    tint = new T.Color()
  const green = new T.Color(0x364f30),
    dry = new T.Color(0x63583b)
  let cx = 0,
    cz = 0,
    length = 0,
    dir = 0
  let count = 0
  for (let i = 0; i < blades.count; i++) {
    if (i % 5 === 0) {
      cz = shoreZ + 0.52 + random() * 12.5
      const extent = (10 - cz) * 0.91
      const s = random() > 0.5 ? 1 : -1
      // Lay down clumps in order of distance from the trail. Portrait views
      // can then skip all the outer instances in one draw call.
      const distance = (i + random() * 5) / blades.count
      cx = path(cz) + s * (width(cz) + distance ** 1.26 * extent)
      length = 0.125 + 0.245 * noise(cx * 1.62, cz * 1.62) + 0.13 * random()
      dir = random() * TAU
    }
    const x = cx + (random() - 0.5) * 0.27,
      z = cz + (random() - 0.5) * 0.29
    const edge = verge(x, z)
    if (edge < -0.13 || (edge < 0 && random() > 0.37)) continue
    const h =
      length *
      (0.49 + 0.63 * random()) *
      (0.4 + 0.6 * smooth(edge, -0.13, 0.34))
    o.position.set(x, ground(x, z) - 0.025, z)
    o.rotation.set(
      (random() - 0.5) * 0.38,
      dir + i * 2.4,
      (random() - 0.5) * 0.56,
      "YXZ"
    )
    o.scale.set(0.009 + 0.018 * random(), h, h * (0.39 + random()))
    o.updateMatrix()
    tint
      .copy(green)
      .lerp(dry, random() ** 2)
      .multiplyScalar(0.36 + 0.57 * random())
    blades.setMatrixAt(count, o.matrix)
    blades.setColorAt(count++, tint)
  }
  blades.count = count
  root.add(blades)
  return (halfWidth: number) => {
    const limit = Math.min(1, (halfWidth + 0.055) / 0.91)
    blades.count = Math.ceil(count * limit ** (1 / 1.26))
  }
}

function bloom() {
  const points: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  function vertex(x: number, y: number, z: number, c: number) {
    points.push(x, y, z)
    const color = new T.Color(c)
    colors.push(color.r, color.g, color.b)
  }
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7
    const x = Math.cos(a),
      z = Math.sin(a)
    const k = points.length / 3
    vertex(0, 0, 0, 0xffce76)
    vertex(0.58 * x + 0.23 * z, 0.12, 0.58 * z - 0.23 * x, 0xc3ddff)
    vertex(x, 0.26 + 0.09 * Math.sin(i * 4), z, 0xfffaff)
    vertex(0.58 * x - 0.23 * z, 0.12, 0.58 * z + 0.23 * x, 0xdeebff)
    indices.push(k, k + 2, k + 1, k, k + 3, k + 2)
  }
  const k = points.length / 3
  vertex(-0.045, 0, 0, 0x53602c)
  vertex(0.045, 0, 0, 0x53602c)
  vertex(-0.75, -8, 0, 0x374522)
  vertex(-0.67, -8, 0, 0x374522)
  indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3)
  return geometry(points, indices, undefined, colors)
}

function scatter(root: T.Group, dusk: Dusk) {
  const random = randomSequence(746)
  const flowers = new T.InstancedMesh(
    bloom(),
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      side: T.DoubleSide,
    }),
    560
  )
  const rock = new T.IcosahedronGeometry(1, 2)
  const pos = rock.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const f = 0.75 + 0.47 * fbm(x * 2 + 6.72, y * 1.14 + z * 2.96)
    pos.setXYZ(i, x * f, y * f, z * f)
  }
  rock.computeVertexNormals()
  const lichen = new T.MeshStandardMaterial({ roughness: 0.84 })
  lichen.onBeforeCompile = (shader) => {
    shader.uniforms.grain = dusk.grain
    shader.vertexShader =
      "varying vec3 vRock;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\n vRock = (modelMatrix*instanceMatrix*vec4(position,1.)).xyz;"
      )
    shader.fragmentShader =
      "varying vec3 vRock;\n" +
      turbulence +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      float spots = mist(vRock.xz*24.+vRock.y*13.);
      float fleck = smoothstep(.57,.7,spots);
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.152,.167,.069),fleck*.75)*(.66+.72*spots);
    `
      )
  }
  const stones = new T.InstancedMesh(rock, lichen, 116)
  const pebbles = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    lichen,
    544
  )
  const o = new T.Object3D()
  const tint = new T.Color()
  for (const batch of [flowers, stones, pebbles]) {
    let x = 0,
      z = 0
    for (let i = 0; i < batch.count; i++) {
      const small = batch === pebbles
      if (i % 4 === 0 || small) {
        z = shoreZ + 0.65 + random() * 12.1
        const s = random() > 0.5 ? 1 : -1
        x =
          path(z) +
          s *
            (width(z) +
              (small
                ? random() ** 0.45 - 1.01
                : random() ** 1.72 * (10 - z) * 0.81 + 0.14))
      }
      const px = x + random() * 0.37 - 0.185,
        pz = z + random() * 0.33 - 0.165
      const y = ground(px, pz)
      if (batch === flowers) {
        const s = 0.017 + random() ** 1.26 * 0.033
        o.position.set(px, y + 0.125 + 4.7 * s, pz)
        o.scale.setScalar(s)
        o.rotation.set(
          -0.25 + random() * 0.99,
          random() * TAU,
          (random() - 0.5) * 0.91
        )
        tint.setHex(random() < 0.48 ? 0x96bcfb : 0xe2ebff)
      } else {
        const s = small
          ? 0.007 + 0.021 * random()
          : 0.047 + 0.35 * random() ** 3
        o.position.set(px, y - 0.13 * s, pz)
        o.scale.set(s * 1.25, s * (0.36 + random() * 0.4), s * 0.87)
        o.rotation.set(random() * 0.23, random() * TAU, 0.46 * random() - 0.23)
        tint
          .setHex(small ? 0x69574e : 0x525057)
          .multiplyScalar(0.46 + random() * 0.65)
      }
      o.updateMatrix()
      batch.setMatrixAt(i, o.matrix)
      batch.setColorAt(i, tint)
    }
    batch.receiveShadow = true
    root.add(batch)
  }
}

export function meadow(
  parent: T.Group,
  dusk: Dusk,
  soil: T.MeshStandardMaterial
) {
  const root = new T.Group()
  parent.add(root)
  const fitBank = pathAndBank(root, soil, dusk)
  const fitGrass = grass(root, dusk)
  scatter(root, dusk)
  return (view: number, portrait: number) => {
    root.scale.x = Math.max(1 - 0.34 * portrait, view / 1.8)
    fitBank()
    fitGrass((view * 0.5) / root.scale.x)
  }
}
