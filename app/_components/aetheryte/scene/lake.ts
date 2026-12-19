import * as T from "three"
import { mesh, shoreZ, turbulence, waterY, type Dusk } from "./common"

export function lake(
  scene: T.Scene,
  near: T.Group,
  camera: T.PerspectiveCamera,
  dusk: Dusk
) {
  const mirror = camera.clone()
  const reflection = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType })
  reflection.texture.name = "Aetheryte lake reflection"
  reflection.scissorTest = true
  const projector = new T.Matrix4()
  const material = new T.ShaderMaterial({
    uniforms: {
      ...dusk,
      image: { value: reflection.texture },
      projector: { value: projector },
      bank: { value: shoreZ },
    },
    vertexShader: `
      varying vec3 world;
      varying vec4 reflected;
      uniform mat4 projector;
      void main() {
        vec4 p = modelMatrix * vec4(position,1.);
        world = p.xyz;
        reflected = projector * p;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `
      ${turbulence}
      uniform sampler2D image;
      uniform float time, aspect, bank;
      uniform vec2 moon;
      uniform vec3 crystal, radiance, flashPosition;
      varying vec3 world;
      varying vec4 reflected;
      void main() {
        vec2 p = world.xz;
        vec3 v = normalize(cameraPosition-world);
        float depth = cameraPosition.z-world.z;
        float offshore = smoothstep(.0,1.9,bank-p.y+.5*field(p*1.9));
        float t = time*.43;
        vec2 wind = vec2(.86,-1.14)*t;
        vec2 domain = p*vec2(.67,3.32);
        float swell = field(domain*.65+wind*.37);
        float wave = field(domain+vec2(swell, t));
        float wavelet = field(domain*2.08+wave*1.36-wind);
        float ripple = field(domain*4.35+wind*1.2+swell*.75);
        vec2 slope = vec2(wave*.55+wavelet*.45, wavelet*.51+ripple*.34+swell*.15)-.5;
        vec3 n = normalize(vec3(slope.x*.11,1.,slope.y*.24));
        float fresnel = .025+.975*pow(1.-clamp(dot(v,n),0.,1.),5.);
        vec2 uv = reflected.xy/reflected.w*.5+.5;
        uv += slope * vec2(.027/aspect,.081)*(.47+.53*offshore);
        vec3 light = texture2D(image,uv).rgb;
        // Grazing microfacets stretch bright reflections vertically.
        vec2 smear = vec2(.0011*wavelet/aspect,.0045+.014*abs(slope.y));
        light = .66*light+.17*(texture2D(image,uv+smear).rgb+texture2D(image,uv-smear).rgb);
        vec3 floorColor = mix(vec3(.046,.040,.045),vec3(.022,.041,.059),offshore);
        vec3 c = mix(floorColor,light*vec3(.78,.85,.94),.33+.56*fresnel);
        float horizon = smoothstep(32.,57.,depth);
        c += mix(vec3(.043,.020,.023),vec3(.024,.018,.03),horizon);
        float sx = (p.x-cameraPosition.x)/depth;
        float mx = sx-moon.x+slope.x*.075;
        float cx = sx-crystal.x/(cameraPosition.z-crystal.z)+slope.x*.055;
        float glint = pow(max(0.,1.-abs(slope.y+.02)*5.5),6.);
        float silver = exp(-abs(mx)*26.)*(.047+glint*.48+wavelet*.035);
        float blue = exp(-abs(cx)*36.)*(.024+glint*.64);
        c += vec3(1.,.66,.43)*silver + vec3(.22,.78,1.32)*blue;
        // Light scattered through mist above the near bank also reaches the
        // lake when the actual projectile is in front of the water's edge.
        float fx = flashPosition.x / max(1.,cameraPosition.z-flashPosition.z);
        c += radiance * exp(-abs(sx-fx+slope.x*.06)*6.1) * (.0023+.0114*glint) * (1.-.72*horizon);
        float coast = exp(-abs(bank-p.y+.27*wave)*4.);
        c += coast * vec3(.047,.055,.063)*wavelet;
        gl_FragColor = vec4(c,1.);
      }
    `,
  })
  const water = mesh(
    scene,
    new T.PlaneGeometry(200, 68),
    material,
    0,
    waterY,
    -38
  )
  water.rotation.x = -Math.PI / 2
  return {
    resize(width: number, height: number) {
      reflection.setSize(
        Math.max(1, Math.ceil(width * 0.58)),
        Math.max(1, Math.ceil(height * 0.58))
      )
      mirror.copy(camera)
      mirror.layers.set(0)
      mirror.position.y = 2 * waterY - camera.position.y
      mirror.rotation.x = -camera.rotation.x
      mirror.updateMatrixWorld()
      projector.multiplyMatrices(
        mirror.projectionMatrix,
        mirror.matrixWorldInverse
      )
      // Skip the part below the reflected horizon. Keep the entire sky
      // and leave enough margin for ripple distortion and the blur taps.
      const y0 = Math.floor(0.43 * reflection.height)
      reflection.scissor.set(0, y0, reflection.width, reflection.height - y0)
      // Move the near clip plane onto the water surface in mirror view space.
      // Projective UVs only depend on rows X, Y, W, which stay unchanged.
      const plane = new T.Plane(new T.Vector3(0, 1, 0), -waterY + 0.002)
      plane.applyMatrix4(mirror.matrixWorldInverse)
      const clip = new T.Vector4(...plane.normal.toArray(), plane.constant)
      const far = new T.Vector4(
        Math.sign(clip.x),
        Math.sign(clip.y),
        1,
        1
      ).applyMatrix4(mirror.projectionMatrixInverse)
      clip.multiplyScalar(2 / clip.dot(far))
      const p = mirror.projectionMatrix.elements
      p[2] = clip.x
      p[6] = clip.y
      p[10] = clip.z + 1
      p[14] = clip.w
      mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    },
    reflect(renderer: T.WebGLRenderer) {
      const target = renderer.getRenderTarget()
      const shadow = renderer.shadowMap.needsUpdate
      near.visible = water.visible = false
      renderer.shadowMap.needsUpdate = false
      try {
        renderer.setRenderTarget(reflection)
        renderer.render(scene, mirror)
      } finally {
        renderer.setRenderTarget(target)
        renderer.shadowMap.needsUpdate = shadow
        near.visible = water.visible = true
      }
    },
    dispose: () => reflection.dispose(),
  }
}
