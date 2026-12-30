// Ayağın altındakı real səth: yaxındakı meşlərə yuxarıdan şüa salınır (plitə, bazar döşəməsi, pilləkən, səki)
import * as THREE from 'three';
const rc = new THREE.Raycaster(), D = new THREE.Vector3(0, -1, 0), O = new THREE.Vector3(), B = new THREE.Sphere(); let scene = null, near = [], at = [1e9, 0], tm = 0;
export const Q = { due: 0 };
export const init = s => { scene = s; };
/** ətrafdakı möhkəm meşlərin siyahısı (adam, maşın, ağac, təkrarlanan xırda şeylər çıxılır) */
export function refresh(x, z, dt) { if (!scene) return; tm -= dt; if (tm > 0 && Math.hypot(x - at[0], z - at[1]) < 25) return; tm = 1.6; at = [x, z]; near = []; const go = o => { if (!o.visible) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) { const g = o.geometry, p = g.attributes.position, m = o.material; if (p && p.count > 3 && !g.attributes.aF && !m.isShaderMaterial && !(m.transparent && m.opacity < .9) && !m.alphaTest && !o.userData.noFoot) { if (!g.boundingSphere) g.computeBoundingSphere(); B.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (B.radius < 1500 && Math.hypot(B.center.x - x, B.center.z - z) < B.radius + 70) near.push(o); } } for (const c of o.children) go(c); }; for (const c of scene.children) go(c); }
/** (x,z)-də y-dən yuxarı ən çox `up` metr olan ən üst səth; yoxdursa null */
export function probe(x, z, y, up = .75) { if (!near.length) return null; rc.set(O.set(x, y + up, z), D); rc.far = up + 1.2; const h = rc.intersectObjects(near, false); return h.length ? h[0].point.y : null; }
