'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const STAR_COUNT    = 12000
const MW_STAR_COUNT = 9000
const DOME_RADIUS   = 950

/* ──────────────────────────────────────────────────────────────────
   Milky Way dome — photorealistic procedural galaxy
────────────────────────────────────────────────────────────────── */
const DOME_VERT = /* glsl */`
varying vec3 vDir;
void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
`

const DOME_FRAG = /* glsl */`
precision highp float;
varying vec3 vDir;

float hash(vec2 p){ p=fract(p*vec2(234.34,435.345)); p+=dot(p,p+34.23); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p,int oct){
  float v=0.,a=.5; mat2 rot=mat2(.8,-.6,.6,.8);
  for(int i=0;i<8;i++){ if(i>=oct)break; v+=a*noise(p); p=rot*p*2.05+3.1; a*=.52; }
  return v;
}
float fbm3(vec3 p){ return fbm(vec2(p.x+p.z*0.4, p.y+p.z*0.3),5); }

void main(){
  vec3 dir=normalize(vDir);

  // Galaxy plane
  vec3 planeN=normalize(vec3(0.30,1.0,0.14));
  float d=dot(dir,planeN);
  float band=exp(-d*d*12.0);

  float lon=atan(dir.z,dir.x);
  vec2 p=vec2(lon*2.55,d*8.0);

  float cloud1=fbm(p*1.2+vec2(2.0,0.0),6);
  float cloud2=fbm(p*2.8+vec2(11.0,4.0),5);
  float cloud3=fbm(p*5.5+vec2(7.0,2.3),4);
  float cloud4=fbm(p*0.8+vec2(5.0,8.0),5); // broad arm structure

  // Galactic core
  float coreDist=length(vec2(lon*0.5,d*3.0));
  float core =exp(-coreDist*coreDist*1.0)*1.2;
  float bulge=exp(-coreDist*coreDist*0.20)*0.7;

  // Dust lanes (darker regions)
  float dust1=fbm(p*3.5+vec2(1.5,3.0),5);
  float dust2=fbm(p*6.0+vec2(8.5,1.2),4);
  float dustLane=smoothstep(0.38,0.72,dust1)*smoothstep(0.45,0.80,dust2);

  // Spiral arms
  float arm1=exp(-pow(abs(d*5.0-cloud1*0.8),2.0)*2.0);
  float arm2=exp(-pow(abs(d*5.0+cloud2*0.6),2.0)*2.5);
  float arm3=exp(-pow(abs(d*4.5-cloud4*0.7+0.3),2.0)*1.8); // 3rd arm
  float arms=(arm1+arm2*0.85+arm3*0.65)*0.45;

  float mw=band*(0.32+cloud1*1.0+arms*0.75);
  mw+=core*2.2+bulge*1.1;
  mw*=mix(1.0,0.18,dustLane*band*1.3);

  // Extended halo glow above/below plane
  float halo=exp(-d*d*2.0)*0.12;
  mw+=halo;

  // Color palette
  vec3 coreCol  =vec3(1.0, 0.82,0.44);    // warm galactic center
  vec3 armCol   =vec3(0.58,0.68,1.00);    // blue-white O/B associations
  vec3 warmDisc =vec3(0.75,0.65,0.90);    // warm disc
  vec3 coolDisc =vec3(0.10,0.16,0.42);    // far outer disc
  vec3 nebRed   =vec3(0.72,0.18,0.38);    // HII region reddish
  vec3 nebBlue  =vec3(0.28,0.42,0.85);    // reflection nebula blue

  float t=clamp(cloud1,0.,1.);
  vec3 discCol=mix(coolDisc, mix(armCol,warmDisc,cloud2*0.55), t*0.90);

  // Nebula regions
  float nebMask=smoothstep(0.60,0.88,cloud3)*band*smoothstep(0.45,0.72,cloud1);
  float nebType=fract(cloud2*7.3+0.5);
  vec3 nebCol=mix(nebRed, nebBlue, nebType);
  discCol=mix(discCol, nebCol, nebMask*0.55);

  // Add a small Magellanic cloud hint
  vec3 lmcDir=normalize(vec3(0.42,-0.56,0.72));
  float lmcD=acos(clamp(dot(dir,lmcDir),-1.,1.));
  float lmc=smoothstep(0.30,0.0,lmcD)*0.35;
  discCol=mix(discCol, vec3(0.85,0.75,0.55), lmc);

  vec3 col=mix(discCol,coreCol,clamp(core*1.6+bulge,0.,1.))*mw;

  // Deep space ambient (very faint blue-purple)
  float sky=fbm3(dir*1.4);
  col+=vec3(0.012,0.015,0.040)*sky;
  col+=vec3(0.004,0.006,0.018)*(1.-band)*0.8; // far-field faint glow

  col*=0.95+cloud3*0.10;

  gl_FragColor=vec4(col,1.0);
}
`

function GalaxyDome() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: DOME_VERT, fragmentShader: DOME_FRAG,
    side: THREE.BackSide, depthWrite: false, depthTest: false, toneMapped: false,
  }), [])
  return (
    <mesh renderOrder={-10} material={mat} frustumCulled={false}>
      <sphereGeometry args={[DOME_RADIUS, 56, 56]} />
    </mesh>
  )
}

/* ──────────────────────────────────────────────────────────────────
   Star sprite texture
────────────────────────────────────────────────────────────────── */
let _starTex: THREE.Texture | null = null
function starTexture(): THREE.Texture {
  if (_starTex) return _starTex
  const size = 64, c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(size/2,size/2,0, size/2,size/2,size/2)
  g.addColorStop(0,    'rgba(255,255,255,1)')
  g.addColorStop(0.18, 'rgba(255,255,255,0.92)')
  g.addColorStop(0.45, 'rgba(255,255,255,0.22)')
  g.addColorStop(0.70, 'rgba(255,255,255,0.05)')
  g.addColorStop(1,    'rgba(255,255,255,0)')
  ctx.fillStyle = g; ctx.fillRect(0,0,size,size)
  _starTex = new THREE.CanvasTexture(c)
  _starTex.colorSpace = THREE.SRGBColorSpace
  return _starTex
}

/* ──────────────────────────────────────────────────────────────────
   Star field — stellar spectral distribution
────────────────────────────────────────────────────────────────── */
const SPECTRAL = [
  { color: new THREE.Color(0.55, 0.65, 1.00), weight: 0.03 }, // O-type (hot blue)
  { color: new THREE.Color(0.70, 0.80, 1.00), weight: 0.06 }, // B-type
  { color: new THREE.Color(0.88, 0.92, 1.00), weight: 0.14 }, // A-type (white)
  { color: new THREE.Color(0.98, 0.98, 1.00), weight: 0.20 }, // F-type (yellow-white)
  { color: new THREE.Color(1.00, 0.96, 0.82), weight: 0.30 }, // G-type (solar)
  { color: new THREE.Color(1.00, 0.78, 0.50), weight: 0.18 }, // K-type (orange)
  { color: new THREE.Color(1.00, 0.52, 0.25), weight: 0.09 }, // M-type (red dwarf)
]

function buildField(count: number, concentrateBand: boolean) {
  const pos = new Float32Array(count*3)
  const col = new Float32Array(count*3)
  const sz  = new Float32Array(count)

  let cum = 0
  const cdf = SPECTRAL.map(s => ({ t:(cum+=s.weight), color:s.color }))
  const total = cum
  const pick = () => {
    const r = Math.random()*total
    for(const c of cdf) if(r <= c.t) return c.color
    return cdf[cdf.length-1].color
  }
  const planeN = new THREE.Vector3(0.30,1.0,0.14).normalize()

  for(let i=0; i<count; i++){
    let dir = new THREE.Vector3()
    if(concentrateBand){
      const theta = Math.random()*Math.PI*2
      const off   = (Math.random()-0.5)*0.40
      const a = new THREE.Vector3(1,0,0).cross(planeN).normalize()
      const b = planeN.clone().cross(a).normalize()
      dir = a.clone().multiplyScalar(Math.cos(theta)).add(b.clone().multiplyScalar(Math.sin(theta)))
      dir.add(planeN.clone().multiplyScalar(off)).normalize()
    } else {
      const t = Math.random()*Math.PI*2
      const phi = Math.acos(2*Math.random()-1)
      dir.set(Math.sin(phi)*Math.cos(t), Math.sin(phi)*Math.sin(t), Math.cos(phi))
    }
    const radius = 600+Math.random()*240
    pos[i*3]=dir.x*radius; pos[i*3+1]=dir.y*radius; pos[i*3+2]=dir.z*radius

    const c  = pick()
    const br = concentrateBand ? 0.45+Math.random()*0.55 : 0.55+Math.random()*0.45
    col[i*3]=c.r*br; col[i*3+1]=c.g*br; col[i*3+2]=c.b*br

    const roll = Math.random()
    sz[i] = concentrateBand
      ? 0.4+Math.random()*1.2
      : roll > 0.992 ? 6.5+Math.random()*5.5   // very bright (named stars)
      : roll > 0.970 ? 3.2+Math.random()*2.8    // bright
      : roll > 0.900 ? 1.6+Math.random()*1.4    // medium
      : 0.7+Math.random()*1.0                    // dim
  }
  return { pos, col, sz }
}

function StarLayer({ count, band, sizeScale, opacity }:
  { count: number; band: boolean; sizeScale: number; opacity: number }) {
  const matRef = useRef<THREE.PointsMaterial>(null)
  const baseOpacity = useRef(opacity)

  const geometry = useMemo(() => {
    const { pos, col, sz } = buildField(count, band)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color',    new THREE.BufferAttribute(col, 3))
    g.setAttribute('size',     new THREE.BufferAttribute(sz,  1))
    return g
  }, [count, band])

  const material = useMemo(() => new THREE.PointsMaterial({
    map: starTexture(), vertexColors: true, size: sizeScale,
    sizeAttenuation: false, transparent: true, opacity,
    depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }), [sizeScale, opacity])

  // Subtle atmospheric scintillation (twinkle)
  useFrame(({ clock }) => {
    if(matRef.current){
      const t = clock.elapsedTime
      matRef.current.opacity = baseOpacity.current * (0.90 + Math.sin(t*1.3)*0.055 + Math.sin(t*2.7+1.1)*0.025)
    }
  })

  return (
    <points
      geometry={geometry} material={material}
      ref={r => { if(r) matRef.current = r.material as THREE.PointsMaterial }}
      frustumCulled={false}
    />
  )
}

/* ──────────────────────────────────────────────────────────────────
   A few bright named-star sprites (Sirius, Canopus, Rigel etc.)
────────────────────────────────────────────────────────────────── */
const NAMED_STARS = [
  { dir: [-0.30, -0.55,  0.78], color: '#aaccff', size: 5.5 }, // Sirius (A-type, blue-white)
  { dir: [-0.72, -0.55,  0.42], color: '#ffe4b5', size: 4.5 }, // Canopus (yellow)
  { dir: [ 0.55,  0.10, -0.83], color: '#99aaff', size: 4.8 }, // Rigel (B-type, blue)
  { dir: [ 0.72,  0.25,  0.65], color: '#ffaa66', size: 4.2 }, // Arcturus (K-type, orange)
  { dir: [-0.10,  0.65, -0.75], color: '#ffcc88', size: 3.8 }, // Vega (A-type)
  { dir: [ 0.20, -0.40,  0.89], color: '#ff8866', size: 3.5 }, // Betelgeuse (M-type, red)
  { dir: [ 0.88,  0.40, -0.26], color: '#ffe8c8', size: 3.4 }, // Procyon (F-type)
  { dir: [-0.45,  0.80,  0.40], color: '#aaddff', size: 3.2 }, // Achernar (B-type)
]

function NamedStars() {
  return (
    <>
      {NAMED_STARS.map((s, i) => {
        const v = new THREE.Vector3(...s.dir as [number, number, number]).normalize().multiplyScalar(700)
        return (
          <sprite key={i} position={v} renderOrder={1}>
            <spriteMaterial
              map={starTexture()}
              color={s.color}
              blending={THREE.AdditiveBlending}
              transparent opacity={0.95}
              depthWrite={false} toneMapped={false}
              sizeAttenuation={false}
            />
          </sprite>
        )
      })}
    </>
  )
}

export function StarBackground() {
  return (
    <group>
      <GalaxyDome />
      {/* Base star field — dim, uniform */}
      <StarLayer count={STAR_COUNT}    band={false} sizeScale={1.8} opacity={0.96} />
      {/* Milky Way band stars — denser */}
      <StarLayer count={MW_STAR_COUNT} band={true}  sizeScale={1.4} opacity={0.68} />
      {/* Bright foreground stars */}
      <StarLayer count={280}           band={false} sizeScale={5.0} opacity={0.92} />
      {/* Named bright stars */}
      <NamedStars />
    </group>
  )
}
