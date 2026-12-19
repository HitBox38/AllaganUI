import * as T from "three"
import { mesh, turbulence, type Dusk } from "./common"

// Alpha zero emits light. Nonzero alpha also attenuates the background,
// allowing a void core or a dark rock to occupy the same batch as bright edges.
export const plasma = {
  transparent: true,
  depthWrite: false,
  blending: T.CustomBlending,
  blendSrc: T.OneFactor,
  blendDst: T.OneMinusSrcAlphaFactor,
} as const

const attributes = `
  attribute vec4 origin, destination, ink;
  varying vec4 energy;
`

// Fixed-size pages grow only if a new peak overlaps a previous cast. A page
// is reused from its first live instance every frame, including for DoT ticks.
function pool(
  root: T.Group,
  template: T.BufferGeometry,
  material: T.ShaderMaterial,
  capacity: number,
  order: number
) {
  const tint = new T.Color()
  const stride = material.userData.ribbon ? 20 : 12
  function page() {
    const data = new T.InstancedInterleavedBuffer(
      new Float32Array(capacity * stride),
      stride
    )
    data.setUsage(T.DynamicDrawUsage)
    const g = new T.InstancedBufferGeometry()
    g.setIndex(template.index)
    for (const [name, attribute] of Object.entries(template.attributes))
      g.setAttribute(name, attribute)
    for (const [i, key] of ["origin", "destination", "ink"].entries())
      g.setAttribute(key, new T.InterleavedBufferAttribute(data, 4, i * 4))
    if (stride === 20) {
      g.setAttribute("prior", new T.InterleavedBufferAttribute(data, 4, 12))
      g.setAttribute("after", new T.InterleavedBufferAttribute(data, 4, 16))
    }
    const group = mesh(root, g, material)
    group.frustumCulled = false
    group.visible = false
    group.renderOrder = order
    return { group, data }
  }
  const pages = [page()]
  template.dispose()
  let used = 0
  return {
    write(
      x: number,
      y: number,
      z: number,
      width: number,
      a: number,
      b: number,
      c: number,
      d: number,
      color: number,
      intensity: number,
      prior?: T.Vector3,
      after?: T.Vector3,
      style = 0,
      endPower = 0
    ) {
      if (!(intensity > 0.002 && width > 0.0001)) return
      const index = Math.floor(used / capacity)
      const { data } = pages[index] ?? (pages[index] = page())
      const dst = data.array
      const k = stride * (used++ % capacity)
      tint.setHex(color)
      dst[k] = x
      dst[k + 1] = y
      dst[k + 2] = z
      dst[k + 3] = width
      dst[k + 4] = a
      dst[k + 5] = b
      dst[k + 6] = c
      dst[k + 7] = d
      dst[k + 8] = tint.r
      dst[k + 9] = tint.g
      dst[k + 10] = tint.b
      dst[k + 11] = intensity
      if (prior && after) {
        dst[k + 12] = prior.x
        dst[k + 13] = prior.y
        dst[k + 14] = prior.z
        dst[k + 15] = style
        dst[k + 16] = after.x
        dst[k + 17] = after.y
        dst[k + 18] = after.z
        dst[k + 19] = endPower
      }
    },
    commit() {
      for (const { group, data } of pages) {
        const count = Math.min(capacity, used)
        group.visible = count > 0
        group.geometry.instanceCount = count
        if (count) {
          data.clearUpdateRanges()
          data.addUpdateRange(0, count * stride)
          data.needsUpdate = true
        }
        used -= count
      }
    },
  }
}

export function spellBatches(root: T.Group, dusk: Dusk) {
  const sprites = pool(
    root,
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      ...plasma,
      uniforms: { grain: dusk.grain, time: dusk.time },
      vertexShader: `
      ${attributes}
      varying vec2 v;
      varying float kind;
      void main(){
        v=position.xy;
        kind=destination.z;
        energy=ink;
        float a=destination.y;
        mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
        vec4 p=modelViewMatrix*vec4(origin.xyz,1.);
        p.xy+=spin*(v*vec2(origin.w,destination.x))*length(modelMatrix[0].xyz);
        gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `
      ${turbulence}
      uniform float time;
      varying vec2 v;
      varying float kind;
      varying vec4 energy;
      void main(){
        float d=dot(v,v);
        if(d>1.)discard;
        float falloff=1.-smoothstep(.48,1.,d);
        vec3 c=energy.rgb;
        if(kind<.5){
          // Wide bloom seed with a much narrower hot point.
          c*=.68*exp(-d*7.)+.32*exp(-d*42.);
        }else if(kind<1.5){
          c=c*(.68*exp(-d*4.7)+1.94*exp(-d*16.)) + vec3(.65,.51,.39)*exp(-d*31.);
        }else if(kind<2.5){
          float n=mist(v*2.13+vec2(time*.55,-time*.84));
          c*=smoothstep(.22,.81,n)*exp(-d*2.2);
        }else{
          vec2 q=abs(v);
          float ray=exp(-min(q.x,q.y)*35.)*exp(-max(q.x,q.y)*2.);
          c=c*(.46*exp(-d*7.)+1.39*ray)+vec3(.94)*exp(-d*130.);
        }
        gl_FragColor=vec4(c*energy.w*falloff,0.);
      }`,
    }),
    1024,
    29
  )

  const lines = pool(
    root,
    new T.PlaneGeometry(1, 2),
    new T.ShaderMaterial({
      ...plasma,
      side: T.DoubleSide,
      forceSinglePass: true,
      userData: { ribbon: true },
      uniforms: { time: dusk.time, grain: dusk.grain },
      vertexShader: `
      ${attributes}
      attribute vec4 prior, after;
      varying vec2 v;
      varying float mode;
      varying vec3 path;
      vec2 screenPoint(vec4 p){ return p.xy/max(.05,-p.z); }
      void main(){
        vec4 a=modelViewMatrix*vec4(origin.xyz,1.);
        vec4 b=modelViewMatrix*vec4(destination.xyz,1.);
        // Adjacent segments share an identical screen-space tangent and
        // endpoint width. No additive overlaps or gaps at sharp bends.
        vec4 prev=modelViewMatrix*vec4(prior.xyz,1.);
        vec4 next=modelViewMatrix*vec4(after.xyz,1.);
        float u=uv.x;
        vec2 axis=mix(screenPoint(b)-screenPoint(prev),screenPoint(next)-screenPoint(a),u);
        axis/=max(.000001,length(axis));
        vec4 p=mix(a,b,u);
        float width=mix(origin.w,destination.w,u)*length(modelMatrix[0].xyz);
        p.xy+=position.y*vec2(-axis.y,axis.x)*width;
        path=mix(origin.xyz,destination.xyz,u);
        v=vec2(u,position.y);
        mode=prior.w;
        energy=vec4(ink.rgb,mix(ink.w,after.w,u));
        gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `
      ${turbulence}
      uniform float time;
      varying vec2 v;
      varying vec3 path;
      varying float mode;
      varying vec4 energy;
      void main(){
        float d=abs(v.y);
        float air=exp(-d*d*4.9);
        float hot=1.-smoothstep(.005,.21,d);
        vec3 color=energy.rgb*(air+hot*1.57);
        float absorb=0.;
        if(mode>.5&&mode<1.5){
          color+=vec3(1.,.93,1.35)*hot*1.75;
        }else if(mode>2.5){
          float n=mist(path.xy*4.5+vec2(1.7*path.z,-time*2.31));
          float eddy=1.-smoothstep(.0,.21,abs(v.y+.53*(n-.5)));
          color=energy.rgb*air*(.32+2.3*eddy)*smoothstep(.14,.71,n);
        }else if(mode>1.5){
          float edge=exp(-pow(abs(d-.32)*9.,2.));
          color=energy.rgb*(edge*1.63+air*.14);
          absorb=(1.-smoothstep(.15,.32,d))*min(1.,energy.w);
        }
        gl_FragColor=vec4(color*energy.w,absorb);
      }`,
    }),
    1024,
    25
  )
  const shardShape = new T.LatheGeometry(
    [
      new T.Vector2(0.001, -1),
      new T.Vector2(0.89, 0.18),
      new T.Vector2(1, 0.46),
      new T.Vector2(0.002, 1),
    ],
    6
  )
  const shards = pool(
    root,
    shardShape,
    new T.ShaderMaterial({
      ...plasma,
      uniforms: { grain: dusk.grain },
      vertexShader: `
      ${attributes}
      varying vec3 eye, facet;
      varying float kind;
      void main(){
        energy=ink;
        kind=destination.w;
        vec3 axis=normalize(destination.xyz-origin.xyz);
        vec3 u=normalize(cross(axis,abs(axis.z)<.98?vec3(0.,0.,1.):vec3(1.,0.,0.)));
        vec3 w=cross(u,axis);
        vec3 p=mix(origin.xyz,destination.xyz,.5+.5*position.y);
        p+=origin.w*(position.x*u+position.z*w*.78);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        eye=mv.xyz;
        facet=position;
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader: `
      ${turbulence}
      varying vec4 energy;
      varying vec3 eye, facet;
      varying float kind;
      void main(){
        vec3 g=cross(dFdx(eye),dFdy(eye));
        vec3 n=dot(g,g)>1e-12?normalize(g):vec3(0.,0.,1.);
        vec3 r=reflect(normalize(eye),n);
        float rim=pow(max(0.,1.-abs(dot(n,normalize(eye)))),2.);
        float edge=pow(abs(facet.y),6.);
        float intensity=energy.w;
        float a=min(1.,intensity);
        vec3 c;
        if(kind<.5){
          vec3 through=refract(normalize(eye),n,.756);
          vec2 p=vec2(facet.x-facet.z+.49*through.x,facet.y);
          float bands=mist(p*vec2(2.1,8.7)+through.y*2.);
          float crystal=mist(p*vec2(4.3,18.2)+bands);
          float fissure=exp(-abs(crystal-.52)*41.);
          float depth=clamp(.31+.44*r.x-.28*through.y+.45*(bands-.5),0.,1.);
          float face=abs(fract(atan(facet.x,facet.z)*.95493)-.5)*2.;
          float glint=smoothstep(.77,.999,face);
          vec3 glass=mix(vec3(.008,.027,.109),energy.rgb,depth);
          c=glass*(.37+.53*abs(n.x))+energy.rgb*(rim*.37+.019);
          c+=vec3(.42,.89,1.34)*(glint*.93+fissure*.49+edge*1.8);
          c+=vec3(.69,.93,1.)*pow(abs(r.y),7.)*(.19+.66*bands);
          a*=.63+.23*bands;
        }else{
          c=vec3(.062,.024,.018)*(.5+.49*n.y);
          c+=energy.rgb*(rim*.77+edge*.94+.24*max(0.,r.y));
        }
        gl_FragColor=vec4(c*intensity,a);
      }`,
    }),
    128,
    24
  )

  const a = new T.Vector3(),
    b = new T.Vector3(),
    prev = new T.Vector3(),
    next = new T.Vector3()
  function trail(
    count: number,
    width: number,
    color: number,
    power: number,
    point: (u: number, out: T.Vector3) => void,
    mode = 0,
    taper = 0.8
  ) {
    if (power <= 0.002 || width <= 0.0001) return
    point(0, a)
    prev.copy(a)
    point(1 / count, b)
    for (let i = 1; i <= count; i++) {
      point(Math.min(1, (i + 1) / count), next)
      const u = i / count,
        v = (i - 1) / count
      // The void lance converges to a point at the leading end.
      const k = (1 - taper * u) * (mode === 2 ? Math.min(1, 0.01 + u * 8) : 1)
      const h = (1 - taper * v) * (mode === 2 ? Math.min(1, 0.01 + v * 8) : 1)
      const start = mode === 3 ? 0.04 + 0.96 * Math.sin(Math.PI * v) ** 0.55 : h
      const end = mode === 3 ? 0.04 + 0.96 * Math.sin(Math.PI * u) ** 0.55 : k
      lines.write(
        a.x,
        a.y,
        a.z,
        width * h,
        b.x,
        b.y,
        b.z,
        width * k,
        color,
        power * start,
        prev,
        next,
        mode,
        power * end
      )
      prev.copy(a)
      a.copy(b)
      b.copy(next)
    }
  }
  function sprite(
    x: number,
    y: number,
    z: number,
    r: number,
    color: number,
    power: number,
    kind = 0,
    stretch = 1,
    angle = 0
  ) {
    sprites.write(x, y, z, r, r * stretch, angle, kind, 0, color, power)
  }
  function shard(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    r: number,
    color: number,
    power: number,
    rock = false
  ) {
    if (dx * dx + dy * dy + dz * dz < 0.000001) return
    shards.write(x, y, z, r, x + dx, y + dy, z + dz, rock ? 1 : 0, color, power)
  }
  return {
    sprite,
    trail,
    shard,
    commit() {
      sprites.commit()
      shards.commit()
      lines.commit()
    },
  }
}
