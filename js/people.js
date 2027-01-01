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
/* Modellər (hərəsi ≈400 KB) giriş ekranını gözlətmir: load() yalnız siyahını oxuyub boş qəliblər qurur (ok() doğrudur, adamlar adi qaydada yaradılır),
   arxa() faylları fonda gətirib həmin qəliblərə doldurur. Dolmamış modelin meşi 0 qatındadır: nə çəkilir, nə kölgə salır, nə də buferi göndərilir */
const mesh = (m, c) => { if (c.w) { m.layers.mask = 0; c.w.push(m); } return m; }, raf = () => new Promise(r => { const t = setTimeout(r, 120); requestAnimationFrame(() => { clearTimeout(t); r(); }); });
export async function load(few) {
  try {
    const L = await fetch('data/ppl/list.json').then(r => r.json());
    L.slice(0, few ? 6 : L.length).forEach((q, i) => {
      const map = new THREE.Texture(); map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const B = (T, n, z) => new THREE.BufferAttribute(new T(0), n, z), at = { position: B(Float32Array, 3), normal: B(Int8Array, 3, true), uv: B(Uint16Array, 2, true), aI: B(Uint8Array, 4), aW: B(Uint8Array, 4, true) };
      const mk = () => { const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(B(Uint16Array, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.4); g.boundingBox = new THREE.Box3(new THREE.Vector3(-.8, 0, -.8), new THREE.Vector3(.8, 1.95, .8)); return g; };
      const bones = new THREE.DataTexture(null, q.nb * 3, q.rows, THREE.RGBAFormat, THREE.HalfFloatType), c = { q, at, map, bones, w: [], hi: mk(), lo: mk(), f: q.f, clip: Object.fromEntries(q.clips.map(([k, s, m, d, v]) => [k, { s, n: m, d, v }])) };
      c.mat = patch(new THREE.MeshStandardMaterial({ map, roughness: .82, metalness: 0, alphaTest: .45, side: THREE.DoubleSide, envMapIntensity: .7 }), c); c.dep = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .45 }), c, 1); ch[i] = c;
    }); ready = ch.length > 0;
  } catch (e) { console.warn('ppl', e); ready = false; }
}
const sekil = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); const b = await r.blob(); try { return await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); return i; } };
let sira = Promise.resolve();
async function getir(c, i, ren) {
  const [b, im] = await Promise.all([fetch(`data/ppl/p${i}.txt`).then(r => { if (!r.ok) throw new Error('p' + i); return r.text(); }).then(t => { const q = atob(t), u = new Uint8Array(q.length); for (let k = 0; k < q.length; k++) u[k] = q.charCodeAt(k); return u.buffer; }), sekil(`data/ppl/p${i}.webp`)]);
  const { q, at } = c, [o0, o1, o2, o3, o4, o5, o6, o7] = q.off, N = q.n, put = (a, A) => { a.array = A; a.count = A.length / a.itemSize; a.needsUpdate = true; };
  /* hər kadrda bir modelin bir hissəsi GPU-ya gedir ki, oyunda dayanma olmasın */
  await (sira = sira.then(async () => {
    await raf(); const src = new Int16Array(b, o0, N * 3), pos = new Float32Array(N * 3); for (let k = 0; k < N * 3; k++) pos[k] = src[k] / 100;
    put(at.position, pos); put(at.normal, new Int8Array(b, o1, N * 3)); put(at.uv, new Uint16Array(b, o2, N * 2)); put(at.aI, new Uint8Array(b, o3, N * 4)); put(at.aW, new Uint8Array(b, o4, N * 4)); put(c.hi.index, new Uint16Array(b, o5, q.full)); put(c.lo.index, new Uint16Array(b, o6, q.low));
    c.bones.image.data = new Uint16Array(b, o7, q.rows * q.nb * 12); c.bones.needsUpdate = true; ren?.initTexture(c.bones); await raf(); c.map.image = im; c.map.needsUpdate = true; ren?.initTexture(c.map); await raf(); for (const m of c.w) m.layers.mask = 1; c.w = null;
  }));
}
let hami = null;
/** modelləri fonda gətirir (əvvəl oyunçununku); hamısı yerində olanda yerinə yetir. Alınmayan sonra təkrar yoxlanır */
export const arxa = ren => hami ||= (async () => { let todo = ch.map((_, i) => i); for (let n = 0; todo.length && n < 20; n++) { if (n) await new Promise(r => setTimeout(r, Math.min(30, 2 * n) * 1000)); const bad = [], it = todo.values(); await Promise.all([0, 1, 2].map(async () => { for (const i of it) try { await getir(ch[i], i, ren); } catch (e) { bad.push(i); } })); todo = bad; } })();
/** hazır izdiham: hər slot bir adam. Matrislər ayrıca saxlanır, hər kadrda yalnız görünən və kölgəsi düşən adamlar GPU buferinə sıxılır */
export const crowds = [];
export function crowd(scene, cap, seed = 0) {
  const N = ch.length, slot = [], by = ch.map(() => []); for (let i = 0; i < cap; i++) { const k = (i * 7 + seed + (i / N | 0)) % N; slot.push([k, by[k].length]); by[k].push(i); }
  const X = new Float32Array(cap * 16), F = new Float32Array(cap * 4), V = new Float32Array(cap); for (let i = 0; i < cap; i++) { const [k, j] = slot[i]; V[i] = .82 + ((j * 37 + k * 13) % 10) / 45; }
  const dyn = (n, s) => new THREE.InstancedBufferAttribute(new Float32Array(n * s), s).setUsage(THREE.DynamicDrawUsage);
  const M = ch.map((c, k) => { const n = Math.max(1, by[k].length), g = share(c.lo); g.setAttribute('aF', dyn(n, 4)); const m = new THREE.InstancedMesh(g, c.mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor = dyn(n, 3); m.count = 0; m.customDepthMaterial = c.dep; m.castShadow = true; m.frustumCulled = false; let all = 0; m.onBeforeShadow = () => { all = m.count; m.count = m.userData.sh; }; m.onAfterShadow = () => { m.count = all; }; m.userData.sh = 0; scene.add(m); return mesh(m, c); });
  const api = { M, set(i, mx) { mx.toArray(X, i * 16); }, clip(i, n, ph = 0, sp = 1) { const c = ch[slot[i][0]].clip[n], r = n === 'walk' ? sp / c.v * c.n / c.d : c.n / c.d * sp, o = i * 4; if (F[o] === c.s && Math.abs(F[o + 2] - r) < .01) return; if (F[o] !== c.s) F[o + 3] = ph; F[o] = c.s; F[o + 1] = c.n; F[o + 2] = r; }, flush() { },
    /** see(x,y,z,r): kadrdadır; sh(x,y,z,r): kölgə qutusundadır. Kölgə salanlar buferin əvvəlinə yazılır */
    cut(see, sh) { for (let k = 0; k < N; k++) { const m = M[k]; if (!m.visible) continue; const A = m.instanceMatrix.array, B = m.geometry.attributes.aF.array, C = m.instanceColor.array; let n = 0; for (let pass = 0; pass < 2; pass++) { for (const i of by[k]) { const o = i * 16; if (X[o + 5] === 0) continue; const x = X[o + 12], y = X[o + 13] + .9, z = X[o + 14], s = sh(x, y, z, 1.4); if (pass ? s || !see(x, y, z, 1.4) : !s) continue; for (let q = 0; q < 16; q++) A[n * 16 + q] = X[o + q]; for (let q = 0; q < 4; q++) B[n * 4 + q] = F[i * 4 + q]; C[n * 3] = V[i]; C[n * 3 + 1] = V[i] * .985; C[n * 3 + 2] = V[i] * .96; n++; } if (!pass) m.userData.sh = n; } m.count = n; if (!n) continue; for (const [a, w] of [[m.instanceMatrix, 16], [m.geometry.attributes.aF, 4], [m.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * w); a.needsUpdate = true; } } } };
  crowds.push(api); return api;
}
const dummy = () => { const o = new THREE.Object3D(); return o; };
/** tək adam; köhnə human() ilə eyni interfeys */
export function person({ clip = 'idle', who, hi } = {}) {
  const k = (who ?? [1, 2, 4, 5, 7, 8, 3, 10, 0][turn++ % 9]) % ch.length, c = ch[k], g = new THREE.Group(), geo = share(hi ? c.hi : c.lo), a = new THREE.InstancedBufferAttribute(new Float32Array(4), 4); geo.setAttribute('aF', a); const m = new THREE.InstancedMesh(geo, c.mat, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.boundingSphere = c.lo.boundingSphere.clone(); m.customDepthMaterial = c.dep; m.castShadow = true; m.receiveShadow = true; mesh(m, c);
  g.add(dummy(), m); g.L = [dummy(), dummy()]; g.A = [dummy(), dummy()]; g.body = m; let now = '';
  g.clip = (n, ph = Math.random() * 20, sp = 1) => { if (n === now) return; now = n; const q = c.clip[n] || c.clip.idle; a.setXYZW(0, q.s, q.n, q.n / q.d * sp, ph); a.needsUpdate = true; }; g.clip(clip);
  g.drive = (dt, v) => { const n = v > 3.2 ? 'run' : v > .12 ? 'walk' : 'idle', q = c.clip[n]; if (n !== now) { now = n; g.ph = 0; } g.ph = ((g.ph || 0) + dt * (n === 'idle' ? 1 : v / q.v) * q.n / q.d) % q.n; a.setXYZW(0, q.s, q.n, 0, g.ph); a.needsUpdate = true; }; g.step = () => { }; g.real = true; return g;
}
