'use client'

import { Suspense, useRef, useMemo, Component, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import type { Body } from '@/simulation/physics'
import { AU_TO_DISPLAY, planetVisualRadius } from '@/simulation/constants'
import { useSimulation } from '@/simulation/store'
import { GlowSprite } from './GlowSprite'

/* ──────────────────────────────────────────────────────────────────
   Texture URLs (NASA public domain via Three.js examples)
────────────────────────────────────────────────────────────────── */
const P = 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets'
const EARTH_URLS = [`${P}/earth_atmos_2048.jpg`, `${P}/earth_normal_2048.jpg`, `${P}/earth_specular_2048.jpg`, `${P}/earth_clouds_1024.png`] as const
const MOON_URLS  = [`${P}/moon_1024.jpg`] as const

/* ──────────────────────────────────────────────────────────────────
   Saturn ring GLSL (Cassini-division procedural detail)
────────────────────────────────────────────────────────────────── */
const RING_VERT = /* glsl */`varying float vRadius;
void main(){ vRadius=length(position.xy); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`

const RING_FRAG = /* glsl */`
precision highp float;
varying float vRadius;
uniform float uInnerR;
uniform float uOuterR;
uniform vec3  uRingColor;
uniform vec3  uLightDir;
float hash(float n){return fract(sin(n)*43758.5453);}
void main(){
  float t=(vRadius-uInnerR)/(uOuterR-uInnerR);
  if(t<0.||t>1.) discard;
  float stripe=sin(t*420.+hash(floor(t*200.))*1.8)*0.5+0.5;
  float fine  =sin(t*1800.)*0.5+0.5;
  float cassini=smoothstep(0.440,0.448,t)*(1.-smoothstep(0.477,0.485,t));
  float bRing =1.-smoothstep(0.0,0.448,t);
  float aRing =smoothstep(0.485,0.55,t)*(1.-smoothstep(0.88,1.0,t));
  float cRing =smoothstep(0.0,0.15,t)*(1.-smoothstep(0.15,0.30,t))*0.5;
  float opacity=mix(cRing*0.28,mix(bRing*0.85+stripe*0.12,aRing*0.60+fine*0.08,smoothstep(0.448,0.485,t)),smoothstep(0.30,0.40,t));
  opacity*=1.-cassini*0.97;
  opacity=clamp(opacity,0.,0.92);
  vec3 col=mix(uRingColor*0.85,uRingColor*1.08,bRing*stripe);
  col=mix(col,uRingColor*0.65,aRing*(1.-fine*0.3));
  // Subtle self-shadowing from sun angle
  float lit=max(abs(uLightDir.y)*0.5+0.5, 0.35);
  gl_FragColor=vec4(col*lit,opacity);
}
`

/* ──────────────────────────────────────────────────────────────────
   Shared planet vertex shader — passes world normal for lighting
────────────────────────────────────────────────────────────────── */
const PLANET_VERT = /* glsl */`
varying vec3 vWorldNormal;
varying vec3 vNormal;
varying vec2 vUv;
void main() {
  vUv = uv;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vNormal      = normalize(normalMatrix * normal);
  gl_Position  = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

/* ──────────────────────────────────────────────────────────────────
   Shared noise library (inlined into each frag as needed)
────────────────────────────────────────────────────────────────── */
const NOISE_LIB = /* glsl */`
precision highp float;
float _h(float n){return fract(sin(n)*753.5453123);}
float _n3(vec3 p){
  vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  float n=i.x+i.y*57.+i.z*113.;
  return mix(mix(mix(_h(n),_h(n+1.),f.x),mix(_h(n+57.),_h(n+58.),f.x),f.y),
             mix(mix(_h(n+113.),_h(n+114.),f.x),mix(_h(n+170.),_h(n+171.),f.x),f.y),f.z);
}
float _fbm(vec3 p, int oct){
  float v=0.,a=0.5;
  mat3 R=mat3(0.866,0.5,0.,-0.5,0.866,0.,0.,0.,1.);
  for(int i=0;i<8;i++){if(i>=oct)break; v+=a*_n3(p); p=R*p*2.1+vec3(1.7,9.2,3.1); a*=0.52;}
  return v;
}
vec3 _light(vec3 color, vec3 worldNormal, vec3 lightDir, float ambient){
  float d=max(dot(worldNormal, lightDir), 0.0);
  return color*(ambient+(1.-ambient)*d);
}
`

/* ──────────────────────────────────────────────────────────────────
   MARS fragment shader
────────────────────────────────────────────────────────────────── */
const MARS_FRAG = NOISE_LIB + /* glsl */`
varying vec3 vWorldNormal;
uniform float uTime;
uniform vec3  uLightDir;
#define PI 3.14159265

void main(){
  vec3 n = normalize(vWorldNormal);
  float lat = asin(clamp(n.y,-1.,1.));
  float lon = atan(n.z,n.x) + uTime*0.012;
  float cL  = cos(lat);
  vec3 rn   = vec3(cL*cos(lon), n.y, cL*sin(lon));

  // Base terrain
  float terrain  = _fbm(rn*2.8 + vec3(0.,1.,0.),5);
  float highland = _fbm(rn*5.5 + vec3(2.,0.,1.),4);

  // Color palette
  vec3 rust    = vec3(0.76,0.26,0.07);
  vec3 dark    = vec3(0.38,0.14,0.05);
  vec3 ochre   = vec3(0.88,0.52,0.18);
  vec3 polar   = vec3(0.90,0.90,0.88);

  vec3 surface = mix(dark, rust, terrain);
  surface = mix(surface, ochre, smoothstep(0.55,0.75,highland)*0.55);

  // Valles Marineris hint — dark equatorial band near lon=0
  float valles = exp(-pow((lon - 0.2)*3.0,2.0)) * exp(-pow(lat*4.5,2.0)) * 0.45;
  surface = mix(surface, dark*0.6, valles);

  // Polar ice caps (N and S)
  float pole = smoothstep(0.72,0.95, abs(lat)/(PI*0.5));
  surface = mix(surface, polar, pole);

  // Thin seasonal frost at mid-high latitudes
  float frost = smoothstep(0.60,0.75, abs(lat)/(PI*0.5));
  float frostNoise = _fbm(rn*8.+vec3(0.,uTime*0.001,0.),3);
  surface = mix(surface, polar*0.85, frost * frostNoise * 0.22);

  surface = _light(surface, n, normalize(uLightDir), 0.018);
  gl_FragColor = vec4(surface, 1.0);
}
`

/* ──────────────────────────────────────────────────────────────────
   JUPITER fragment shader
────────────────────────────────────────────────────────────────── */
const JUPITER_FRAG = NOISE_LIB + /* glsl */`
varying vec3 vWorldNormal;
uniform float uTime;
uniform vec3  uLightDir;

void main(){
  vec3 n  = normalize(vWorldNormal);
  float lat = n.y; // -1 to +1
  float lon = atan(n.z,n.x) + uTime*0.12; // fast rotation

  // Turbulent flow noise
  float flow1 = _fbm(vec3(lon*0.8, lat*4.0, uTime*0.008), 5);
  float flow2 = _fbm(vec3(lon*1.5+3., lat*6.0+flow1*0.4, uTime*0.005+1.7), 4);
  float turb  = flow1*0.55 + flow2*0.45;

  // Belt-zone band structure (latitude)
  float band  = sin(lat*17.0 + turb*1.8) * 0.5 + 0.5;
  float fine  = sin(lat*38.0 + flow2*2.0 + lon*0.3) * 0.5 + 0.5;
  float stripe = band*0.7 + fine*0.3;

  // Color palette
  vec3 cream  = vec3(0.90,0.82,0.65);  // Equatorial Zone
  vec3 tan    = vec3(0.78,0.60,0.38);  // North/South Equatorial Belt
  vec3 rust   = vec3(0.62,0.38,0.22);  // Northern Tropical Zone
  vec3 brown  = vec3(0.42,0.25,0.12);  // Northern Temperate Belt
  vec3 pale   = vec3(0.82,0.78,0.64);  // Polar regions

  vec3 col = mix(tan, cream, stripe);
  col = mix(col, rust, smoothstep(0.5,0.85,flow1)*smoothstep(-0.6,-0.4,lat)*smoothstep(0.0,0.2,lat)*0.6);
  col = mix(col, brown, smoothstep(0.6,0.9,flow2)*abs(lat)*0.4);
  col = mix(col, pale,  smoothstep(0.7,1.0,abs(lat)*1.3)*0.6);

  // Great Red Spot — persistent oval at lat≈-0.37, lon≈3.9
  float grsLon = lon - 3.9; // drift slowly
  float grsDist = sqrt(grsLon*grsLon*1.8 + (lat+0.37)*(lat+0.37)*22.0);
  float grs = smoothstep(0.35, 0.0, grsDist);
  vec3 grsCol = vec3(0.72,0.25,0.14);
  col = mix(col, grsCol, grs*0.88);
  // GRS white oval rim
  col = mix(col, cream*1.05, smoothstep(0.35,0.28,grsDist)*smoothstep(0.18,0.28,grsDist)*0.6);

  col = _light(col, n, normalize(uLightDir), 0.015);
  gl_FragColor = vec4(col, 1.0);
}
`

/* ──────────────────────────────────────────────────────────────────
   SATURN fragment shader
────────────────────────────────────────────────────────────────── */
const SATURN_FRAG = NOISE_LIB + /* glsl */`
varying vec3 vWorldNormal;
uniform float uTime;
uniform vec3  uLightDir;

void main(){
  vec3 n   = normalize(vWorldNormal);
  float lat = n.y;
  float lon = atan(n.z,n.x) + uTime*0.10;

  float flow = _fbm(vec3(lon*0.7, lat*5.0, uTime*0.006),4);
  float band = sin(lat*14.0 + flow*1.5)*0.5+0.5;
  float fine = sin(lat*32.0 + flow*2.2)*0.5+0.5;
  float stripe = band*0.65+fine*0.35;

  // Saturn palette (more muted, golden hues)
  vec3 straw  = vec3(0.92,0.86,0.64);
  vec3 golden = vec3(0.84,0.72,0.44);
  vec3 tan    = vec3(0.72,0.60,0.38);
  vec3 cream  = vec3(0.88,0.83,0.70);

  vec3 col = mix(tan, straw, stripe);
  col = mix(col, golden, smoothstep(0.5,0.8,flow)*0.5);
  col = mix(col, cream,  smoothstep(0.75,1.0,abs(lat)*1.4)*0.55);

  // Polar hexagon hint (north)
  float hexLon = lon * 6.0;
  float hex = abs(sin(hexLon)) * 0.08;
  float northPolar = smoothstep(0.85,0.95,lat);
  col = mix(col, tan*0.8, hex*northPolar);

  col = _light(col, n, normalize(uLightDir), 0.015);
  gl_FragColor = vec4(col, 1.0);
}
`

/* ──────────────────────────────────────────────────────────────────
   VENUS fragment shader
────────────────────────────────────────────────────────────────── */
const VENUS_FRAG = NOISE_LIB + /* glsl */`
varying vec3 vWorldNormal;
uniform float uTime;
uniform vec3  uLightDir;

void main(){
  vec3 n   = normalize(vWorldNormal);
  float lat = n.y;
  float lon = atan(n.z,n.x);

  // Very slow retrograde rotation + fast UV cloud drift
  float cloudLon = lon + uTime*(-0.003) + uTime*0.06;  // clouds much faster

  vec3 uv3 = vec3(cloudLon*1.2, lat*3.0, uTime*0.015);
  float c1 = _fbm(uv3, 6);
  float c2 = _fbm(uv3*2.0 + vec3(4.0,2.0,1.5), 4);
  float c3 = _fbm(uv3*5.0 + vec3(1.0,3.5,uTime*0.02), 3);

  // Venus is thick clouds — featureless dirty-white/yellow from outside
  vec3 topCloud = vec3(0.92,0.88,0.74);
  vec3 midCloud = vec3(0.84,0.76,0.48);
  vec3 darkRift = vec3(0.60,0.50,0.28);

  vec3 col = mix(topCloud, midCloud, c1*0.6);
  col = mix(col, darkRift, smoothstep(0.55,0.80,c2)*smoothstep(0.45,0.70,c3)*0.38);
  // Polar collar (brighter)
  col = mix(col, topCloud*1.05, smoothstep(0.65,0.90,abs(lat))*0.5);

  col = _light(col, n, normalize(uLightDir), 0.025);
  gl_FragColor = vec4(col, 1.0);
}
`

/* ──────────────────────────────────────────────────────────────────
   MERCURY fragment shader
────────────────────────────────────────────────────────────────── */
const MERCURY_FRAG = NOISE_LIB + /* glsl */`
varying vec3 vWorldNormal;
uniform float uTime;
uniform vec3  uLightDir;

void main(){
  vec3 n   = normalize(vWorldNormal);
  float lat = asin(clamp(n.y,-1.,1.));
  float lon = atan(n.z,n.x) + uTime*0.004; // very slow rotation
  float cL  = cos(lat);
  vec3  rn  = vec3(cL*cos(lon), n.y, cL*sin(lon));

  // Heavily cratered, grey with subtle brown
  float terrain = _fbm(rn*3.5, 5);
  float craters = _fbm(rn*9.0 + vec3(5.,0.,2.), 4);

  vec3 base    = vec3(0.50,0.47,0.42);
  vec3 dark    = vec3(0.28,0.26,0.22);
  vec3 bright  = vec3(0.72,0.70,0.65); // ejecta rays
  vec3 caloris = vec3(0.38,0.35,0.30); // Caloris basin

  vec3 col = mix(dark, base, terrain);
  // Bright crater rays
  col = mix(col, bright, smoothstep(0.72,0.90,craters)*0.65);
  // Caloris basin hint
  float calorisD = acos(clamp(dot(rn, vec3(0.62,0.0,-0.78)),-1.,1.));
  col = mix(col, caloris, smoothstep(0.65,0.0,calorisD)*0.5);

  // Extreme day/night — almost no ambient (no atmosphere)
  col = _light(col, n, normalize(uLightDir), 0.005);
  gl_FragColor = vec4(col, 1.0);
}
`

/* ──────────────────────────────────────────────────────────────────
   URANUS fragment shader
────────────────────────────────────────────────────────────────── */
const URANUS_FRAG = NOISE_LIB + /* glsl */`
varying vec3 vWorldNormal;
uniform float uTime;
uniform vec3  uLightDir;

void main(){
  vec3 n   = normalize(vWorldNormal);
  float lat = n.y;
  float lon = atan(n.z,n.x) + uTime*0.065;

  // Very smooth — nearly featureless ice giant
  float haze1 = _fbm(vec3(lon*0.5, lat*3.0, uTime*0.004), 3);
  float haze2 = _fbm(vec3(lon*1.2+2.0, lat*6.0, uTime*0.007+1.0), 2);
  float band  = sin(lat*10.0 + haze1*0.8)*0.5+0.5;

  vec3 cyan    = vec3(0.58,0.88,0.86);
  vec3 teal    = vec3(0.40,0.76,0.76);
  vec3 pale    = vec3(0.70,0.92,0.92);
  vec3 polar   = vec3(0.48,0.80,0.82);

  vec3 col = mix(teal, cyan, haze1*0.6 + band*0.4);
  col = mix(col, pale, haze2*0.25);
  col = mix(col, polar, smoothstep(0.75,1.0,abs(lat))*0.45);

  col = _light(col, n, normalize(uLightDir), 0.022);
  gl_FragColor = vec4(col, 1.0);
}
`

/* ──────────────────────────────────────────────────────────────────
   NEPTUNE fragment shader
────────────────────────────────────────────────────────────────── */
const NEPTUNE_FRAG = NOISE_LIB + /* glsl */`
varying vec3 vWorldNormal;
uniform float uTime;
uniform vec3  uLightDir;

void main(){
  vec3 n   = normalize(vWorldNormal);
  float lat = n.y;
  float lon = atan(n.z,n.x) + uTime*0.11; // faster rotation

  float storm = _fbm(vec3(lon*1.0, lat*4.5, uTime*0.012), 5);
  float cirrus = _fbm(vec3(lon*2.5+1., lat*7.0, uTime*0.018+2.), 3);
  float band   = sin(lat*12.0 + storm*1.5)*0.5+0.5;

  vec3 deep   = vec3(0.10,0.20,0.68);
  vec3 bright = vec3(0.28,0.42,0.85);
  vec3 white  = vec3(0.82,0.88,0.98); // cirrus methane clouds
  vec3 polar  = vec3(0.18,0.32,0.75);

  vec3 col = mix(deep, bright, storm*0.55 + band*0.45);
  // Bright white cloud streaks
  col = mix(col, white, smoothstep(0.65,0.85,cirrus)*0.55);
  col = mix(col, polar, smoothstep(0.72,0.95,abs(lat))*0.4);

  // Great Dark Spot (large oval storm, southern mid-latitude)
  float gdsLon = lon - 1.8 + uTime*0.003;
  float gdsDist = sqrt(gdsLon*gdsLon*2.0 + (lat+0.35)*(lat+0.35)*18.0);
  float gds = smoothstep(0.40,0.0,gdsDist);
  col = mix(col, deep*0.55, gds*0.78);

  col = _light(col, n, normalize(uLightDir), 0.018);
  gl_FragColor = vec4(col, 1.0);
}
`

/* ──────────────────────────────────────────────────────────────────
   GENERIC planet fragment (fallback, colored noise)
────────────────────────────────────────────────────────────────── */
const GENERIC_FRAG = NOISE_LIB + /* glsl */`
varying vec3 vWorldNormal;
uniform float uTime;
uniform vec3  uLightDir;
uniform vec3  uBaseColor;

void main(){
  vec3 n = normalize(vWorldNormal);
  float lon = atan(n.z,n.x) + uTime*0.01;
  float lat = n.y;
  float v = _fbm(vec3(lon*1.2, lat*2.5, uTime*0.008), 4);
  vec3 col = mix(uBaseColor*0.70, uBaseColor*1.20, v);
  col = _light(col, n, normalize(uLightDir), 0.020);
  gl_FragColor = vec4(col, 1.0);
}
`

/* ──────────────────────────────────────────────────────────────────
   Atmosphere fresnel glow (used by Earth, Venus, gas giants)
────────────────────────────────────────────────────────────────── */
function Atmo({ r, color, density = 0.5 }: { r: number; color: string; density?: number }) {
  return (
    <mesh scale={1.08}>
      <sphereGeometry args={[r, 32, 32]} />
      <meshStandardMaterial
        color={color} emissive={color} emissiveIntensity={0.45}
        transparent opacity={0.10 + density * 0.12}
        side={THREE.BackSide} depthWrite={false} toneMapped={false}
      />
    </mesh>
  )
}

function SelRing({ r }: { r: number }) {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r * 1.45, r * 1.55, 80]} />
      <meshBasicMaterial color="#00d4ff" transparent opacity={0.75} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  )
}

function RingShell({ body, r, lightDir }: { body: Body; r: number; lightDir: THREE.Vector3 }) {
  const inner = r * (body.ringInnerRadius ?? 1.24)
  const outer = r * (body.ringOuterRadius ?? 2.35)
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: RING_VERT, fragmentShader: RING_FRAG,
    uniforms: {
      uInnerR:    { value: inner },
      uOuterR:    { value: outer },
      uRingColor: { value: new THREE.Color(body.ringColor ?? '#c8b87a') },
      uLightDir:  { value: new THREE.Vector3(0,1,0) },
    },
    transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false,
  }), [inner, outer, body.ringColor])

  useFrame(() => { mat.uniforms.uLightDir.value.copy(lightDir) })

  const geom = useMemo(() => new THREE.RingGeometry(inner, outer, 200), [inner, outer])
  return <mesh geometry={geom} material={mat} rotation={[Math.PI / 2, 0, 0]} />
}

/* ──────────────────────────────────────────────────────────────────
   usePlanetBody — reads physics position from store + updates shader
────────────────────────────────────────────────────────────────── */
function usePlanetBody(
  bodyId: string,
  groupRef: React.RefObject<THREE.Group | null>,
  shaderMat: THREE.ShaderMaterial | null,
  lightDir: THREE.Vector3,
) {
  useFrame((_, delta) => {
    const b = useSimulation.getState().bodies.find(x => x.id === bodyId)
    if (!b || !groupRef.current) return

    // Direct copy — no lerp, no oscillation
    groupRef.current.position.set(b.x * AU_TO_DISPLAY, b.y * AU_TO_DISPLAY, b.z * AU_TO_DISPLAY)

    if (b.axialTilt) groupRef.current.rotation.z = THREE.MathUtils.degToRad(b.axialTilt)

    // Update light direction from current sun position
    if (shaderMat) {
      const bodies = useSimulation.getState().bodies
      const sun = bodies.find(s => s.type === 'star' && !s.merged) ?? bodies[0]
      if (sun) {
        const dx = sun.x - b.x, dy = sun.y - b.y, dz = sun.z - b.z
        const len = Math.sqrt(dx*dx + dy*dy + dz*dz) || 1
        lightDir.set(dx/len, dy/len, dz/len)
        shaderMat.uniforms.uLightDir.value.copy(lightDir)
      }
    }
  })
}

/* ──────────────────────────────────────────────────────────────────
   Per-body planet components
────────────────────────────────────────────────────────────────── */
interface Props { body: Body; isSel: boolean; r: number }

function makeShaderBody(frag: string, extraUniforms: Record<string, { value: unknown }> = {}) {
  return function ShaderBody({ body, isSel, r }: Props) {
    const grp = useRef<THREE.Group>(null)
    const ld  = useMemo(() => new THREE.Vector3(1, 0, 0), [])
    const mat = useMemo(() => new THREE.ShaderMaterial({
      vertexShader: PLANET_VERT, fragmentShader: frag,
      uniforms: { uTime:{value:0}, uLightDir:{value:ld}, ...extraUniforms },
      toneMapped: false,
    }), []) // eslint-disable-line react-hooks/exhaustive-deps
    usePlanetBody(body.id, grp, mat, ld)
    useFrame(({ clock }) => { mat.uniforms.uTime.value = clock.getElapsedTime() })
    const sel = () => useSimulation.getState().selectBody(body.id)
    return (
      <group ref={grp}>
        <mesh onClick={sel} onPointerOver={() => { document.body.style.cursor='pointer' }} onPointerOut={() => { document.body.style.cursor='default' }}>
          <sphereGeometry args={[r, 64, 64]} />
          <primitive object={mat} attach="material" />
        </mesh>
        {body.atmosphereColor && <Atmo r={r} color={body.atmosphereColor} density={body.atmosphereDensity} />}
        {body.hasRings && <RingShell body={body} r={r} lightDir={ld} />}
        {isSel && <SelRing r={r} />}
        <GlowSprite position={new THREE.Vector3(0,0,0)} color={isSel ? '#00d4ff' : body.color} baseScale={r*2.6} minPixels={isSel?14:9} intensity={isSel?0.7:0.38} />
      </group>
    )
  }
}

const MarsPlanet    = makeShaderBody(MARS_FRAG)
const JupiterPlanet = makeShaderBody(JUPITER_FRAG)
const SaturnPlanet  = makeShaderBody(SATURN_FRAG)
const VenusPlanet   = makeShaderBody(VENUS_FRAG)
const MercuryPlanet = makeShaderBody(MERCURY_FRAG)
const UranusPlanet  = makeShaderBody(URANUS_FRAG)
const NeptunePlanet = makeShaderBody(NEPTUNE_FRAG)

function GenericPlanet({ body, isSel, r }: Props) {
  const grp = useRef<THREE.Group>(null)
  const ld  = useMemo(() => new THREE.Vector3(1, 0, 0), [])
  const col = useMemo(() => new THREE.Color(body.color), [body.color])
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: PLANET_VERT, fragmentShader: GENERIC_FRAG,
    uniforms: { uTime:{value:0}, uLightDir:{value:ld}, uBaseColor:{value:col} },
    toneMapped: false,
  }), [col, ld])
  usePlanetBody(body.id, grp, mat, ld)
  useFrame(({ clock }) => { mat.uniforms.uTime.value = clock.getElapsedTime() })
  const sel = () => useSimulation.getState().selectBody(body.id)
  return (
    <group ref={grp}>
      <mesh onClick={sel} onPointerOver={() => { document.body.style.cursor='pointer' }} onPointerOut={() => { document.body.style.cursor='default' }}>
        <sphereGeometry args={[r, 48, 48]} />
        <primitive object={mat} attach="material" />
      </mesh>
      {body.atmosphereColor && <Atmo r={r} color={body.atmosphereColor} density={body.atmosphereDensity} />}
      {body.hasRings && <RingShell body={body} r={r} lightDir={ld} />}
      {isSel && <SelRing r={r} />}
      <GlowSprite position={new THREE.Vector3(0,0,0)} color={isSel ? '#00d4ff' : body.color} baseScale={r*2.6} minPixels={isSel?14:9} intensity={isSel?0.7:0.38} />
    </group>
  )
}

/* ──────────────────────────────────────────────────────────────────
   Earth — uses real NASA textures + improved atmosphere shader
────────────────────────────────────────────────────────────────── */
function EarthPlanet({ body, isSel, r }: Props) {
  const grp = useRef<THREE.Group>(null)
  const msh = useRef<THREE.Mesh>(null)
  const cld = useRef<THREE.Mesh>(null)
  const ld  = useMemo(() => new THREE.Vector3(1, 0, 0), [])
  const [map, norm, spec, clouds] = useTexture([...EARTH_URLS])
  usePlanetBody(body.id, grp, null, ld)

  useFrame(({ clock }, delta) => {
    if (msh.current) msh.current.rotation.y += delta * 0.12
    if (cld.current) cld.current.rotation.y += delta * 0.09
    // Update light direction for atmosphere
    const bodies = useSimulation.getState().bodies
    const sun = bodies.find(s => s.type === 'star' && !s.merged) ?? bodies[0]
    if (sun) {
      const b = bodies.find(x => x.id === body.id)
      if (b) {
        const dx=sun.x-b.x,dy=sun.y-b.y,dz=sun.z-b.z
        const len=Math.sqrt(dx*dx+dy*dy+dz*dz)||1
        ld.set(dx/len,dy/len,dz/len)
      }
    }
  })

  const sel = () => useSimulation.getState().selectBody(body.id)
  return (
    <group ref={grp}>
      {/* Surface */}
      <mesh ref={msh} onClick={sel} onPointerOver={() => { document.body.style.cursor='pointer' }} onPointerOut={() => { document.body.style.cursor='default' }}>
        <sphereGeometry args={[r, 80, 80]} />
        <meshStandardMaterial map={map} normalMap={norm} roughnessMap={spec} roughness={0.55} metalness={0.08} />
      </mesh>
      {/* Clouds */}
      <mesh ref={cld} scale={1.018}>
        <sphereGeometry args={[r, 64, 64]} />
        <meshStandardMaterial map={clouds} transparent opacity={0.75} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* Rayleigh atmosphere */}
      <mesh scale={1.065}>
        <sphereGeometry args={[r, 32, 32]} />
        <meshStandardMaterial
          color="#4488ff" emissive="#2266dd" emissiveIntensity={0.35}
          transparent opacity={0.13}
          side={THREE.BackSide} depthWrite={false} toneMapped={false}
        />
      </mesh>
      {isSel && <SelRing r={r} />}
      <GlowSprite position={new THREE.Vector3(0,0,0)} color={isSel?'#00d4ff':'#4488ff'} baseScale={r*2.6} minPixels={isSel?14:9} intensity={isSel?0.7:0.38} />
    </group>
  )
}

function MoonPlanet({ body, isSel, r }: Props) {
  const grp = useRef<THREE.Group>(null)
  const msh = useRef<THREE.Mesh>(null)
  const ld  = useMemo(() => new THREE.Vector3(1, 0, 0), [])
  const [map] = useTexture([...MOON_URLS])
  usePlanetBody(body.id, grp, null, ld)
  useFrame((_, delta) => { if (msh.current) msh.current.rotation.y += delta * 0.02 })
  const sel = () => useSimulation.getState().selectBody(body.id)
  return (
    <group ref={grp}>
      <mesh ref={msh} onClick={sel} onPointerOver={() => { document.body.style.cursor='pointer' }} onPointerOut={() => { document.body.style.cursor='default' }}>
        <sphereGeometry args={[r, 64, 64]} />
        <meshStandardMaterial map={map} roughness={0.95} metalness={0.0} />
      </mesh>
      {isSel && <SelRing r={r} />}
      <GlowSprite position={new THREE.Vector3(0,0,0)} color={isSel?'#00d4ff':body.color} baseScale={r*2.6} minPixels={isSel?14:9} intensity={0.28} />
    </group>
  )
}

/* ──────────────────────────────────────────────────────────────────
   Error boundary
────────────────────────────────────────────────────────────────── */
class PlanetBoundary extends Component<
  { body: Body; isSel: boolean; r: number; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    const { body, isSel, r, children } = this.props
    if (this.state.failed) return <GenericPlanet body={body} isSel={isSel} r={r} />
    return children
  }
}

/* ──────────────────────────────────────────────────────────────────
   Body-type dispatch
────────────────────────────────────────────────────────────────── */
function bodyVariant(b: Body) {
  if (b.id === 'earth' || b.id === 'habitable-planet') return 'earth'
  if (b.id === 'moon' || b.type === 'moon')             return 'moon'
  if (b.id === 'mars')                                  return 'mars'
  if (b.id === 'jupiter' || b.id === 'hotJupiter')      return 'jupiter'
  if (b.id === 'saturn')                                return 'saturn'
  if (b.id === 'venus')                                 return 'venus'
  if (b.id === 'mercury')                               return 'mercury'
  if (b.id === 'uranus')                                return 'uranus'
  if (b.id === 'neptune')                               return 'neptune'
  return 'generic'
}

export function PlanetMesh({ body }: { body: Body }) {
  const isSel = useSimulation(s => s.selectedBodyId === body.id)
  const r = useMemo(() => planetVisualRadius(body.radius), [body.radius])
  const variant = bodyVariant(body)
  const fb = <GenericPlanet body={body} isSel={isSel} r={r} />

  function wrap(child: ReactNode) {
    return (
      <PlanetBoundary body={body} isSel={isSel} r={r}>
        <Suspense fallback={fb}>{child}</Suspense>
      </PlanetBoundary>
    )
  }

  if (variant === 'earth')   return wrap(<EarthPlanet   body={body} isSel={isSel} r={r} />)
  if (variant === 'moon')    return wrap(<MoonPlanet    body={body} isSel={isSel} r={r} />)
  if (variant === 'mars')    return <MarsPlanet    body={body} isSel={isSel} r={r} />
  if (variant === 'jupiter') return <JupiterPlanet body={body} isSel={isSel} r={r} />
  if (variant === 'saturn')  return <SaturnPlanet  body={body} isSel={isSel} r={r} />
  if (variant === 'venus')   return <VenusPlanet   body={body} isSel={isSel} r={r} />
  if (variant === 'mercury') return <MercuryPlanet body={body} isSel={isSel} r={r} />
  if (variant === 'uranus')  return <UranusPlanet  body={body} isSel={isSel} r={r} />
  if (variant === 'neptune') return <NeptunePlanet body={body} isSel={isSel} r={r} />
  return fb
}
