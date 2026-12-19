import * as T from "three"
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js"
import { OutputPass } from "three/addons/postprocessing/OutputPass.js"
import { RenderPass } from "three/addons/postprocessing/RenderPass.js"
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js"
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js"
import { disposeTree, mesh } from "./common"

// A full sphere of incident radiance. The warm bank behind the viewer and
// narrow cyan strip from the island are particularly visible in the cap.
function duskProbe(renderer: T.WebGLRenderer) {
  const sky = new T.Scene()
  const generator = new T.PMREMGenerator(renderer)
  try {
    mesh(
      sky,
      new T.SphereGeometry(15, 24, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader: `
        varying vec3 ray;
        void main() {
          ray = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        }`,
        fragmentShader: `
        varying vec3 ray;
        float lobe(vec3 d, vec3 axis, float focus) {
          return pow(max(0.,dot(d,normalize(axis))),focus);
        }
        void main() {
          vec3 d = normalize(ray);
          vec3 horizon = mix(vec3(.94,.43,.245),vec3(.18,.28,.59), smoothstep(-.8,.7,d.x));
          vec3 sky = mix(horizon, vec3(.12,.2,.42), smoothstep(0.,.62,d.y));
          vec3 c = mix(vec3(.048,.031,.021),sky,smoothstep(-.18,.09,d.y));
          c += vec3(10.,7.7,5.6)*lobe(d,vec3(-.68,.63,-.45),72.);
          c += vec3(1.3,1.,.84)*lobe(d,vec3(-.67,.45,.77),12.);
          c += vec3(.42,4.1,7.2)*lobe(d, vec3(.5,.18,-1.),46.);
          gl_FragColor = vec4(c,1.);
        }`,
      })
    )
    return generator.fromScene(sky)
  } finally {
    generator.dispose()
    disposeTree(sky)
  }
}

export function lighting(scene: T.Scene, renderer: T.WebGLRenderer) {
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.03
  renderer.shadowMap.enabled = true
  // r187 removed PCFSoftShadowMap. PCF now filters a five-sample Vogel disk.
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const key = new T.DirectionalLight(0xffe4cf, 1.85)
  key.castShadow = true
  key.shadow.mapSize.set(1536, 1536)
  key.shadow.bias = -0.00024
  key.shadow.normalBias = 0.009
  key.shadow.radius = 3.2
  const fill = new T.DirectionalLight(0xffbdab, 0.5)
  fill.position.set(-4, 0.6, 6)
  const rim = new T.DirectionalLight(0x72c8ff, 1.35)
  rim.position.set(4.2, 1.7, -4.8)
  scene.add(
    key,
    key.target,
    fill,
    rim,
    new T.HemisphereLight(0xc4d5ff, 0xa36b48, 0.46)
  )
  const probe = duskProbe(renderer)
  scene.environment = probe.texture
  scene.environmentIntensity = 0.63
  return {
    fit(root: T.Group) {
      const s = root.scale.x
      const r = Math.max(3.6, s * 4.3)
      key.target.position.copy(root.position)
      key.position.set(-5, 7.1, 1.8).multiplyScalar(s).add(root.position)
      const camera = key.shadow.camera
      camera.left = camera.bottom = -r
      camera.right = camera.top = r
      camera.near = 0.05
      camera.far = Math.max(20, s * 19)
      camera.updateProjectionMatrix()
      renderer.shadowMap.needsUpdate = true
    },
    dispose() {
      scene.environment = null
      probe.dispose()
    },
  }
}

export function film(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.Camera
) {
  const hdr = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType })
  const composer = new EffectComposer(renderer, hdr)
  composer.setPixelRatio(1)
  const bloom = new UnrealBloomPass(new T.Vector2(1, 1), 0.43, 0.52, 1.16)
  bloom.materialHighPassFilter.uniforms.smoothWidth.value = 0.42
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  // OutputPass has already applied ACES and the sRGB transfer. Resolve fine
  // silhouettes and dither in display space, just before the 8-bit write.
  const finish = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      resolution: { value: new T.Vector2() },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D tDiffuse;
      uniform vec2 resolution;
      vec3 tap(vec2 d) {
        return textureLod(tDiffuse,vUv+resolution*d,0.).rgb;
      }
      float luma(vec3 rgb) { return dot(rgb,vec3(.299,.587,.114)); }
      // Directional FXAA. Use a fixed footprint so mobile GPUs never need
      // implicit texture derivatives in a divergent loop.
      vec3 resolveEdges() {
        vec3 center = tap(vec2(0.));
        float m = luma(center);
        float nw = luma(tap(vec2(-1.,1.)));
        float ne = luma(tap(vec2(1.,1.)));
        float sw = luma(tap(vec2(-1.,-1.)));
        float se = luma(tap(vec2(1.,-1.)));
        float lo = min(m,min(min(nw,ne),min(sw,se)));
        float hi = max(m,max(max(nw,ne),max(sw,se)));
        if(hi-lo < max(.036,.115*hi)) return center;
        vec2 dir = vec2(nw+ne-sw-se,nw+sw-ne-se);
        float bias = max((nw+ne+sw+se)*.03125,.009);
        dir = clamp(dir/(min(abs(dir.x),abs(dir.y))+bias),vec2(-6.),vec2(6.));
        vec3 nearEdge = .5*(tap(dir/6.)+tap(-dir/6.));
        vec3 edge = .5*nearEdge+.25*(tap(dir*.5)+tap(-dir*.5));
        float level = luma(edge);
        return mix(center,level<lo||level>hi ? nearEdge : edge,.77);
      }
      void main() {
        vec3 c = resolveEdges();
        vec2 p = vUv * 2. - 1.;
        float vignette = smoothstep(.36,1.96,dot(p,p));
        c *= 1. - vignette * mix(.29,.11,vUv.y);
        c += vec3(.009,.013,.026) * exp(-c*7.);
        float d = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
        gl_FragColor = vec4(c + (d-.5)/255.,1.);
      }`,
  })
  composer.addPass(finish)
  return {
    compile() {
      const previous = renderer.getRenderTarget()
      try {
        // Match the linear render target, including currently hidden spells.
        renderer.setRenderTarget(composer.readBuffer)
        if (renderer.extensions.has("KHR_parallel_shader_compile"))
          return renderer.compileAsync(scene, camera)
        renderer.compile(scene, camera)
        return Promise.resolve(scene)
      } finally {
        renderer.setRenderTarget(previous)
      }
    },
    resize(width: number, height: number) {
      // Dimensions here and for the mirror are physical pixels.
      composer.setSize(width, height)
      finish.uniforms.resolution.value.set(1 / width, 1 / height)
      bloom.setSize(Math.ceil(width * 0.7), Math.ceil(height * 0.7))
    },
    render(dt: number) {
      composer.render(dt)
    },
    dispose() {
      for (const pass of composer.passes) pass.dispose()
      // r187's UnrealBloomPass.dispose omits this material.
      bloom.materialHighPassFilter.dispose()
      composer.dispose()
    },
  }
}
