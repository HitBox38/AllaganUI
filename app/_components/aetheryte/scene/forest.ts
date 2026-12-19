import * as T from "three"
import { fbm, mesh, randomSequence, TAU, waterY, type Dusk } from "./common"
import { tile } from "./textures"

// Bake needle sprays once. Close trees use a card for each individual bough,
// while a whole distant tree covers only a few dozen pixels.
function needles(whole: boolean) {
  const w = whole ? 192 : 640,
    h = whole ? 512 : 320
  const atlas = tile(whole ? "pine" : "bough", w, h, () => {
    const pixels = new Uint8Array(w * h * 4)
    const random = randomSequence(whole ? 658 : 813)
    function stroke(
      x: number,
      y: number,
      dx: number,
      dy: number,
      r: number,
      tone: number
    ) {
      const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))
      for (let k = 0; k <= steps; k++) {
        const t = k / Math.max(steps, 1)
        const cx = x + dx * t,
          cy = y + dy * t
        const size = r * (1 - 0.82 * t) + 0.47
        for (
          let j = Math.max(0, Math.floor(cy - size));
          j < Math.min(h, cy + size + 1);
          j++
        ) {
          for (
            let i = Math.max(0, Math.floor(cx - size));
            i < Math.min(w, cx + size + 1);
            i++
          ) {
            const coverage = Math.min(
              1,
              size + 0.4 - Math.sqrt((i - cx) ** 2 + (j - cy) ** 2)
            )
            const p = 4 * (j * w + i)
            if (coverage * 255 > pixels[p + 3]) {
              pixels[p] = tone
              pixels[p + 3] = coverage * 255
            }
          }
        }
      }
    }
    if (whole) {
      stroke(w / 2, 0, 0, h, 5, 112)
      for (let i = 0; i < 175; i++) {
        const f = i / 175,
          side = i % 2 ? 1 : -1
        const y = h * (0.985 - 0.89 * f)
        const len = side * (2 + 83 * f ** 0.74) * (0.35 + random() * 0.65)
        const dy = -Math.abs(len) * (0.22 + 0.59 * random())
        stroke(w / 2, y, len, dy, 2, 140)
        for (let j = 0; j < 24; j++) {
          const t = random()
          stroke(
            w / 2 + t * len,
            y + t * dy,
            side * (1 + random() * 11),
            (0.26 - random()) * (8 + f * 34),
            1 + f * 4 * random(),
            100 + 140 * random()
          )
        }
      }
    } else {
      const curve = (f: number) => h * (0.72 - 0.66 * f + 0.41 * f * f)
      for (let j = 0; j < 48; j++) {
        const f = j / 48
        stroke(
          f * w * 0.963,
          curve(f),
          w * 0.023,
          curve(f + 0.023) - curve(f),
          5.4 * (1 - f),
          105
        )
      }
      for (let j = 0; j < 180; j++) {
        const f = random() * 0.937,
          base = f * w,
          y = curve(f)
        const s = (1 - f) ** 0.39 * (0.52 + random() * 0.48)
        const dx = s * (31 + random() * 93)
        const dy = s * (j % 3 === 0 ? 21 + random() * 79 : -37 - random() * 91)
        const tone = 72 + random() * 133
        stroke(base, y, dx, dy, 2 * s, tone)
        for (let i = 0; i < 56; i++) {
          const t = random()
          const dl = (9 + random() * 26) * (1 - t * 0.55) * s
          const angle = Math.atan2(dy, dx) + (random() - 0.5) * 2
          stroke(
            base + dx * t,
            y + dy * t,
            Math.cos(angle) * dl,
            Math.sin(angle) * dl,
            1.4 * s,
            tone + 40 * random()
          )
        }
      }
    }
    return pixels
  })
  atlas.wrapS = atlas.wrapT = T.ClampToEdgeWrapping
  return atlas
}

function treeline(scene: T.Scene, dusk: Dusk) {
  const random = randomSequence(785)
  const geo = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0)
  const shader = new T.ShaderMaterial({
    uniforms: { ...dusk, pine: { value: needles(true) } },
    vertexShader: `
      varying vec2 tex;
      varying vec3 world;
      void main(){
        tex = uv;
        world = (instanceMatrix * vec4(position,1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
      }`,
    fragmentShader: `
      uniform sampler2D pine;
      uniform float time;
      varying vec2 tex;
      varying vec3 world;
      void main(){
        vec4 data = texture2D(pine,tex);
        float edge = .47*pow(max(0.,1.-tex.y),.63);
        if(data.a < .37+.24*tex.y || abs(tex.x-.5)>edge) discard;
        float depth = smoothstep(42.,63.,-world.z);
        float warmth = 1.-smoothstep(-29.,19.,world.x);
        vec3 pineColor = mix(vec3(.031,.036,.052),vec3(.068,.046,.051),warmth);
        vec3 haze = mix(vec3(.098,.089,.119),vec3(.183,.098,.087),warmth);
        float fog = .72*depth+.29*(1.-smoothstep(.0,2.9,world.y));
        vec3 tint = pineColor*(.73+.34*data.r+.14*tex.y);
        gl_FragColor = vec4(mix(tint,haze,fog),1.);
      }`,
  })
  const stand = new T.InstancedMesh(geo, shader, 7900)
  const o = new T.Object3D()
  for (let i = 0; i < stand.count; i++) {
    const layer = i % 4,
      x = 162 * ((Math.floor(i / 4) + random()) / (stand.count / 4) - 0.5)
    const n = fbm(x * 0.075 + 43, layer + 2.4)
    const h = (0.79 + random() ** 2 * 2.16) * (n + 0.45) + 0.09 * layer
    o.position.set(
      x,
      waterY - 0.26 + n * layer * 0.41,
      -42.7 - layer * 5.1 - random() * 3.4
    )
    o.rotation.z = (random() - 0.5) * 0.104
    o.scale.set(h * (0.209 + random() * 0.16), h, 1)
    o.updateMatrix()
    stand.setMatrixAt(i, o.matrix)
  }
  scene.add(stand)
  // Low banks bury the trunks. Mist diffuses the individual tree silhouettes
  // toward their roots on both sides of the waterline.
  const bank = new T.PlaneGeometry(166, 1.4, 480, 1)
  const points = bank.attributes.position
  const bankColors: number[] = []
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i)
    const n = fbm(x * 0.28, 31)
    points.setY(i, points.getY(i) + 0.67 * n)
    const warm = 1 - T.MathUtils.smoothstep(x, -29, 19)
    const level = 0.86 + 0.28 * n
    bankColors.push(
      (0.053 + 0.039 * warm) * level,
      (0.05 + 0.011 * warm) * level,
      (0.068 - 0.004 * warm) * level
    )
  }
  bank.setAttribute("color", new T.Float32BufferAttribute(bankColors, 3))
  mesh(
    scene,
    bank,
    new T.MeshBasicMaterial({ vertexColors: true }),
    0,
    waterY - 0.73,
    -42.65
  )
  mesh(
    scene,
    new T.PlaneGeometry(166, 4.9),
    new T.ShaderMaterial({
      uniforms: { time: dusk.time, grain: dusk.grain },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec3 p;
      void main(){
        p = position;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec3 p;
      uniform float time;
      uniform sampler2D grain;
      void main(){
        float n = texture2D(grain,vec2(p.x*.19+time*.047,p.y*1.39)/128.).r;
        vec3 sky = mix(vec3(.132,.077,.078),vec3(.054,.059,.082),smoothstep(-26.,20.,p.x));
        float veil = 1.-smoothstep(-2.25,1.6,p.y+n*.97);
        gl_FragColor = vec4(sky,veil*.77);
      }`,
    }),
    0,
    waterY + 2.41,
    -42.5
  )
}

export function forest(scene: T.Scene, near: T.Group, dusk: Dusk) {
  treeline(scene, dusk)
  const random = randomSequence(469)
  const branch = new T.PlaneGeometry(1, 1, 6, 2).translate(0.5, 0, 0)
  const needlesMaterial = new T.ShaderMaterial({
    uniforms: { ...dusk, pine: { value: needles(false) } },
    side: T.DoubleSide,
    vertexShader: `
      uniform float time;
      varying vec2 tex;
      varying vec3 world;
      varying float light;
      void main(){
        tex = uv;
        vec4 p = modelMatrix*instanceMatrix*vec4(position,1.);
        p.x += (.012+.033*uv.x)*sin(time*1.23+p.z+p.y*.63);
        p.y += .025*uv.x*uv.x*sin(time*1.7+p.z*2.1+p.y*3.);
        world = p.xyz;
        light = .52+.38*abs(normalize(instanceMatrix[0].xyz).z)+.33*uv.y;
        gl_Position = projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader: `
      varying vec2 tex;
      varying vec3 world;
      varying float light;
      uniform sampler2D pine;
      uniform vec3 radiance, flashPosition;
      void main(){
        vec4 n = texture2D(pine,tex);
        if(n.a<.36) discard;
        float tips = tex.x*tex.x*(.33+.67*tex.y);
        vec3 lit = mix(vec3(.045,.036,.026),vec3(.014,.045,.061),smoothstep(-3.,3.,world.x));
        vec3 shade = vec3(.008,.017,.021)*(.38+n.r*.78)*light;
        shade += lit*tips*(.28+n.r*.57);
        vec3 delta = flashPosition-world;
        shade += radiance * (.018*light)/(2.+dot(delta,delta));
        gl_FragColor = vec4(shade,1.);
      }`,
  })
  const bark = new T.MeshStandardMaterial({ color: 0x2b211c, roughness: 0.96 })
  const occlusionGeometry = new T.PlaneGeometry(5.6, 3.8)
  const occlusionMaterial = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
        varying vec2 v;
        void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
        varying vec2 v;
        void main(){ gl_FragColor=vec4(.002,.003,.006,.76*exp(-4.*dot(v,v))); }`,
  })
  const trees = [
    [-1, 0.081, -4.9, 8.9],
    [-1, 0.008, -5.2, 6.36],
    [-1, 0.133, -6.8, 4.5],
    [1, 0.083, -5.6, 6.95],
    [1, 0.012, -4.9, 8.61],
    [1, 0.135, -6.9, 4.23],
  ].map(([side, inset, z, height]) => {
    const crown = new T.Group()
    near.add(crown)
    const trunk = new T.CylinderGeometry(0.009, 0.132, height, 10)
    mesh(crown, trunk, bark, 0, height * 0.5)
    const count = Math.floor(45 * height)
    const needles = new T.InstancedMesh(branch, needlesMaterial, count)
    const twig = new T.Object3D()
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996 + random() * 0.34
      const f =
        (0.71 * Math.floor(i / 12) + (0.29 * i) / 12) / Math.ceil(count / 12)
      const l = (0.026 + 0.172 * f ** 0.79) * height * (0.51 + 0.7 * random())
      twig.position.set(
        0.023 * Math.sin(f * 4),
        height * (0.984 - 0.925 * f + 0.016 * random()),
        0
      )
      twig.scale.set(l, l * (0.57 + 0.29 * random()), 1)
      twig.rotation.set(
        (random() - 0.5) * 1.3,
        a,
        -0.31 + 0.27 * f + random() * 0.26,
        "YZX"
      )
      twig.updateMatrix()
      needles.setMatrixAt(i, twig.matrix)
    }
    crown.add(needles)
    const occlusion = mesh(
      crown,
      occlusionGeometry,
      occlusionMaterial,
      0,
      0.215
    )
    occlusion.rotation.x = -TAU / 4
    return { side, inset, z, crown }
  })
  return (view: number, portrait: number) => {
    for (const { side, inset, z, crown } of trees) {
      const distance = 10 - z
      crown.position.set(
        side * view * distance * (0.5 - inset + 0.045 * portrait),
        0.02,
        z
      )
      crown.scale.set(
        1 - 0.59 * portrait,
        1 - 0.18 * portrait,
        1 - 0.5 * portrait
      )
    }
  }
}
