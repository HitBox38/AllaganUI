import * as T from "three"
import { fbm, mesh, turbulence, type Dusk } from "./common"
import { plasma } from "./spell-batches"

const sealVertex = `
  varying vec2 v;
  uniform sampler2D elevation;
  uniform vec4 terrainUV;
  uniform bool grounded;
  void main(){
    v=position.xy;
    vec4 world = modelMatrix*vec4(position,1.);
    if(grounded) {
      vec2 uv = world.xz*terrainUV.xy+terrainUV.zw;
      world.y += texture2D(elevation,uv).r;
    }
    gl_Position=projectionMatrix*viewMatrix*world;
  }`
const sealFragment = `
  ${turbulence}
  uniform float phase, power, style;
  uniform vec3 tint;
  varying vec2 v;
  const float tau=6.28318530718;
  float stroke(float d,float width) {
    float aa=max(fwidth(d)*.67,.0004);
    return (1.-smoothstep(width-aa,width+aa,abs(d)))*min(1.,width*1.7/aa);
  }
  float line(vec2 p,vec2 a,vec2 b){
    vec2 ab=b-a;
    return length(p-a-ab*clamp(dot(p-a,ab)/dot(ab,ab),0.,1.));
  }
  float polygon(float r,float a,float n){
    float stepAngle=tau/n;
    return r*cos(mod(a+stepAngle*.5,stepAngle)-stepAngle*.5);
  }
  void main(){
    float r=length(v);
    float a=atan(v.y,v.x+1.e-6);
    float edge=0., haze=0., white=0.;
    if(style<.5 || style>3.5){
      float dial=a+phase;
      float sweep=a-phase*.67;
      float marks=fract(dial*72./tau+.5)-.5;
      float lengthStep=step(.82,cos(dial*12.))*.044+.022;
      float ticks=stroke(marks,.074)*smoothstep(.908-lengthStep,.909-lengthStep,r)*(1.-smoothstep(.913,.922,r));
      float rings=stroke(r-.946,.004)+stroke(r-.921,.006)+stroke(r-.823,.003)
        +stroke(r-.671,.005)+.56*stroke(r-.644,.003);
      float orbit=abs(mod(sweep+tau/24.,tau/12.)-tau/24.);
      vec2 local=vec2(cos(orbit),sin(orbit))*r;
      float gem=abs(local.x-.673)+local.y*.83;
      float jewels=stroke(gem-.054,.005)+1.-smoothstep(.009,.022,gem);
      // Repeating angular script, two polar dials counter-rotating inside the rim.
      float cell=fract(dial*36./tau+.5)-.5;
      float sector=floor(dial*36./tau+.5);
      vec2 q=vec2(cell*.124,r-.748);
      q.x*=cos(sector*3.14159);
      float glyph=line(q,vec2(-.026,-.04),vec2(.016,.044));
      glyph=min(glyph,line(q,vec2(-.032,.021),vec2(.031,-.02)));
      vec2 endPoint=vec2(.034,.03*cos(sector*2.094));
      glyph=min(glyph,line(q,vec2(.016,.045),endPoint));
      glyph=min(glyph,line(q,vec2(-.026,-.04),vec2(.01,-.023)));
      float script=stroke(glyph,.004)*(1.-smoothstep(.046,.06,abs(q.y)));
      float filigree=stroke(polygon(r,sweep,3.)-.316,.003)
        +stroke(polygon(r,sweep+tau/6.,3.)-.316,.003);
      filigree+=.62*stroke(polygon(r,dial,6.)-.509,.003)+.69*stroke(r-.352,.004);
      filigree+=stroke(length(local-vec2(.531,0.))-.068,.004);
      edge=rings+ticks+script*.91+jewels+filigree*(style>3.5?.16:.85);
      white=jewels*.89+ticks*.47+stroke(r-.921,.002);
      haze=exp(-abs(r-.845)*16.)*.12+exp(-abs(r-.655)*22.)*.16;
    }else{
      float wave=mist(v*5.+phase*.38);
      float distortion=style>2.5?.043*sin(5.*a+phase)+.017*sin(11.*a-phase):
        (style>1.5?.16:.026)*(wave-.5);
      float band=r-.879+distortion;
      edge=stroke(band,.006)+.45*stroke(band+.034+.012*wave,.0028);
      white=stroke(band,.0035)*.79;
      haze=exp(-abs(band)*23.)*(.17+wave*.36);
      float teeth=pow(max(.0,cos(a*46.)*.5+.5),10.);
      if(style>1.5&&style<2.5)edge+=teeth*exp(-abs(band)*5.)*.83;
      if(style>2.5)edge*=.58+.58*pow(abs(sin(a*2.+phase)),2.);
    }
    vec3 light=tint*(edge*1.34+haze)+vec3(1.,.84,.63)*white*.63;
    gl_FragColor=vec4(light*power*(1.-smoothstep(.963,1.,r)),0.);
  }`

const orbVertex = `
  ${turbulence}
  uniform float phase,style;
  varying vec3 stone, eye;
  void main(){
    stone=position;
    vec3 p=position;
    float f=field(position.xy*4.2+position.z*1.4+phase*.46);
    if(style<1.5)p*=1.+(f-.5)*(style<.5?.19:.083);
    vec4 mv=modelViewMatrix*vec4(p,1.);
    eye=mv.xyz;
    gl_Position=projectionMatrix*mv;
  }`
const orbFragment = `
  ${turbulence}
  uniform float phase, power, style;
  uniform vec3 tint;
  varying vec3 stone,eye;
  void main(){
    vec3 p=normalize(stone);
    vec3 g=cross(dFdx(eye),dFdy(eye));
    vec3 normal=dot(g,g)>1e-12?normalize(g):vec3(0.,0.,1.);
    float facing=clamp(dot(normal,-normalize(eye)),0.,1.);
    float rim=1.-facing;
    float t=phase;
    vec2 q=vec2(p.x+p.z*.43,p.y-p.z*.28);
    float flow=mist(q*3.1-vec2(t*.57,t*.83));
    float n=mist(q*7.6+vec2(flow*3.,flow*2.6-t*1.13));
    float threads=pow(1.-abs(n-.54),12.);
    vec3 light;
    float occlusion=0.;
    if(style<.5){
      // Translucent turbulent flame envelope around a small incandescent core.
      float heat=clamp(.64*facing+.66*flow+.46*n-.51,0.,1.);
      light=mix(vec3(.71,.039,.002),vec3(3.4,.54,.018),heat);
      light+=vec3(3.6,2.37,.64)*pow(heat,2.4)+tint*threads*1.45;
      light*=smoothstep(.03,.41,facing)*(.29+.64*flow);
      occlusion=smoothstep(.0,.21,facing);
    }else if(style<1.5){
      // Only a torn, feathered annulus contributes. The centre of the shell
      // transmits the target and all previously drawn blast detail.
      float band=smoothstep(.0,.16,facing)*(1.-smoothstep(.19,.79,facing));
      float cellular=smoothstep(.26,.75,n);
      float front=(.24+1.45*threads)*cellular*band;
      light=(tint*(.47+flow)+vec3(.98,.55,.13)*threads*.61)*front;
    }else{
      float mineral=mist(p.yz*4.4+flow*2.);
      float fissure=abs(mist(p.xy*3.6+p.z*2.7+mineral*.72)-.515);
      float fault=exp(-fissure*81.);
      float lava=exp(-fissure*33.)*smoothstep(.22,.73,flow);
      vec3 basalt=mix(vec3(.018,.006,.012),vec3(.192,.038,.014),mineral*mineral);
      light=basalt*(.34+1.52*max(.0,dot(normal,normalize(vec3(-.6,.7,.44)))));
      light+=vec3(3.4,.55,.017)*lava+vec3(4.1,1.93,.25)*fault*fault;
      light+=vec3(2.81,.32,.017)*pow(rim,2.34)*(.49+n);
      occlusion=min(1.,power);
    }
    gl_FragColor=vec4(light*power,occlusion);
  }`

function asteroid() {
  const g = new T.IcosahedronGeometry(1, 9)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const r = 0.8 + 0.38 * fbm(4 * x + z * 1.78, 4 * y - z * 1.41)
    pos.setXYZ(i, r * x, r * y * 1.07, r * z)
  }
  g.computeVertexNormals()
  return g
}

function surfaces(
  root: T.Group,
  dusk: Dusk,
  shape: T.BufferGeometry,
  flat: boolean
) {
  const create = () => {
    const m = new T.ShaderMaterial({
      ...plasma,
      side: flat ? T.DoubleSide : T.FrontSide,
      forceSinglePass: true,
      uniforms: {
        grain: dusk.grain,
        phase: { value: 0 },
        style: { value: 0 },
        power: { value: 0 },
        tint: { value: new T.Color() },
        elevation: dusk.elevation,
        terrainUV: dusk.terrainUV,
        grounded: { value: false },
      },
      vertexShader: flat ? sealVertex : orbVertex,
      fragmentShader: flat ? sealFragment : orbFragment,
    })
    const object = mesh(root, shape, m)
    object.visible = false
    object.renderOrder = flat ? 19 : 21
    return object
  }
  const slots = [create()]
  let used = 0
  return {
    reset() {
      while (used > 0) slots[--used].visible = false
    },
    draw(
      x: number,
      y: number,
      z: number,
      r: number,
      color: number,
      power: number,
      style: number,
      phase: number,
      rx = 0,
      ry = 0,
      rz = 0
    ) {
      if (!(power > 0.002 && r > 0.0001)) return
      const item = slots[used] ?? (slots[used] = create())
      used++
      item.visible = true
      item.renderOrder = flat ? 19 : style === 1 ? 21 : 31
      item.position.set(x, y, z)
      item.scale.setScalar(r)
      item.rotation.set(rx, ry, rz)
      const u = item.material.uniforms
      u.grounded.value = flat && y < 0.2 && Math.abs(rx + Math.PI / 2) < 0.05
      u.phase.value = phase
      u.style.value = style
      u.power.value = power
      u.tint.value.setHex(color)
      return item
    },
  }
}

export function spellSurfaces(root: T.Group, dusk: Dusk) {
  const planes = surfaces(root, dusk, new T.PlaneGeometry(2, 2, 36, 36), true)
  const spheres = surfaces(root, dusk, new T.SphereGeometry(1, 60, 40), false)
  const meteor = surfaces(root, dusk, asteroid(), false)
  return {
    seal: planes.draw,
    orb: spheres.draw,
    asteroid: meteor.draw,
    reset() {
      planes.reset()
      spheres.reset()
      meteor.reset()
    },
  }
}
