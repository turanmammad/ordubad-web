// HDR son emal: SSAO, bloom, günəş şüaları, ton və rəng qradasiyası
import * as THREE from 'three';
import { env } from './world.js';
import { MOBILE } from './core.js';
const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)).setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2))), sc = new THREE.Scene(), oc = new THREE.OrthographicCamera(); quad.frustumCulled = false; sc.add(quad);
const V = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (f, u) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: 'in vec3 position;in vec2 uv;out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;in vec2 vUv;out vec4 o;\n' + f, uniforms: u }); void V;
const T = () => ({ value: null }), F = v => ({ value: v });
const ao = mk(`uniform sampler2D tD;uniform vec2 px;uniform float n,f;uniform mat4 iP;uniform float asp,tf;
  float z(vec2 u){float d=texture(tD,(floor(u/px)+.5)*px).r;return n*f/(f-d*(f-n));}
  vec3 P(vec2 u){u=(floor(u/px)+.5)*px;float q=z(u);return vec3((u*2.-1.)*vec2(tf*asp,tf)*q,-q);}
  float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec2 c0=(floor(vUv/px)+.5)*px;float q=z(c0);if(q>420.||q<1.){o=vec4(1.);return;}vec3 p=P(c0);vec3 dx=P(c0+vec2(px.x,0.))-p,dy=P(c0+vec2(0.,px.y))-p,dx2=p-P(c0-vec2(px.x,0.)),dy2=p-P(c0-vec2(0.,px.y));if(abs(dx2.z)<abs(dx.z))dx=dx2;if(abs(dy2.z)<abs(dy.z))dy=dy2;vec3 N=normalize(cross(dx,dy));
  float R=mix(.9,5.,clamp(q/160.,0.,1.)),r=R/(tf*q)*.5,a=0.,g=h(gl_FragCoord.xy)*6.283;r=clamp(r,px.y*3.,.12);
  for(int i=0;i<12;i++){float t=(float(i)+.5)/12.,b=float(i)*2.4+g;vec2 u=c0+vec2(cos(b)/asp,sin(b))*r*sqrt(t);vec3 v=P(u)-p;float l=length(v);a+=max(0.,dot(N,v)/(l+.001)-.12)*smoothstep(R*1.6,R*.3,l);}
  o=vec4(mix(clamp(1.-a/12.*2.3,0.,1.),1.,smoothstep(220.,420.,q)));}`, { tD: T(), px: F(new THREE.Vector2()), n: F(1), f: F(1), iP: F(new THREE.Matrix4()), asp: F(1), tf: F(1) });
const down = mk(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec3 s=min(texture(t,vUv+vec2(i,j)*px).rgb,vec3(24.));c+=s*(i==0?2.:1.)*(j==0?2.:1.);}c/=16.;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);}o=vec4(c,1.);}`, { t: T(), px: F(new THREE.Vector2()), th: F(0) });
const up = mk(`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture(t,vUv+vec2(i,j)*px).rgb*(i==0?2.:1.)*(j==0?2.:1.);o=vec4(texture(b,vUv).rgb+c/16.,1.);}`, { t: T(), b: T(), px: F(new THREE.Vector2()) });
const fin = mk(`uniform sampler2D t,b,a;uniform vec2 px,sun;uniform float bl,rays,ni,gold,tm,mb,aoK;uniform vec3 sc;
  vec3 aces(vec3 v){v*=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*mat3(1.);vec3 x=v*(v+.0245786)-.000090537,y=v*(.983729*v+.432951)+.238081;v=x/y;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
  void main(){vec3 c=texture(t,vUv).rgb;if(mb>.001){vec2 dv=vUv-.5;vec3 s=c;for(int i=1;i<7;i++)s+=texture(t,vUv-dv*mb*float(i)*.007).rgb;c=mix(c,s/7.,smoothstep(.1,.45,length(dv)));}if(aoK>0.){float ao=0.,w=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){ao+=texture(a,vUv+vec2(i,j)*px*2.).r;w+=1.;}ao/=w;c*=mix(vec3(1.),mix(vec3(.34,.36,.44),vec3(1.),ao),.92);}
  vec3 B=texture(b,vUv).rgb;c+=B*bl;
  if(rays>0.){vec2 d=(sun-vUv)/22.,u=vUv;float g=0.,k=1.;for(int i=0;i<22;i++){u+=d;vec3 s=texture(b,clamp(u,0.,1.)).rgb;g+=dot(s,vec3(.33))*k;k*=.94;}c+=sc*g*rays*.006;}
  c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*(c*(1.08+.62*ni)/.6);vec3 x=c*(c+.0245786)-.000090537,y=c*(.983729*c+.432951)+.238081;c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(x/y),0.,1.);
  c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.17+.03*gold);vec3 sh=vec3(.985,1.,1.03),hi=mix(vec3(1.015,1.,.975),vec3(1.05,1.,.93),gold);c*=mix(sh,hi,smoothstep(.15,.8,l));c=mix(c,c*c*(3.-2.*c),.26-.2*ni);
  float v=length((vUv-.5)*vec2(1.05,.95));c*=1.-smoothstep(.42,.98,v)*(.32-.14*ni);c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+tm,vec2(.06711056,.00583715))))-.5)/170.;o=vec4(c,1.);}`, { t: T(), b: T(), a: T(), px: F(new THREE.Vector2()), sun: F(new THREE.Vector2()), bl: F(.1), rays: F(0), ni: F(0), gold: F(0), tm: F(0), mb: F(0), aoK: F(0), sc: F(new THREE.Vector3()) });
fin.fragmentShader = fin.fragmentShader.replace(/  vec3 aces[^\n]*\n/, '');
let main, aoT, chain = [], W = 0, H = 0; export const cfg = { on: true, ao: !MOBILE, mb: 0, k: 1 };
const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
export function size(ren) {
  const s = ren.getDrawingBufferSize(new THREE.Vector2()).multiplyScalar(cfg.k).round(); if (s.x === W && s.y === H && main) return; W = s.x; H = s.y; main?.dispose(); aoT?.dispose(); chain.forEach(c => c.forEach(t => t.dispose())); const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  main = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: true, samples: MOBILE ? 2 : 4 }); main.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); aoT = new THREE.WebGLRenderTarget(W >> 1, H >> 1, { ...o, type: THREE.UnsignedByteType }); chain = []; let w = W, h = H; for (let i = 0; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); chain.push([new THREE.WebGLRenderTarget(w, h, o), new THREE.WebGLRenderTarget(w, h, o)]); }
}
/** şeyderləri əvvəlcədən hazırla: variant render hədəfindən asılıdır, ona görə `main` qoşulu ikən qurulur */
export function warm(ren, o, cam, scene) {
  const old = ren.getRenderTarget(); if (cfg.on) { size(ren); ren.setRenderTarget(main); } let p; try { p = ren.compileAsync(o, cam, scene); } catch { } ren.setRenderTarget(old); return Promise.resolve(p).then(() => { for (const q of ren.info.programs) q.getUniforms(); }).catch(() => { });
}
const S = new THREE.Vector3();
function pass(ren, m, t) { quad.material = m; ren.setRenderTarget(t); ren.render(sc, oc); }
export function render(ren, scene, cam, gold) {
  if (!cfg.on) { ren.setRenderTarget(null); ren.render(scene, cam); return; } size(ren); ren.setRenderTarget(main); ren.render(scene, cam); const info = { calls: ren.info.render.calls, tris: ren.info.render.triangles }; render.info = info;
  const sh = ren.shadowMap.autoUpdate; ren.shadowMap.autoUpdate = false;
  if (cfg.ao) { const u = ao.uniforms; u.tD.value = main.depthTexture; u.px.value.set(1 / W, 1 / H); u.n.value = cam.near; u.f.value = cam.far; u.asp.value = cam.aspect; u.tf.value = Math.tan(cam.fov * Math.PI / 360); pass(ren, ao, aoT); }
  let src = main.texture, w = W, h = H; chain.forEach(([d], i) => { down.uniforms.t.value = src; down.uniforms.px.value.set(1 / w, 1 / h); down.uniforms.th.value = i ? 0 : .95; pass(ren, down, d); src = d.texture; w = d.width; h = d.height; });
  for (let i = chain.length - 2; i >= 0; i--) { up.uniforms.t.value = i === chain.length - 2 ? chain[i + 1][0].texture : chain[i + 1][1].texture; up.uniforms.b.value = chain[i][0].texture; up.uniforms.px.value.set(1 / chain[i + 1][0].width, 1 / chain[i + 1][0].height); pass(ren, up, chain[i][1]); }
  const f = fin.uniforms; f.t.value = main.texture; f.b.value = chain[0][1].texture; f.a.value = cfg.ao ? aoT.texture : white; f.aoK.value = cfg.ao ? 1 : 0; f.px.value.set(1 / W, 1 / H); f.bl.value = .055 + env.night.value * .09; f.gold.value = gold; f.ni.value = scene.fog ? env.night.value : 0; f.tm.value = (f.tm.value + 1.7) % 60; f.mb.value = MOBILE ? 0 : cfg.mb; S.copy(env.sun.value).multiplyScalar(1e4).add(cam.position).project(cam); const vis = S.z < 1 && env.sun.value.y > -.02 ? Math.max(0, 1 - Math.hypot(S.x, S.y) * .55) : 0; f.sun.value.set(S.x * .5 + .5, S.y * .5 + .5); f.rays.value = MOBILE ? 0 : vis; f.sc.value.set(env.sunCol.value.r, env.sunCol.value.g, env.sunCol.value.b);
  pass(ren, fin, null); ren.shadowMap.autoUpdate = sh;
}
