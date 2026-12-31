// Real VAZ-2107 modeli: «Old Car - VAZ 2107», Arkady Gribachev (Sketchfab), CC BY 4.0. Tekstura təmizlənib, təkərlər ayrılıb.
import * as THREE from 'three';
import { Kit } from './kit.js';
import { bend } from './core.js';
import { env } from './world.js';
const LIB = 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/loaders/GLTFLoader.js';
export const R = .3115, WX = .717, AX = [-1.3435, 1.0675], PLATE = [[.425, -1.975], [.681, 2.107]];
let V = null; export const ready = () => !!V;
const PHONE = matchMedia('(pointer:coarse)').matches, U0 = () => ({ value: 0 });

/* kuzov: _paint = 1 olan yerlər boya rəngini alır, qalanı (xrom, alt hissə) öz teksturasını saxlayır */
function paintMat(src) {
  const m = PHONE ? new THREE.MeshStandardMaterial() : new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: .05 });
  for (const k of ['map', 'normalMap', 'metalnessMap', 'roughnessMap']) m[k] = src[k]; m.metalness = m.roughness = 1; m.side = THREE.DoubleSide; m.uP = { value: new THREE.Color('#f2f1ec') };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, bend); s.uniforms.uP = m.uP;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float _paint;uniform vec3 uP;varying float vPn;varying vec3 vPc;\n#ifdef USE_INSTANCING\nattribute vec3 aT;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPn=_paint;vPc=uP;\n#ifdef USE_INSTANCING\nvPc=aT;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPn;varying vec3 vPc;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),vPc,vPn);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=vPn;material.clearcoatF90=.22;\n#endif');
  };
  m.customProgramCacheKey = () => 'vzPaint'; m.again = c => { const q = paintMat(m); q.uP.value.set(c); return q; }; return m;
}
/* faralar: gecə yanır (qabaq ağ, arxa qırmızı); nüsxəli maşında əyləc də işıqlanır */
function lensMat(src) {
  const m = src.clone(); m.depthWrite = false; m.opacity = .5; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, bend); s.uniforms.uNi = env.night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vF,vBr;\n#ifdef USE_INSTANCING\nattribute vec2 aB;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=step(position.z,0.);vBr=0.;\n#ifdef USE_INSTANCING\nvBr=max(aB.x,0.);\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNi;varying float vF,vBr;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*(vF>.5?vec3(1.,.93,.78)*uNi*5.:vec3(uNi*1.6+vBr*2.6));diffuseColor.a=max(diffuseColor.a,min(1.,uNi*.95+(1.-vF)*(.3+vBr)));');
  }; m.customProgramCacheKey = () => 'vzLens'; return m;
}
/* şüşə: tonirovka və çat hər maşının özününküdür */
export function glassMat(src, tint = U0(), crk = U0()) {
  const m = src.clone(); m.depthWrite = false; m.opacity = 1; m.color.set(src.userData.col || '#ffffff'); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, bend); s.uniforms.uTint = tint; s.uniforms.uCrk = crk;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTint,uCrk;varying vec3 vQ;float hh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}').replace('#include <map_fragment>', `#include <map_fragment>
      diffuseColor.rgb*=1.-uTint*.8;diffuseColor.a=mix(.42,.96,uTint);
      if(uCrk>.01){vec2 g=vec2(vQ.x*1.1+vQ.z*.8,vQ.y*1.5+vQ.z*.3)*6.5,i=floor(g),f=fract(g);float m1=9.,m2=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 o=vec2(a,b);vec3 k=vec3(i+o,3.);float d=length(o+vec2(hh(k),hh(k.yxz+7.))-f);if(d<m1){m2=m1;m1=d;}else m2=min(m2,d);}float c=(1.-smoothstep(.0,.05+.06*uCrk,m2-m1))*uCrk*.9+uCrk*.1;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.88),c);diffuseColor.a=max(diffuseColor.a,c);}`);
  }; m.customProgramCacheKey = () => 'vzGlass'; m.again = (t, c) => glassMat(m, t, c); return m;
}
/* modeldə olmayan hissələr: cihaz paneli, sükan, sürücü */
function dashGeo() { const k = new Kit(), D = '#1c1e20'; k.box(1.36, .17, .34, D, { y: .87, z: -.72 }); k.box(1.34, .26, .14, '#26292c', { y: .67, z: -.6 }); k.box(.46, .1, .14, D, { x: -.36, y: .98, z: -.66 }); k.add(new THREE.TorusGeometry(.185, .012, 6, 26), '#141517', { x: -.36, y: .84, z: -.34, rx: -.42 }); k.box(.34, .03, .014, '#1d1f21', { x: -.36, y: .83, z: -.34, rx: -.42 }); k.cyl(.02, .02, .3, '#141517', { x: -.36, y: .78, z: -.47, rx: 1.15 }, 6); return k.geo(); }
export function driverGeo() { const k = new Kit(), S = '#c08a68', J = '#2c3a4b', s = (r, c, o) => k.add(new THREE.SphereGeometry(r, 12, 9), c, o); s(.098, S, { x: -.36, y: 1.2, z: .13, sy: 1.18 }); s(.103, '#1d1713', { x: -.36, y: 1.235, z: .152, sy: 1.02 }); k.cyl(.045, .055, .1, S, { x: -.36, y: 1.09, z: .15 }, 8); s(.2, J, { x: -.36, y: .88, z: .17, sy: 1.12, sz: .62 }); for (const e of [-1, 1]) { k.cyl(.045, .05, .3, J, { x: -.36 + e * .21, y: .9, z: .03, rx: 1.0, rz: e * .1 }, 8); k.cyl(.034, .042, .26, J, { x: -.36 + e * .18, y: .84, z: -.2, rx: 1.5, rz: -e * .12 }, 8); s(.04, S, { x: -.36 + e * .165, y: .87, z: -.32 }); } return k.geo(); }

export async function load() {
  const { GLTFLoader } = await import(LIB), g = await new GLTFLoader().loadAsync(new URL(PHONE ? '../data/vaz2107_s.glb' : '../data/vaz2107.glb', import.meta.url).href), G = {}, T = new Set();
  g.scene.traverse(o => { if (o.isMesh) { G[o.name] = o; for (const k of ['map', 'normalMap', 'metalnessMap', 'roughnessMap']) if (o.material[k]) T.add(o.material[k]); } });
  for (const t of T) { t.anisotropy = PHONE ? 2 : 8; if (PHONE && t.image.width > 512 && t !== G.body.material.map) try { const o = t.image; t.image = await createImageBitmap(o, { resizeWidth: 512, resizeHeight: 512, resizeQuality: 'high' }); o.close?.(); } catch { } }
  const flat = m => m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, std = m => { const q = m.clone(); q.metalness = q.metalnessMap ? 1 : 0; return q; }, kab = new THREE.MeshLambertMaterial({ vertexColors: true });
  const drv = new THREE.MeshLambertMaterial({ vertexColors: true }); drv.onBeforeCompile = s => { Object.assign(s.uniforms, bend); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#ifdef USE_INSTANCING\nattribute vec2 aB;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed*=step(-.5,aB.x);\n#endif'); }; drv.customProgramCacheKey = () => 'vzDrv';
  const wheelM = std(G.wheel0.material);
  V = { body: [flat(G.body), paintMat(G.body.material)], details: [flat(G.details), std(G.details.material)], lens: [flat(G.lens), lensMat(G.lens.material)], glass: [flat(G.glass), glassMat(G.glass.material)], interior: [G.interior.geometry, std(G.interior.material)], under: [G.under.geometry, wheelM], dash: [dashGeo(), kab], driver: [driverGeo(), drv], wheels: [0, 1, 2, 3].map(i => [G['wheel' + i].geometry, wheelM]) };
  return V;
}
const CAST = { body: 1, details: 1 };
/** əzilə bilən ayrıca maşın; g = playerCar qrupu, mt.u = tonirovka və çat */
export function fill(g, color, mt, rim) {
  const part = (n, mat) => { const m = new THREE.Mesh(V[n][0], mat || V[n][1]); m.castShadow = !!CAST[n]; m.receiveShadow = true; m.shared = true; return m; };
  const body = part('body', V.body[1].again(color)), kids = ['details', 'interior', 'under', 'dash', 'driver'].map(n => part(n)), lens = part('lens'), glass = part('glass', V.glass[1].again(mt.u.tint, mt.u.crk)); body.add(...kids, lens, glass); lens.renderOrder = 2; glass.renderOrder = 3; g.add(body);
  g.body = body; g.skin = [body, kids[0], lens, glass]; g.inner = [kids[1], kids[3], kids[4], glass]; g.driver = kids[4]; g.driver.visible = false;
  if (!rim) g.wheels = AX.flatMap((z, a) => [-1, 1].map((s, i) => { const [q, m] = V.wheels[a * 2 + i], w = new THREE.Mesh(q, m), p = new THREE.Group(); w.castShadow = true; p.position.set(s * WX, R, z); p.add(w); g.add(p); return { p, w, front: a === 0 }; }));
}
/** küçə maşınları: hi = yaxın nüsxə massivi, matris və rəng onunla birdir */
export function crowd(hi, scene) {
  const n = hi.instanceMatrix.count, A = hi.geometry.attributes, L = [], add = (q, m, c, own) => { const g = new THREE.BufferGeometry(); for (const k in q.attributes) g.setAttribute(k, q.attributes[k]); g.setIndex(q.index); if (!own) { g.setAttribute('aB', A.aB); g.setAttribute('aT', A.aT); } const r = new THREE.InstancedMesh(g, m, own ? n * 2 : n); if (!own) r.instanceMatrix = hi.instanceMatrix; else r.instanceMatrix.setUsage(THREE.DynamicDrawUsage); r.castShadow = c; r.receiveShadow = true; r.frustumCulled = false; r.count = 0; scene.add(r); return r; };
  for (const k of ['body', 'details', 'interior', 'under', 'dash', 'driver', 'lens', 'glass']) { const r = add(V[k][0], V[k][1], !!CAST[k]); if (k === 'lens') r.renderOrder = 2; if (k === 'glass') r.renderOrder = 3; L.push(r); }
  const W = [0, 1].map(i => add(V.wheels[i][0], V.wheels[i][1], true, 1)), M = new THREE.Matrix4(), B = new THREE.Matrix4(); hi.visible = false;
  return () => { const c = hi.count, a = A.aB.array; for (const r of L) { r.count = c; r.position.copy(hi.position); } W.forEach((r, s) => { for (let i = 0; i < c; i++) for (let k = 0; k < 2; k++) { hi.getMatrixAt(i, B); r.setMatrixAt(i * 2 + k, B.multiply(M.makeRotationX(a[i * 2 + 1]).setPosition(s ? WX : -WX, R, AX[k]))); } r.count = c * 2; r.position.copy(hi.position); r.instanceMatrix.needsUpdate = true; }); };
}
