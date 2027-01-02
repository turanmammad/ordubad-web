// Foto materiallar (ambientCG, Poly Haven, CC0): bir tekstura massivində 12 qat; alfa = relyef hündürlüyü (son 4 qatda ölçülmüş hündürlük xəritəsi faylın alt yarısındadır)
import * as THREE from 'three';
import { MOBILE, HI } from './core.js';
export const LAYERS = ['brick', 'stone', 'plaster', 'asphalt', 'dirt', 'grass', 'rock', 'planks', 'torpaq', 'sildirim', 'cinqil', 'qaya'], YENI = 8;
export const uTex = { value: null }, treeTex = { value: null };
export async function loadMats() {
  const n = HI ? 1024 : 512, D = new Uint8Array(n * n * 4 * LAYERS.length), im = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
  const cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d', { willReadFrequently: true });
  const [tr, ...I] = await Promise.all([im('data/tex/tree.webp'), ...LAYERS.map((l, k) => im(`data/tex/${l}${!HI ? '_s.webp' : k < YENI ? '.jpg' : '.webp'}`))]);
  I.forEach((i, k) => { const y = k >= YENI, oxu = b => { y ? g.drawImage(i, 0, b * i.width, i.width, i.width, 0, 0, n, n) : g.drawImage(i, 0, 0, n, n); return g.getImageData(0, 0, n, n).data; }, p = oxu(0), o = k * n * n * 4, h = y ? oxu(1) : null; for (let q = 0; q < p.length; q += 4) p[q + 3] = h ? h[q] : p[q] * .3 + p[q + 1] * .59 + p[q + 2] * .11; D.set(p, o); });
  cv.width = cv.height = 0; const t = new THREE.DataArrayTexture(D, n, n, LAYERS.length); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = HI ? 8 : 4; if (MOBILE) t.onUpdate = () => { t.onUpdate = null; t.image.data = null; }; t.needsUpdate = true; uTex.value = t;
  const w = new THREE.Texture(tr); w.colorSpace = THREE.SRGBColorSpace; w.anisotropy = 4; w.wrapT = THREE.RepeatWrapping; w.needsUpdate = true; treeTex.value = w;
}
/** materialın fraqment koduna əlavə olunur: DT(qat,uv) = orta rəngə bölünmüş detal; BP = relyefdən normal */
export const GL = `
precision highp sampler2DArray; uniform sampler2DArray uTx; vec2 gDh=vec2(0.);
const vec3 AV[12]=vec3[12](vec3(.6,.3706,.201),vec3(.3705,.2879,.1721),vec3(.5579,.4548,.3366),vec3(.1584,.1514,.1378),vec3(.4316,.2465,.1061),vec3(.185,.1843,.0216),vec3(.3441,.2113,.1095),vec3(.3482,.1961,.1015),vec3(.1941,.1206,.0576),vec3(.2127,.0917,.0341),vec3(.2988,.2235,.1512),vec3(.2323,.1455,.0838));
vec4 TX(int l,vec2 u){return texture(uTx,vec3(u,float(l)));}
vec3 DT(int l,vec2 u){return TX(l,u).rgb/AV[l];}
vec4 TD(int l,vec2 u,vec2 a,vec2 b){vec4 t=textureGrad(uTx,vec3(u,float(l)),a,b);t.rgb/=AV[l];return t;} /* budaq içində də düzgün mip */
vec2 DH(int l,vec2 u,float k){float h=TX(l,u).a;return vec2(TX(l,u+dFdx(u)).a-h,TX(l,u+dFdy(u)).a-h)*k;}
vec2 DHG(int l,vec2 u,vec2 a,vec2 b,float k){vec3 p=vec3(u,float(l));float h=textureGrad(uTx,p,a,b).a;return vec2(textureGrad(uTx,p+vec3(a,0.),a,b).a-h,textureGrad(uTx,p+vec3(b,0.),a,b).a-h)*k;}
vec3 BP(vec3 N,vec3 P,vec2 d){vec3 sx=dFdx(P),sy=dFdy(P),R1=cross(sy,N),R2=cross(N,sx);float e=dot(sx,R1);vec3 g=sign(e)*(d.x*R1+d.y*R2);return normalize(abs(e)*N-g);}
`;
export const useTex = (s, bump = true) => { s.uniforms.uTx = uTex; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GL); if (bump) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=BP(normal,-vViewPosition,gDh);'); };
