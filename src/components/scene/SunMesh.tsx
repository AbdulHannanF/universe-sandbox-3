'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Body } from '@/simulation/physics'
import { AU_TO_DISPLAY, starVisualRadius } from '@/simulation/constants'
import { useSimulation } from '@/simulation/store'
import { GlowSprite } from './GlowSprite'

/* ──────────────────────────────────────────────────────────────────
   Shared vertex shader — passes world normal for view-independent noise
────────────────────────────────────────────────────────────────── */
const VERT = /* glsl */`
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldNormal;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

/* ──────────────────────────────────────────────────────────────────
   Solar surface fragment — granulation, sunspots, faculae, prominences
────────────────────────────────────────────────────────────────── */
const SURFACE_FRAG = /* glsl */`
precision highp float;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldNormal;

uniform float uTime;
uniform float uTemperature;

// ── 3D value noise (world-space, no pole distortion) ──────────────
float h(float n) { return fract(sin(n) * 753.5453123); }
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f*f*(3.0-2.0*f);
  float n = i.x + i.y*57.0 + i.z*113.0;
  return mix(
    mix(mix(h(n),    h(n+1.),   f.x), mix(h(n+57.),  h(n+58.),  f.x), f.y),
    mix(mix(h(n+113.),h(n+114.),f.x), mix(h(n+170.),h(n+171.),f.x), f.y),
    f.z);
}
float fbm(vec3 p, int oct) {
  float v=0., a=0.5;
  mat3 R = mat3(0.866,0.5,0., -0.5,0.866,0., 0.,0.,1.0);
  for(int i=0;i<8;i++){
    if(i>=oct) break;
    v += a*n3(p); p = R*p*2.1 + vec3(1.7,9.2,3.1); a *= 0.52;
  }
  return v;
}

// ── Blackbody: 2500 K (M-dwarf) → 30000 K (O-type) ───────────────
vec3 blackbody(float K) {
  float t = clamp((K-2500.0)/30000.0, 0.0, 1.0);
  vec3 c0=vec3(1.00,0.18,0.02), c1=vec3(1.00,0.62,0.12),
       c2=vec3(1.00,0.90,0.55), c3=vec3(0.97,0.97,1.00),
       c4=vec3(0.70,0.82,1.00);
  float s=t*4.; int i=int(s); float f=fract(s);
  if(i==0) return mix(c0,c1,f);
  if(i==1) return mix(c1,c2,f);
  if(i==2) return mix(c2,c3,f);
  return mix(c3,c4,f);
}

void main() {
  vec3 wn = normalize(vWorldNormal);

  // Rotate with time (differential rotation by latitude)
  float lat = asin(clamp(wn.y,-1.0,1.0));
  float baseRate = uTime * 0.028;
  float diffRate = baseRate * (1.0 - 0.3*wn.y*wn.y);
  float lon = atan(wn.z, wn.x) + diffRate;
  float cosLat = cos(lat);
  vec3 rn = vec3(cosLat*cos(lon), wn.y, cosLat*sin(lon));

  // ── Granulation (two scales) ──────────────────────────────────
  float superGran = fbm(rn*4.0  + vec3(uTime*0.007, 0., uTime*0.005), 5);
  float fineGran  = fbm(rn*14.0 + vec3(uTime*0.02,  uTime*0.015, 0.), 4);
  float gran = superGran*0.6 + fineGran*0.4;

  // ── Sunspot positions (world-space fixed seeds + slow drift) ──
  float spotDark = 0.0, faculae = 0.0;
  float seeds[5];
  seeds[0]=1.1; seeds[1]=3.7; seeds[2]=2.0; seeds[3]=5.2; seeds[4]=0.4;
  float lats[5];
  lats[0]=0.22; lats[1]=-0.18; lats[2]=0.12; lats[3]=-0.25; lats[4]=0.08;
  float szs[5];
  szs[0]=0.18; szs[1]=0.14; szs[2]=0.11; szs[3]=0.16; szs[4]=0.09;

  for(int k=0;k<5;k++){
    float sLon = seeds[k] + uTime*0.004;
    float sLat = lats[k];
    vec3 sp = vec3(cos(sLat)*cos(sLon), sin(sLat), cos(sLat)*sin(sLon));
    float d = acos(clamp(dot(rn,sp),-1.,1.));
    float sz = szs[k];
    spotDark += smoothstep(sz,         0.0, d) * 0.88;   // umbra
    spotDark += smoothstep(sz*1.7, sz, d) * 0.32;        // penumbra
    faculae  += smoothstep(sz*2.8, sz*1.1, d) * smoothstep(0.0, sz*1.2, d) * 0.45;
  }
  spotDark = clamp(spotDark, 0.0, 0.95);
  faculae  = clamp(faculae,  0.0, 0.80);

  // ── Color ─────────────────────────────────────────────────────
  vec3 base = blackbody(uTemperature);
  // Granule brightness variation (hot cores, cool intergranular lanes)
  float tempVar = mix(0.82, 1.22, gran);
  vec3 color = base * tempVar;

  // Sunspots (~0.72 T_surface)
  vec3 spotColor = blackbody(uTemperature * 0.72);
  color = mix(color, spotColor * 0.30, spotDark);

  // Faculae (bright magnetic regions)
  color = mix(color, base * 1.55, faculae * 0.55);

  // ── Limb darkening (Eddington polynomial, physically accurate) ──
  float mu = max(dot(vNormal, vec3(0.,0.,1.)), 0.0);
  // 5-term Neckel & Labs (1994) approximation at 500 nm
  float ld = 0.3 + 1.3*mu - 0.9*mu*mu + 0.2*mu*mu*mu;
  ld = clamp(ld / 0.9, 0.04, 1.0);
  color *= ld;

  // ── Chromospheric spicules & prominences at limb ──────────────
  float edge = 1.0 - abs(dot(vNormal, vec3(0.,0.,1.)));
  edge = pow(edge, 5.5);
  float spic = fbm(rn*9.0 + vec3(uTime*0.05, 0., uTime*0.04), 3);
  float prominence = edge * smoothstep(0.42, 0.78, spic) * 0.7;
  vec3 chromoCol = vec3(1.2, 0.12, 0.10); // H-alpha red
  color += chromoCol * prominence;

  // ── HDR scale ─────────────────────────────────────────────────
  color *= 2.4;

  gl_FragColor = vec4(color, 1.0);
}
`

/* ──────────────────────────────────────────────────────────────────
   Chromosphere — thin pinkish shell just above surface
────────────────────────────────────────────────────────────────── */
const CHROMO_FRAG = /* glsl */`
precision highp float;
varying vec3 vNormal;
varying vec3 vWorldNormal;
uniform float uTime;

float h(float n){return fract(sin(n)*753.5453);}
float n3(vec3 p){
  vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  float n=i.x+i.y*57.+i.z*113.;
  return mix(mix(mix(h(n),h(n+1.),f.x),mix(h(n+57.),h(n+58.),f.x),f.y),
             mix(mix(h(n+113.),h(n+114.),f.x),mix(h(n+170.),h(n+171.),f.x),f.y),f.z);
}

void main() {
  float fresnel = 1.0 - abs(dot(normalize(vNormal), vec3(0.,0.,1.)));
  fresnel = pow(fresnel, 2.2);
  vec3 wn = normalize(vWorldNormal);
  float spic = n3(wn * 11.0 + vec3(uTime*0.07, uTime*0.05, 0.));
  float loop  = n3(wn * 5.0  + vec3(0., uTime*0.03, uTime*0.06));
  float alpha = fresnel * (0.45 + smoothstep(0.5,0.85,spic)*0.4 + loop*0.2);
  // Chromosphere: pinkish H-alpha glow
  vec3 col = vec3(1.1, 0.18, 0.22) * 2.0;
  gl_FragColor = vec4(col, clamp(alpha*0.8, 0.0, 0.90));
}
`

/* ──────────────────────────────────────────────────────────────────
   Corona — wide additive halo with magnetic streamer structure
────────────────────────────────────────────────────────────────── */
const CORONA_FRAG = /* glsl */`
precision highp float;
varying vec3 vNormal;
varying vec3 vWorldNormal;
uniform float uTime;
uniform vec3  uColor;
uniform float uShell; // 0 = inner, 1 = outer

float h(float n){return fract(sin(n)*753.5453);}
float n3(vec3 p){
  vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  float n=i.x+i.y*57.+i.z*113.;
  return mix(mix(mix(h(n),h(n+1.),f.x),mix(h(n+57.),h(n+58.),f.x),f.y),
             mix(mix(h(n+113.),h(n+114.),f.x),mix(h(n+170.),h(n+171.),f.x),f.y),f.z);
}

void main() {
  float fresnel = 1.0 - abs(dot(normalize(vNormal), vec3(0.,0.,1.)));
  fresnel = pow(fresnel, 1.35 + uShell*0.4);

  vec3 wn = normalize(vWorldNormal);
  float lon = atan(wn.z, wn.x);
  float lat = asin(clamp(wn.y,-1.,1.));
  vec2 uv2 = vec2(lon*1.5, lat*5.0);
  float streamer = n3(vec3(uv2*2.0, uTime*0.018));
  float fine     = n3(vec3(uv2*5.0, uTime*0.03 + 1.7));
  float struct_  = streamer*0.65 + fine*0.35;

  float alpha = fresnel * (0.32 + struct_*0.38) * (1.0 - uShell*0.55);
  alpha = clamp(alpha, 0.0, 0.72);

  // Inner corona: white; outer: fades to blue-white
  vec3 col = mix(uColor * 1.6, vec3(0.85,0.92,1.0), uShell * 0.5);
  gl_FragColor = vec4(col, alpha * 0.85);
}
`

/* ──────────────────────────────────────────────────────────────────
   SunMesh component
────────────────────────────────────────────────────────────────── */
export function SunMesh({ body }: { body: Body }) {
  const groupRef   = useRef<THREE.Group>(null)
  const meshRef    = useRef<THREE.Mesh>(null)
  const chromoRef  = useRef<THREE.Mesh>(null)
  const corona1Ref = useRef<THREE.Mesh>(null)
  const corona2Ref = useRef<THREE.Mesh>(null)
  const corona3Ref = useRef<THREE.Mesh>(null)
  const lightRef   = useRef<THREE.PointLight>(null)

  const temp   = body.temperature ?? 5778
  const radius = starVisualRadius(body.mass)

  // Blackbody color (JS side for uniforms/glow)
  const baseColor = useMemo(() => {
    const t = Math.min(Math.max((temp - 2500) / 30000, 0), 1)
    const stops = [
      [1.0, 0.18, 0.02], [1.0, 0.62, 0.12], [1.0, 0.90, 0.55],
      [0.97, 0.97, 1.00], [0.70, 0.82, 1.00],
    ]
    const s = t * 4; const i = Math.min(Math.floor(s), 3); const f = s - i
    const a = stops[i], b = stops[i+1]
    return new THREE.Color(a[0]*(1-f)+b[0]*f, a[1]*(1-f)+b[1]*f, a[2]*(1-f)+b[2]*f)
  }, [temp])

  const surfaceMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: SURFACE_FRAG,
    uniforms: { uTime: {value:0}, uTemperature: {value:temp} },
    toneMapped: false,
  }), [temp])

  const chromoMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: CHROMO_FRAG,
    uniforms: { uTime: {value:0} },
    transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.FrontSide, toneMapped: false,
  }), [])

  const makeCoro = (shell: number) => new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: CORONA_FRAG,
    uniforms: { uTime:{value:0}, uColor:{value:baseColor.clone()}, uShell:{value:shell} },
    transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.FrontSide, toneMapped: false,
  })
  const corona1Mat = useMemo(() => makeCoro(0.0), [baseColor])
  const corona2Mat = useMemo(() => makeCoro(0.5), [baseColor])
  const corona3Mat = useMemo(() => makeCoro(1.0), [baseColor])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    // Read position live from store (eliminates stale-prop oscillation)
    const b = useSimulation.getState().bodies.find(x => x.id === body.id)
    if (!b || !groupRef.current) return

    groupRef.current.position.set(b.x * AU_TO_DISPLAY, b.y * AU_TO_DISPLAY, b.z * AU_TO_DISPLAY)

    surfaceMat.uniforms.uTime.value = t
    chromoMat.uniforms.uTime.value  = t
    corona1Mat.uniforms.uTime.value = t
    corona2Mat.uniforms.uTime.value = t
    corona3Mat.uniforms.uTime.value = t

    // Gentle solar pulsation
    if (meshRef.current) {
      const pulse = 1.0 + Math.sin(t * 0.38) * 0.004
      meshRef.current.scale.setScalar(pulse)
    }
  })

  return (
    <group ref={groupRef}>
      {/* Core photosphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[radius, 80, 80]} />
        <primitive object={surfaceMat} attach="material" />
      </mesh>

      {/* Chromosphere (thin pinkish shell) */}
      <mesh ref={chromoRef} scale={1.015}>
        <sphereGeometry args={[radius, 48, 48]} />
        <primitive object={chromoMat} attach="material" />
      </mesh>

      {/* Inner K-corona */}
      <mesh ref={corona1Ref} scale={1.07}>
        <sphereGeometry args={[radius, 48, 48]} />
        <primitive object={corona1Mat} attach="material" />
      </mesh>

      {/* Mid corona */}
      <mesh ref={corona2Ref} scale={1.22}>
        <sphereGeometry args={[radius, 40, 40]} />
        <primitive object={corona2Mat} attach="material" />
      </mesh>

      {/* Outer corona */}
      <mesh ref={corona3Ref} scale={1.55}>
        <sphereGeometry args={[radius, 32, 32]} />
        <primitive object={corona3Mat} attach="material" />
      </mesh>

      {/* Scene illumination — no distance falloff so all planets are lit */}
      <pointLight
        ref={lightRef}
        intensity={3.5}
        distance={0}
        decay={0}
        color={baseColor}
        castShadow={false}
      />

      {/* Glow halos */}
      <GlowSprite
        position={new THREE.Vector3(0,0,0)}
        color={baseColor}
        baseScale={radius * 5.5}
        minPixels={80}
        intensity={0.85}
      />
      <GlowSprite
        position={new THREE.Vector3(0,0,0)}
        color={new THREE.Color(1,1,1).lerp(baseColor, 0.45)}
        baseScale={radius * 2.4}
        minPixels={36}
        intensity={1.0}
      />
    </group>
  )
}
