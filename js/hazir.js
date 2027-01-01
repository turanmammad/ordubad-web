// Hazır real modellər (Sketchfab, CC BY 4.0): ZAZ-968M (romunql), Changan UNI-V (GARAGISTA), Mercedes W202 (Xico CGI), Jetour T2 (Doniyor 3D), BMW M5 F90 (Res1n), BMW X5 G05 (GT Cars: Hyperspeed), Mercedes G-Class (ItsDiyor), BMW Z8 (Nieve5677) və Porsche 911 Mansory (ayatishan121). Yalnız maşın yaxında olanda yüklənir.
import * as THREE from 'three';
import { bend, LITE } from './core.js';
import { env } from './world.js';
import { driverGeo, glassMat } from './vaz.js';
const LIB = 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/loaders/GLTFLoader.js', PHONE = matchMedia('(pointer:coarse)').matches;
/* R, WX, AX: təkər; PLATE: [y, z, əyilmə] qabaq və arxa; drv: sürücünün VAZ-dakı yerinə görə sürüşməsi; tint: şüşənin öz tündlüyü */
export const META = {
  zaz: { file: ['zaz.glb', 'zaz.glb'], R: .289, WX: .592, AX: [-1.258, 1.034], PLATE: [[.44, -1.9, 0], [.5, 1.9, 0]], drv: [.02, -.05, -.02], tint: 0, z: [-1.88, 1.88] },
  univ: { file: ['uni.glb', 'uni_s.glb'], R: .333, WX: .768, AX: [-1.4, 1.27], PLATE: [[.42, -2.345, 0], [.62, 2.345, 0]], drv: [-.02, -.06, .1], tint: .62, z: [-2.34, 2.34] },
  w202: { file: ['w202.glb', 'w202_s.glb'], R: .3187, WX: .734, AX: [-1.441, 1.231], PLATE: [[.41, -2.262, 0], [.76, 2.2, 0]], drv: [0, -.05, .1], tint: .25, z: [-2.25, 2.25] },
  t2: { file: ['t2.glb', 't2_s.glb'], R: .39, WX: .82, AX: [-1.45, 1.34], PLATE: [[.58, -2.366, 0], [.47, 2.215, 0]], drv: [-.02, .3, .1], tint: .5, z: [-2.36, 2.43] },
  f90: { file: ['f90.glb', 'f90_s.glb'], R: .347, WX: .8, AX: [-1.589, 1.381], PLATE: [[.445, -2.5, 0], [.73, 2.45, 0]], drv: [-.02, 0, .1], tint: .4, z: [-2.48, 2.5] },
  x5: { file: ['x5.glb', 'x5_s.glb'], R: .372, WX: .858, AX: [-1.563, 1.386], PLATE: [[.47, -2.47, 0], [.85, 2.4, 0]], drv: [-.02, .26, .1], tint: .4, z: [-2.45, 2.45] },
  gelik: { file: ['gelik.glb', 'gelik_s.glb'], R: .4016, WX: .8228, AX: [-1.516, 1.391], PLATE: [[.655, -2.44, 0], [.6, 2.2, 0]], drv: [-.02, .45, .1], tint: .45, z: [-2.41, 2.41] },
  z8: { file: ['z8.glb', 'z8_s.glb'], R: .3547, WX: .762, AX: [-1.331, 1.191], PLATE: [[.42, -2.2, 0], [.6, 2.19, 0]], drv: [-.02, -.12, .35], tint: .2, z: [-2.2, 2.2] },
  p911: { file: ['p911.glb', 'p911_s.glb'], R: .3563, WX: .814, AX: [-1.26, 1.19], PLATE: [[.36, -2.3, 0], [.47, 2.35, 0]], drv: [-.02, -.12, .15], tint: .35, z: [-2.38, 2.38] } };
const V = {}, wait = {}; export const ready = k => !!V[k];

export const hook = (m, key, f) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, bend); f(s); }; m.customProgramCacheKey = () => key; return m; };
const lak = () => LITE ? new THREE.MeshStandardMaterial() : new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: .04 });
const COAT = ['#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=pnt;material.clearcoatF90=.3;\n#endif'];
/** ZAZ-dan başqa hamısı: hər təpədə rəng + (metal, kələ-kötürlük, boya payı, işıq növü) */
function vertMat(col) {
  const m = lak(); m.vertexColors = true; m.side = THREE.DoubleSide; m.uP = { value: new THREE.Color(col) }; m.uB = { value: 0 };
  return hook(m, 'hzV', s => { s.uniforms.uP = m.uP; s.uniforms.uB = m.uB; s.uniforms.uNi = env.night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 _mr;varying vec4 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=_mr;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uP;uniform float uNi,uB;varying vec4 vM;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat pnt=clamp(vM.z,0.,1.);diffuseColor.rgb*=mix(vec3(1.),uP,pnt);diffuseColor.a=1.;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vM.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM.x;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vM.w>.75?vec3(.9,.96,1.)*(.55+uNi*3.4):vM.w>.25?vec3(1.,.05,.03)*(.1+uNi*1.2+uB*2.6):vec3(0.);totalEmissiveRadiance+=vec3(1.,.8,.56)*uNi*(.02+.5*pow(clamp(dot(reflect(-normalize(vViewPosition),normal),(viewMatrix*vec4(.25,.94,.22,0.)).xyz),0.,1.),9.))*(.25+.75*pnt);').replace(...COAT); });
}
/** ZAZ: teksturalı kuzov, boya maskası metal-pürüz teksturasının R kanalındadır */
function texMat(src, col) {
  const m = lak(); for (const k of ['map', 'normalMap', 'metalnessMap', 'roughnessMap']) m[k] = src[k]; m.metalness = m.roughness = 1; m.side = THREE.DoubleSide; m.uP = { value: new THREE.Color(col) }; m.uB = { value: 0 };
  return hook(m, 'hzT', s => { s.uniforms.uP = m.uP; s.uniforms.uB = m.uB; s.uniforms.uNi = env.night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vZz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZz=position.z;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uP;uniform float uNi,uB;varying float vZz;').replace('#include <map_fragment>', '#include <map_fragment>\nfloat pnt=texture2D(metalnessMap,vMetalnessMapUv).r;float red=step(1.6,vZz)*step(.12,diffuseColor.r)*step(diffuseColor.g*3.,diffuseColor.r)*(1.-pnt);diffuseColor.rgb*=mix(vec3(1.),uP,pnt);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*red*(uNi*2.2+uB*4.);totalEmissiveRadiance+=vec3(1.,.8,.56)*uNi*(.02+.5*pow(clamp(dot(reflect(-normalize(vViewPosition),normal),(viewMatrix*vec4(.25,.94,.22,0.)).xyz),0.,1.),9.))*(.15+.5*pnt);').replace(...COAT); });
}
/* faranın şüşəsi: gündüz şəffaf, gecə yanır */
const farMat = () => hook(new THREE.MeshStandardMaterial({ color: '#dfe8ec', roughness: .05, metalness: 0, transparent: true, opacity: .32, depthWrite: false }), 'hzF', s => { s.uniforms.uNi = env.night; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vZz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZz=position.z;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNi;varying float vZz;').replace('#include <emissivemap_fragment>', 'float on=uNi*step(vZz,0.);totalEmissiveRadiance+=vec3(1.,.93,.78)*on*4.;diffuseColor.a=max(diffuseColor.a,on*.9);'); });

/** sıxılmış (int16) atributları adi Float32 həndəsəyə çevirir, düyünün yerini içinə yazır */
function plain(o) {
  o.updateWorldMatrix(true, false); const g = o.geometry, q = new THREE.BufferGeometry(), nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld), v = new THREE.Vector3();
  for (const k in g.attributes) { const a = g.attributes[k], n = a.itemSize, f = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) { if (k === 'position' || k === 'normal') { v.fromBufferAttribute(a, i); k === 'position' ? v.applyMatrix4(o.matrixWorld) : v.applyMatrix3(nm).normalize(); f[i * 3] = v.x; f[i * 3 + 1] = v.y; f[i * 3 + 2] = v.z; } else for (let c = 0; c < n; c++) f[i * n + c] = a.getComponent(i, c); } q.setAttribute(k, new THREE.BufferAttribute(f, n)); }
  q.setIndex(g.index); return q;
}
export function load(k) {
  if (V[k]) return Promise.resolve(V[k]); return wait[k] ||= (async () => {
    const { GLTFLoader } = await import(LIB), g = await new GLTFLoader().loadAsync(new URL('../data/' + META[k].file[+PHONE], import.meta.url).href), G = {}, T = new Set(), P = {};
    g.scene.traverse(o => { if (o.isMesh) { G[o.name] = o; P[o.name] = plain(o); for (const n of ['map', 'normalMap', 'metalnessMap', 'roughnessMap']) if (o.material[n]) T.add(o.material[n]); } });
    for (const t of T) { t.anisotropy = PHONE ? 2 : 8; if (PHONE && t.image.width > 512) try { const o = t.image, s = t === G.body.material.map ? 1024 : 512; t.image = await createImageBitmap(o, { resizeWidth: s, resizeHeight: s, resizeQuality: 'high' }); o.close?.(); } catch { } }
    const std = m => { const q = m.clone(); q.metalness = q.metalnessMap ? 1 : 0; return q; }, gm = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .05, metalness: 0, transparent: true }), U = k !== 'zaz', vm = U ? vertMat('#fff') : null; gm.userData.col = U ? '#5d6a70' : '#b9c8c4';
    if (U) { const L = P.wheelL, R = P.wheelL.clone().rotateY(Math.PI); P.wheel0 = P.wheel2 = R; P.wheel1 = P.wheel3 = L; }
    return V[k] = { P, gm, drv: driverGeo(), body: c => U ? vertMat(c) : texMat(G.body.material, c), rest: U ? { inner: vm, under: vm } : { under: std(G.under.material), panel: std(G.panel.material) }, lens: farMat(), wheel: U ? vm : std(G.wheel0.material) };
  })().catch(e => { wait[k] = null; console.warn(k + ' modeli yüklənmədi', e); throw e; });
}
const dm = hook(new THREE.MeshLambertMaterial({ vertexColors: true }), 'hzD', () => { });
/** vaz.js fill ilə eyni quruluş: body, skin, inner, driver, wheels */
export function fill(g, k, color, mt) {
  const v = V[k], M = META[k], part = (q, m, c) => { const o = new THREE.Mesh(q, m); o.castShadow = !!c; o.receiveShadow = true; o.shared = true; return o; }, body = part(v.P.body, v.body(color), 1), kids = Object.keys(v.rest).map(n => part(v.P[n], v.rest[n])), drv = part(v.drv, dm), lens = part(v.P.lens, v.lens), glass = part(v.P.glass, glassMat(v.gm, mt.u.tint, mt.u.crk));
  drv.position.set(...M.drv); drv.visible = false; lens.renderOrder = 2; glass.renderOrder = 3; body.add(...kids, drv, lens, glass); g.add(body); g.body = body; g.skin = [body, lens, glass]; g.inner = [...kids, drv, glass]; g.driver = drv; g.uB = body.material.uB;
  g.wheels = M.AX.flatMap((z, a) => [-1, 1].map((s, i) => { const w = part(v.P['wheel' + (a * 2 + i)], v.wheel, 1), p = new THREE.Group(); p.position.set(s * M.WX, M.R, z); p.add(w); g.add(p); return { p, w, front: a === 0 }; }));
}
