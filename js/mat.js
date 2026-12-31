// Foto materiallar (ambientCG, Poly Haven, CC0): bir tekstura massivində 8 qat; alfa = relyef hündürlüyü
import * as THREE from 'three';
import { MOBILE } from './core.js';
export const LAYERS = ['brick', 'stone', 'plaster', 'asphalt', 'dirt', 'grass', 'rock', 'planks'];
export const uTex = { value: null }, treeTex = { value: null };
export async function loadMats() {
  const n = MOBILE ? 512 : 1024, D = new Uint8Array(n * n * 4 * 8), im = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
  const cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d', { willReadFrequently: true });
  const [tr, ...I] = await Promise.all([im('data/tex/tree.webp'), ...LAYERS.map(l => im(`data/tex/${l}${MOBILE ? '_s.webp' : '.jpg'}`))]);
  I.forEach((i, k) => { g.drawImage(i, 0, 0, n, n); const p = g.getImageData(0, 0, n, n).data, o = k * n * n * 4; for (let q = 0; q < p.length; q += 4) p[q + 3] = p[q] * .3 + p[q + 1] * .59 + p[q + 2] * .11; D.set(p, o); });
  cv.width = cv.height = 0; const t = new THREE.DataArrayTexture(D, n, n, 8); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = MOBILE ? 4 : 8; if (MOBILE) t.onUpdate = () => { t.onUpdate = null; t.image.data = null; }; t.needsUpdate = true; uTex.value = t;
  const w = new THREE.Texture(tr); w.colorSpace = THREE.SRGBColorSpace; w.anisotropy = 4; w.wrapT = THREE.RepeatWrapping; w.needsUpdate = true; treeTex.value = w;
}
/** materialın fraqment koduna əlavə olunur: DT(qat,uv) = orta rəngə bölünmüş detal; BP = relyefdən normal */
export const GL = `
precision highp sampler2DArray; uniform sampler2DArray uTx; vec2 gDh=vec2(0.);
const vec3 AV[8]=vec3[8](vec3(.6,.3706,.201),vec3(.3705,.2879,.1721),vec3(.5579,.4548,.3366),vec3(.1584,.1514,.1378),vec3(.4316,.2465,.1061),vec3(.185,.1843,.0216),vec3(.3441,.2113,.1095),vec3(.3482,.1961,.1015));
vec4 TX(int l,vec2 u){return texture(uTx,vec3(u,float(l)));}
vec3 DT(int l,vec2 u){return TX(l,u).rgb/AV[l];}
vec2 DH(int l,vec2 u,float k){float h=TX(l,u).a;return vec2(TX(l,u+dFdx(u)).a-h,TX(l,u+dFdy(u)).a-h)*k;}
vec3 BP(vec3 N,vec3 P,vec2 d){vec3 sx=dFdx(P),sy=dFdy(P),R1=cross(sy,N),R2=cross(N,sx);float e=dot(sx,R1);vec3 g=sign(e)*(d.x*R1+d.y*R2);return normalize(abs(e)*N-g);}
`;
export const useTex = (s, bump = true) => { s.uniforms.uTx = uTex; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GL); if (bump) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=BP(normal,-vViewPosition,gDh);'); };
