// «Xəta bildir»: oyunun həmin anki kadrı + mətn + texniki məlumat. Server ünvanı boşdursa paylaşır və ya faylı endirir
export const URL_ = 'https://ordubad-oyun.turanmammad.workers.dev/xeta';
const $ = s => document.querySelector(s), errs = [];
/** son 5 JS xətası; ardıcıl təkrar (kadr dövrəsində) bir sətirdə sayılır */
function qeyd(m, yer) {
  const s = (String(m).split('\n')[0] + (yer ? ' @ ' + yer : '')).replace(/https?:\/\/[^\s/]+\//g, '').slice(0, 220), l = errs[errs.length - 1];
  if (l && l.s === s) { l.n++; return; } errs.push({ s, n: 1 }); if (errs.length > 5) errs.shift();
}
addEventListener('error', e => qeyd(e.message, e.filename && `${e.filename.split('?')[0]}:${e.lineno}`));
addEventListener('unhandledrejection', e => qeyd(e.reason?.message || e.reason, (e.reason?.stack || '').match(/[\w.-]+\.js:\d+/)?.[0]));
export const xetalar = () => errs.map(e => e.n > 1 ? `${e.s} ×${e.n}` : e.s);

/** render()-dən dərhal sonra, həmin tapşırıqda çağırılmalıdır (preserveDrawingBuffer: false). Kanvas müvəqqətidir, sonra boşaldılır */
export function kadr(gl) {
  const k = Math.min(1, 1280 / Math.max(gl.width, gl.height)), c = document.createElement('canvas'); c.width = Math.round(gl.width * k); c.height = Math.round(gl.height * k);
  const g = c.getContext('2d', { alpha: false }); g.imageSmoothingQuality = 'high'; g.drawImage(gl, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(b => { c.width = c.height = 0; r(b); }, 'image/jpeg', .8));
}

/** Nəticə: ok (server qəbul etdi) · yox (alınmadı) · pay (paylaşma pəncərəsinə verildi) · legv (paylaşma bağlandı) · kopya / endi (fayl endirildi, mətn kopyalandı / kopyalanmadı) · bos (şəkil də, kopya da alınmadı) */
export async function gonder(text, info, shot, url = URL_) {
  const js = JSON.stringify(info);
  if (url) {
    const f = new FormData(), ab = new AbortController(), t = setTimeout(() => ab.abort(), 20000); f.append('text', text); f.append('info', js); if (shot) f.append('shot', shot, 'xeta.jpg');
    try { return (await fetch(url, { method: 'POST', body: f, signal: ab.signal, credentials: 'omit' })).ok ? 'ok' : 'yox'; } catch { return 'yox'; } finally { clearTimeout(t); }
  }
  const tam = text + '\n\n' + js, files = shot ? [new File([shot], 'naxcivan-xeta.jpg', { type: 'image/jpeg' })] : null;
  if (files && navigator.canShare?.({ files })) try { await navigator.share({ files, text: tam }); return 'pay'; } catch (e) { if (e.name === 'AbortError') return 'legv'; }
  let kop = true; try { await navigator.clipboard.writeText(tam); } catch { kop = false; }
  if (!shot) return kop ? 'metn' : 'bos';
  const a = document.createElement('a'), u = URL.createObjectURL(shot); a.href = u; a.download = 'naxcivan-xeta.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000); return kop ? 'kopya' : 'endi';
}

/* panel: hər açılış yeni nömrə alır ki, gec gələn cavab başqa bildirişin üstünə yazılmasın */
let no = 0, shot = null, src = '', info = null, gedir = false;
const mesaj = s => { $('#xmsg').textContent = s; };
export function hazirla(gl, i, L) {
  const n = ++no; info = i; shot = null; mesaj(''); $('#ximg').hidden = true;
  const p = gl ? kadr(gl) : Promise.resolve(null); p.then(b => { if (n !== no) return; shot = b; if (!b) { mesaj(L.xSekil); return; } src = URL.createObjectURL(b); $('#ximg').src = src; $('#ximg').hidden = false; });
}
export function bagla() { no++; shot = info = null; $('#ximg').removeAttribute('src'); $('#ximg').hidden = true; if (src) URL.revokeObjectURL(src); src = ''; }
export async function yolla(L, toast) {
  const e = $('#xtxt'), text = e.value.trim(); if (gedir) return; if (!text) { mesaj(L.xBos); e.focus(); return; }
  const n = no, b = $('#xgo'); gedir = b.disabled = true; mesaj(URL_ ? L.xGedir : '');
  let r = 'yox'; try { r = await gonder(text, info, shot); } finally { gedir = b.disabled = false; }
  if (r === 'ok' && e.value.trim() === text) e.value = ''; const s = L.xNet[r]; if (n === no) mesaj(s); else toast(s);
}
