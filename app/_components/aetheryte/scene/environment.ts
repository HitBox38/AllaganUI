import * as T from "three"
import { fbm, geometry, mesh, turbulence, type Dusk } from "./common"
import { lunarTerrain, surface } from "./textures"
import { crystalIsland } from "./crystal"
import { lake } from "./lake"
import { forest } from "./forest"
import { meadow } from "./meadow"
import type { SceneStage } from "./world"

function firmament(scene: T.Scene, dusk: Dusk) {
  const sky = mesh(
    scene,
    new T.SphereGeometry(230, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { ...dusk, moonMap: { value: lunarTerrain() } },
      vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix)*position,1.);
        gl_Position = p.xyww;
      }
    `,
      fragmentShader: `
      ${turbulence}
      uniform float time, aspect;
      uniform sampler2D moonMap;
      uniform vec2 moon;
      uniform vec3 radiance;
      varying vec3 ray;
      vec2 randomPair(vec2 p) {
        vec3 v = fract(p.xyx * vec3(.1031,.1030,.0973));
        v += dot(v, v.yzx + 33.33);
        return fract((v.xx + v.yz)*v.zy);
      }
      float stars(vec2 p, float density, float size) {
        vec2 c = p*density, id = floor(c);
        vec2 seed = randomPair(id);
        vec2 delta = fract(c) - (.12 + .76*seed);
        float light = randomPair(id+18.56).x;
        float reach = max(.017, length(fwidth(c)) * .42);
        float point = 1. - smoothstep(.0, reach*size, length(delta));
        return point * smoothstep(.69,1.,light) *
          (.74 + .26*sin(time*(1.1+seed.y) + seed.x*32.));
      }
      void main() {
        vec3 d = normalize(ray);
        vec2 p = d.xy / max(.001,-d.z);
        float x = p.x / (.788*aspect), altitude = p.y;
        float rose = 1. - smoothstep(-.43,.075,x);
        float evening = smoothstep(-.04,.35,altitude);
        vec3 east = mix(vec3(.29,.197,.212),vec3(.070,.117,.206),smoothstep(.015,.19,altitude));
        east = mix(east,vec3(.018,.046,.094),smoothstep(.17,.414,altitude));
        vec3 west = mix(vec3(.72,.382,.239),vec3(.259,.149,.161),evening);
        vec3 color = mix(east,west,rose);
        color += vec3(.255,.102,.047)*exp(-pow(abs(altitude-.016)*14.,2.))*(1.-smoothstep(-.31,.48,x));
        // Wind-sheared cirrus. Horizontal perspective tightens at the horizon.
        vec2 q = p*vec2(3.5,19.) + vec2(time*.008,42.);
        float veil = mist(q+mist(q*.58)*.9);
        float wisps = mist(q*vec2(2.6,5.) + veil*2.2);
        float haze = smoothstep(.34,.73,veil*.7+wisps*.3) *
          (.8-.45*evening);
        color += mix(vec3(.10,.058,.050),vec3(.15,.091,.064),rose)*haze;
        color += vec3(.05,.029,.017)*(wisps-.5)*haze;
        // The moon and stellar field use the same world directions in the mirror.
        vec2 m = (p-moon) / (.0325*min(1.,.55+aspect*.4));
        float r = length(m);
        float edge = max(.003,fwidth(r));
        float disk = 1. - smoothstep(1.-edge,1.+edge,r);
        float starlight = stars(p,85.,1.23)*.94 + stars(p+4.,41.,1.57)*1.35;
        color += vec3(.86,.94,1.)*starlight*smoothstep(.079,.31,altitude)*(1.-haze);
        vec3 corona = vec3(1.,.813,.627) *
          (.053*exp(-r*.30) + .137*exp(-r*.85) + .18*exp(-abs(r-1.)*8.));
        color += corona;
        float albedo = texture2D(moonMap,clamp(m*.493+.5,.005,.995)).r;
        float edgeLight = sqrt(max(0.,1.-r*r));
        vec3 moonlight = vec3(1.08,1.02,.92)*(.18+pow(albedo,1.6)*1.13)*(.66+.34*edgeLight);
        color = mix(color,moonlight+color*.13,disk);
        color += radiance * .00049 * exp(-4.*abs(p.x)-7.*max(0.,altitude));
        gl_FragColor = vec4(color,1.);
      }
    `,
    })
  )
  sky.frustumCulled = false
  sky.renderOrder = -20
}

function mountains(scene: T.Scene, dusk: Dusk) {
  const material = new T.ShaderMaterial({
    uniforms: { ...dusk },
    side: T.DoubleSide,
    vertexShader: `
      varying vec3 point, slope;
      varying vec2 band;
      void main() {
        point = position;
        slope = normal;
        band = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      ${turbulence}
      varying vec3 point, slope;
      varying vec2 band;
      uniform float time;
      void main() {
        vec2 rock = vec2(point.x+.09*point.z,point.y);
        float n = mist(rock*vec2(.27,.15));
        // Vary the fall line across the basin. Fine gullies converge down
        // each face and disappear into low-lying valley mist.
        float warp = mist(rock*vec2(.84,.42)+n*2.);
        vec2 strata = vec2(rock.x+.42*rock.y*sign(point.x)+1.4*n+.56*warp,rock.y);
        float crags = mist(strata*vec2(1.55,.49));
        float fold = abs(crags-.49)*2.;
        float scree = field(strata*vec2(4.5,3.2)+warp);
        float shade = dot(normalize(slope),normalize(vec3(-.74,.53,.31)));
        float warm = 1.-smoothstep(-60.,43.,point.x);
        vec3 far = mix(vec3(.142,.118,.151),vec3(.259,.142,.122),warm);
        vec3 close = mix(vec3(.048,.053,.076),vec3(.101,.064,.063),warm);
        vec3 color = mix(close,far,band.x);
        float textureLight = (fold-.31)*.16 + (scree-.5)*.057 + (warp-.5)*.12;
        color *= .82 + shade*.11 + n*.23 + textureLight*smoothstep(.15,.89,band.y);
        float vapor = mist(rock*vec2(.09,.5)+time*.006);
        float air = (1.-smoothstep(.0,.98,band.y)) * (.32+.53*vapor);
        vec3 haze = mix(vec3(.121,.121,.157),vec3(.231,.131,.116),warm);
        gl_FragColor = vec4(mix(color,haze,air*.7),1.);
      }`,
  })
  for (let layer = 0; layer < 3; layer++) {
    const depth = [125, 95, 72][layer]
    const vertices: number[] = [],
      indices: number[] = [],
      uv: number[] = []
    const nx = 860,
      ny = 19
    for (let i = 0; i <= nx; i++) {
      const a = (i / nx - 0.5) * 2.95
      const flank = T.MathUtils.smoothstep(
        Math.abs(a - 0.031 * layer),
        0.015,
        0.419
      )
      const mass = 0.023 + flank * 0.129 + 0.013 * Math.sin(a * 11 + layer * 3)
      const ridge = fbm(a * 9.3 + 23.1, 5.37 + layer * 3.9, 7)
      const peak =
        depth *
        (mass + (ridge - 0.46) * (0.043 + flank * 0.133)) *
        (1 - 0.195 * layer)
      for (let j = 0; j <= ny; j++) {
        const f = j / ny
        const erosion = fbm(a * 43 + layer * 71, f * 2.3, 4)
        const z = 10 - depth + depth * 0.18 * (1 - f)
        const x = a * depth + (1 - f) * depth * 0.015 * (erosion - 0.5)
        const y =
          -1 + (2.18 + peak) * f + (erosion - 0.5) * (1.09 - f) * peak * 0.63
        vertices.push(x, y, z)
        uv.push(1 - layer * 0.5, f)
        const k = i * (ny + 1) + j
        if (i < nx && j < ny)
          indices.push(k, k + ny + 1, k + 1, k + 1, k + ny + 1, k + ny + 2)
      }
    }
    mesh(scene, geometry(vertices, indices, uv), material)
  }
}

export function* environment(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  dusk: Dusk
): Generator<
  SceneStage,
  {
    resize(width: number, height: number): void
    reflect: ReturnType<typeof lake>["reflect"]
    dispose: ReturnType<typeof lake>["dispose"]
  }
> {
  const near = new T.Group()
  scene.add(near)
  firmament(scene, dusk)
  mountains(scene, dusk)
  yield { progress: 0.66, stage: "Sculpting twilight horizon…" }
  const soil = surface("soil")
  const fitIsland = crystalIsland(scene, dusk, soil.clone())
  const fitForest = forest(scene, near, dusk)
  yield { progress: 0.76, stage: "Raising the Aetheryte…" }
  const fitGround = meadow(near, dusk, soil)
  const mirror = lake(scene, near, camera, dusk)
  return {
    resize(width: number, height: number) {
      const view =
        2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * camera.aspect
      const portrait = 1 - T.MathUtils.smoothstep(camera.aspect, 0.52, 1.39)
      dusk.moon.value.set(
        -view * (0.248 + 0.076 * portrait),
        0.26 - portrait * 0.026
      )
      fitIsland(view, portrait)
      fitForest(view, portrait)
      fitGround(view, portrait)
      mirror.resize(width, height)
    },
    reflect: mirror.reflect,
    dispose: mirror.dispose,
  }
}
