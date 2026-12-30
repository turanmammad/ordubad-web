// Realist insanlar: Microsoft Rocketbox modelləri (MIT). Sümük matrisləri teksturadadır, hərəkət şeyderdə hesablanır.
import * as THREE from 'three';
export const ch = [], time = { value: 0 }; let ready = false, turn = 0;
export const ok = () => ready;
const FN = `
attribute vec4 aF;
attribute vec4 aI; attribute vec4 aW; uniform highp sampler2D uB; uniform float uT;
mat4 bM(int b,int r){ vec4 a=texelFetch(uB,ivec2(b*3,r),0),c=texelFetch(uB,ivec2(b*3+1,r),0),d=texelFetch(uB,ivec2(b*3+2,r),0); return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.); }
mat4 skR(int r){ mat4 m=bM(int(aI.x),r)*aW.x; if(aW.y>0.) m+=bM(int(aI.y),r)*aW.y; if(aW.z>0.) m+=bM(int(aI.z),r)*aW.z; if(aW.w>0.) m+=bM(int(aI.w),r)*aW.w; return m; }
mat4 skM(){ float f=mod(aF.w+uT*aF.z,aF.y),a=floor(f),b=mod(a+1.,aF.y); return skR(int(aF.x+a))*(1.-f+a)+skR(int(aF.x+b))*(f-a); }
`;
function patch(m, c, depth) { m.onBeforeCompile = s => { s.uniforms.uB = { value: c.bones }; s.uniforms.uT = time; let v = s.vertexShader.replace('#include <common>', '#include <common>\n' + FN); if (!depth) v = v.replace('#include <beginnormal_vertex>', 'mat4 kM=skM();vec3 objectNormal=normalize(mat3(kM)*normal);'); s.vertexShader = v.replace('#include <begin_vertex>', (depth ? 'mat4 kM=skM();' : '') + 'vec3 transformed=(kM*vec4(position,1.)).xyz;'); }; m.customProgramCacheKey = () => 'ppl' + (depth ? 'd' : 's'); return m; }
const share = g => { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); o.boundingSphere = g.boundingSphere; o.boundingBox = g.boundingBox; return o; };
export async function load(few) {
  try {
    const L = await fetch('data/ppl/list.json').then(r => r.json()), n = few ? 6 : L.length, tl = new THREE.TextureLoader();
    await Promise.all(L.slice(0, n).map(async (q, i) => {
      const [b, map] = await Promise.all([fetch(`data/ppl/p${i}.txt`).then(r => r.text()).then(t => { const q = atob(t), u = new Uint8Array(q.length); for (let k = 0; k < q.length; k++) u[k] = q.charCodeAt(k); return u.buffer; }), tl.loadAsync(`data/ppl/p${i}.webp`)]); map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const [o0, o1, o2, o3, o4, o5, o6, o7] = q.off, N = q.n;
      const src = new Int16Array(b, o0, N * 3), pos = new Float32Array(N * 3); for (let k = 0; k < N * 3; k++) pos[k] = src[k] / 100; const at = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(new Int8Array(b, o1, N * 3), 3, true), uv: new THREE.BufferAttribute(new Uint16Array(b, o2, N * 2), 2, true), aI: new THREE.BufferAttribute(new Uint8Array(b, o3, N * 4), 4), aW: new THREE.BufferAttribute(new Uint8Array(b, o4, N * 4), 4, true) };
      const mk = (o, l) => { const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, o, l), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.4); g.boundingBox = new THREE.Box3(new THREE.Vector3(-.8, 0, -.8), new THREE.Vector3(.8, 1.95, .8)); return g; };
      const h3 = new Uint16Array(b, o7, q.rows * q.nb * 12), bones = new THREE.DataTexture(h3, q.nb * 3, q.rows, THREE.RGBAFormat, THREE.HalfFloatType); bones.needsUpdate = true;
      const c = { hi: mk(o5, q.full), lo: mk(o6, q.low), bones, f: q.f, clip: Object.fromEntries(q.clips.map(([k, s, m, d, v]) => [k, { s, n: m, d, v }])) };
      c.mat = patch(new THREE.MeshStandardMaterial({ map, roughness: .82, metalness: 0, alphaTest: .45, side: THREE.DoubleSide, envMapIntensity: .7 }), c); c.dep = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .45 }), c, 1); ch[i] = c;
    })); ready = true;
  } catch (e) { console.warn('ppl', e); ready = false; }
}
/** hazır izdiham: hər slot bir adam */
export function crowd(scene, cap, seed = 0) {
  const N = ch.length, slot = [], cnt = Array(N).fill(0); for (let i = 0; i < cap; i++) { const k = (i * 7 + seed + (i / N | 0)) % N; slot.push([k, cnt[k]++]); } const col = new THREE.Color();
  const M = ch.map((c, k) => { const g = share(c.lo); const a = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, cnt[k]) * 4), 4); g.setAttribute('aF', a); const m = new THREE.InstancedMesh(g, c.mat, Math.max(1, cnt[k])); m.count = cnt[k]; m.customDepthMaterial = c.dep; m.castShadow = true; m.frustumCulled = false; for (let i = 0; i < cnt[k]; i++) { const v = .82 + ((i * 37 + k * 13) % 10) / 45; m.setColorAt(i, col.setRGB(v, v * .985, v * .96)); m.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); } scene.add(m); return m; });
  return { M, set(i, mx) { const [k, j] = slot[i]; M[k].setMatrixAt(j, mx); }, clip(i, n, ph = 0, sp = 1) { const [k, j] = slot[i], c = ch[k].clip[n], r = n === 'walk' ? sp / c.v * c.n / c.d : c.n / c.d * sp, A = M[k].geometry.attributes.aF; if (A.getX(j) === c.s && Math.abs(A.getZ(j) - r) < .01) return; A.setXYZW(j, c.s, c.n, r, (A.getX(j) === c.s ? A.getW(j) : ph)); A.needsUpdate = true; }, flush() { for (const m of M) m.instanceMatrix.needsUpdate = true; } };
}
const dummy = () => { const o = new THREE.Object3D(); return o; };
/** tək adam; köhnə human() ilə eyni interfeys */
export function person({ clip = 'idle', who, hi } = {}) {
  const k = (who ?? [1, 2, 4, 5, 7, 8, 3, 10, 0][turn++ % 9]) % ch.length, c = ch[k], g = new THREE.Group(), geo = share(hi ? c.hi : c.lo), a = new THREE.InstancedBufferAttribute(new Float32Array(4), 4); geo.setAttribute('aF', a); const m = new THREE.InstancedMesh(geo, c.mat, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.boundingSphere = c.lo.boundingSphere.clone(); m.customDepthMaterial = c.dep; m.castShadow = true; m.receiveShadow = true;
  g.add(dummy(), m); g.L = [dummy(), dummy()]; g.A = [dummy(), dummy()]; g.body = m; let now = '';
  g.clip = (n, ph = Math.random() * 20, sp = 1) => { if (n === now) return; now = n; const q = c.clip[n] || c.clip.idle; a.setXYZW(0, q.s, q.n, q.n / q.d * sp, ph); a.needsUpdate = true; }; g.clip(clip);
  g.drive = (dt, v) => { const n = v > 3.2 ? 'run' : v > .12 ? 'walk' : 'idle', q = c.clip[n]; if (n !== now) { now = n; g.ph = 0; } g.ph = ((g.ph || 0) + dt * (n === 'idle' ? 1 : v / q.v) * q.n / q.d) % q.n; a.setXYZW(0, q.s, q.n, 0, g.ph); a.needsUpdate = true; }; g.step = () => { }; g.real = true; return g;
}
