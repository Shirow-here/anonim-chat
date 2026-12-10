// SHIROW v9.1 - app.js - FULL - TINGGAL COPY PASTE
// Call WA-style + Dynamic Island + Video nyambung + Foto profil keliatan temen + Anti spam sinyal
// Dock V8.3 tetap, tidak diubah. Semua ikon tetap SVG.
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
let TOKEN = localStorage.getItem('shirow_token') || '';
let ME = null;
try { ME = JSON.parse(localStorage.getItem('shirow_user') || 'null'); } catch (e) { ME = null; }
if (!ME) { ME = { id: 'guest-' + Date.now(), username: 'Anonim-' + Math.floor(Math.random() * 9000 + 1000), role: 'guest' }; localStorage.setItem('shirow_user', JSON.stringify(ME)); }
let CURRENT_CHAT = 0;
let CURRENT_FILTER = 'all';
let CURRENT_MODE = 'cepat';
let THEME = localStorage.getItem('shirow_theme') || 'dark';
let VOICE_TIMER = null;
let VOICE_SEC = 0;
let CALL_TIMER = null;
let CALL_SEC = 0;
let WAIT_TIMER = null;
let WAIT_SEC = 0;
let POLL_TIMER = null;
let MY_QUEUE_ID = null;
let PILL_X = 0;
let PILL_TARGET = 0;
let PILL_RAF = null;
let CHATS = [];
try { CHATS = JSON.parse(localStorage.getItem('shirow_chats') || '[]'); } catch (e) { CHATS = []; }
let CONTACTS = [];
try { CONTACTS = JSON.parse(localStorage.getItem('shirow_contacts') || '[]'); } catch (e) { CONTACTS = []; }
let ONLINE = [];
let PENDING_OFFER = null;
let PENDING_ICE = [];
let ENDING_CALL = false;
let IS_MUTED = false;
let IS_SPEAKER = false;
const STICKERS = [
  '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="black" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>',
  '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="black" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/><path d="M8 8l1 1M16 8l-1 1"/></svg>',
  '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="black" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><path d="M9 9h.01M15 9h.01"/></svg>',
  '<svg viewBox="0 0 24 24" width="36" height="36" fill="#ff3b30"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="black" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="black" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
  '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="black" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 15h8M9 9h.01M15 9h.01"/></svg>',
  '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="black" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
  '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="black" stroke-width="2"><path d="M14 9V5l7 7-7 7v-4c-5 0-8.5 1.6-11 5 1-5 4-10 11-11z"/></svg>',
  '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="black" stroke-width="2"><circle cx="12" cy="8" r="7"/><path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12"/></svg>'
];
const MODE_INFO = {
  cepat: 'Mode Cepat: Cocokin sama siapa aja yang lagi online, paling cepet ketemu. Cocok buat yang mainnya masih dikit.',
  santai: 'Mode Santai: Cocokin pelan-pelan, ngobrol nyantai tanpa buru-buru.',
  curhat: 'Mode Curhat: Cocokin sama yang lagi pengen dengerin curhat malam ini.'
};
async function api(path, opt, needAuth) {
  opt = opt || {};
  opt.headers = opt.headers || {};
  opt.headers['Content-Type'] = 'application/json';
  if (needAuth && TOKEN) opt.headers['Authorization'] = 'Bearer ' + TOKEN;
  try { const r = await fetch(path, opt); const j = await r.json().catch(() => ({})); return j; } catch (e) { return { ok: false, error: 'network' }; }
}
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 2800);
}
function fmtTime(sec) {
  const m = Math.floor(sec / 60); const s = sec % 60;
  return (m < 10 ? '0' + m : '' + m) + ':' + (s < 10 ? '0' + s : '' + s);
}
function applyTheme() { document.body.setAttribute('data-theme', THEME); const sel = $('#themeSelect'); if (sel) sel.value = THEME; }
function saveChats() { try { localStorage.setItem('shirow_chats', JSON.stringify(CHATS)); } catch (e) { CHATS.forEach(c => { if (c.msgs.length > 40) c.msgs = c.msgs.slice(-40); }); try { localStorage.setItem('shirow_chats', JSON.stringify(CHATS)); } catch (e2) {} } }
function saveContacts() { localStorage.setItem('shirow_contacts', JSON.stringify(CONTACTS)); }
function isAdmin() { return ME && (ME.username === 'shirow_on' || ME.role === 'admin'); }
function myPhoto() { return localStorage.getItem('shirow_photo_' + ME.username) || localStorage.getItem('shirow_photo_guest') || ''; }
function friendPhoto(name) { const c = CHATS.find(x => x.name === name); return c && c.photo ? c.photo : ''; }
function setFriendPhoto(name, photo) {
  let c = CHATS.find(x => x.name === name);
  if (!c) { CHATS.unshift({ name: name, last: '', unread: 0, type: 'anonim', msgs: [], photo: photo }); }
  else c.photo = photo;
  saveChats(); renderChats(''); applyFriendPhotoToUI(name);
}
function applyFriendPhotoToUI(name) {
  const photo = friendPhoto(name); if (!photo) return;
  const chatPhoto = $('#chatAvatarPhoto'); const chatAv = $('#chatAvatar');
  if (chatPhoto && $('#chatTitle') && $('#chatTitle').textContent === name) { chatPhoto.src = photo; chatPhoto.classList.remove('hidden'); if (chatAv) chatAv.classList.add('hidden'); }
  const callPhoto = $('#callPhoto'); if (callPhoto) { callPhoto.src = photo; callPhoto.classList.remove('hidden'); }
  const islandPhoto = $('#callIslandPhoto'); const islandAv = $('#callIslandAvatar');
  if (islandPhoto && $('#callIslandName') && $('#callIslandName').textContent === name) { islandPhoto.src = photo; islandPhoto.classList.remove('hidden'); if (islandAv) islandAv.classList.add('hidden'); }
}
function sendMyProfileTo(name) {
  const photo = myPhoto(); if (!photo || !name) return;
  api('/api/chat/send', { method: 'POST', body: JSON.stringify({ from: ME.username, to: name, text: '__PROFILE__' + photo }) });
}
// DOCK - SAMA PERSIS V8.3, TIDAK DIUBAH
function pillSetX(x, instant) {
  const pill = $('#dockPill'); if (!pill) return;
  PILL_TARGET = x; PILL_X = x;
  if (instant) pill.classList.add('dragging');
  else pill.classList.remove('dragging');
  pill.style.transform = 'translateX(' + x + 'px)';
}
function pillToIndex(idx, instant) {
  const dock = $('#dockNav'); const pill = $('#dockPill'); const items = Array.from($$('.dock-item'));
  if (!dock || !pill || !items[idx]) return;
  const dockRect = dock.getBoundingClientRect(); const itemRect = items[idx].getBoundingClientRect();
  pillSetX(itemRect.left - dockRect.left + (itemRect.width - pill.offsetWidth) / 2, instant);
}
function initDockMagnify() {
  const dock = $('#dockNav'); const pill = $('#dockPill'); if (!dock || !pill) return;
  let isDragging = false; let didDrag = false; let dragStartX = 0; let lastClientX = 0; let lastMoveTime = 0; let velocity = 0;
  setTimeout(() => { pillToIndex(0, true); }, 80);
  window.addEventListener('resize', () => { const items = Array.from($$('.dock-item')); let idx = 0; items.forEach((el, i) => { if (el.classList.contains('active')) idx = i; }); pillToIndex(idx, true); });
  dock.addEventListener('pointerdown', (e) => { isDragging = true; didDrag = false; dragStartX = e.clientX; lastClientX = e.clientX; lastMoveTime = Date.now(); velocity = 0; pill.classList.add('dragging'); });
  dock.addEventListener('pointermove', (e) => {
    if (!isDragging) return; const now = Date.now(); const dt = Math.max(1, now - lastMoveTime);
    velocity = (e.clientX - lastClientX) / dt; lastClientX = e.clientX; lastMoveTime = now;
    if (Math.abs(e.clientX - dragStartX) > 6) didDrag = true; if (!didDrag) return;
    const dockRect = dock.getBoundingClientRect(); let x = e.clientX - dockRect.left - pill.offsetWidth / 2;
    x = Math.max(4, Math.min(x, dockRect.width - pill.offsetWidth - 4)); PILL_X = x; PILL_TARGET = x; pill.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
  });
  const finishDrag = (clientX) => {
    if (!isDragging) return; isDragging = false; pill.classList.remove('dragging'); if (!didDrag) return;
    const items = Array.from($$('.dock-item')); let targetX = clientX; if (Math.abs(velocity) > 0.35) targetX = clientX + velocity * 90;
    let best = 0; let bestDist = Infinity;
    for (let i = 0; i < items.length; i++) { const r = items[i].getBoundingClientRect(); const d = Math.abs(targetX - (r.left + r.width / 2)); if (d < bestDist) { bestDist = d; best = i; } }
    pillToIndex(best, false); const k = items[best] ? items[best].getAttribute('data-nav') : null;
    if (k) { items.forEach((el, ii) => { el.classList.toggle('active', ii === best); }); setTimeout(() => showView(k, true), 180); setTimeout(() => pillToIndex(best, false), 200); }
  };
  dock.addEventListener('pointerup', (e) => { finishDrag(e.clientX); });
  dock.addEventListener('pointercancel', () => { finishDrag(lastClientX); });
  $$('.dock-item').forEach((item, idx) => {
    item.addEventListener('click', (e) => {
      if (didDrag) return; e.stopPropagation(); const k = item.getAttribute('data-nav'); if (!k) return;
      pillToIndex(idx, false); $$('.dock-item').forEach((el, ii) => { el.classList.toggle('active', ii === idx); });
      showView(k, true); setTimeout(() => pillToIndex(idx, false), 120);
    });
  });
}
function showView(name, fromPill) {
  $$('.view').forEach((v) => { v.classList.remove('active'); v.classList.add('hidden'); });
  const target = $('#view-' + name); if (target) { target.classList.remove('hidden'); target.classList.add('active'); }
  const titleMap = { chat: 'Chat', discover: 'Temukan', contacts: 'Kontak', profile: 'Profil', settings: 'Setting', room: 'Chat', auth: 'Akun' };
  const brandBig = $('#brandBig'); if (brandBig) brandBig.textContent = titleMap[name] || 'Chat';
  $$('.dock-item').forEach((d) => { d.classList.toggle('active', d.getAttribute('data-nav') === name); });
  if (!fromPill) { const navIdx = ['chat', 'discover', 'contacts', 'settings', 'profile'].indexOf(name); if (navIdx >= 0) setTimeout(() => pillToIndex(navIdx, false), 10); }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function showAuth(mode) {
  showView('auth'); const isLogin = mode === 'login';
  const fL = $('#formLogin'); const fR = $('#formRegister');
  if (fL) fL.classList.toggle('hidden', !isLogin); if (fR) fR.classList.toggle('hidden', isLogin);
  const t = $('#authTitle'); if (t) t.textContent = isLogin ? 'Login' : 'Daftar';
  const d = $('#authDesc'); if (d) d.textContent = isLogin ? 'Masuk ke akun SHIROW kamu.' : 'Buat akun SHIROW baru. Cuma username dan password, tanpa nomor HP.';
}
function refreshProfileUI() {
  if (!ME) return;
  const n = $('#meName'); if (n) n.textContent = ME.username;
  const r = $('#meRole'); if (r) r.textContent = ME.role === 'guest' ? 'guest - belum login' : ME.role;
  const av = $('#meAvatar'); if (av) av.textContent = ME.username.charAt(0).toUpperCase();
  const pid = $('#profileId'); if (pid) pid.textContent = 'ID: ' + ME.id;
  const bioTxt = $('#profileBioText'); if (bioTxt) bioTxt.textContent = localStorage.getItem('shirow_bio_' + ME.username) || 'Bio belum diisi';
  const disp = $('#profileDisplayName'); if (disp && !disp.value) disp.value = ME.username;
  const loginBoxTitle = $('#loginBoxTitle'); if (loginBoxTitle) loginBoxTitle.textContent = ME.role === 'guest' ? 'Mau jadi tetap?' : 'Sudah login sebagai ' + ME.username;
  const adminBtn = $('#btnAdmin'); if (adminBtn) adminBtn.classList.toggle('hidden', !isAdmin());
  const logoutBtn = $('#btnLogout'); if (logoutBtn) logoutBtn.classList.toggle('hidden', ME.role === 'guest');
  const sc = $('#statChats'); if (sc) sc.textContent = CHATS.length;
  const sco = $('#statContacts'); if (sco) sco.textContent = CONTACTS.length;
  const so = $('#statOnline'); if (so) so.textContent = ONLINE.length;
  refreshProfilePhoto();
}
async function doLogin() {
  const username = $('#loginUser').value.trim(); const password = $('#loginPass').value;
  if (!username || !password) return toast('Isi username dan password');
  const res = await api('/api/login', { method: 'POST', body: JSON.stringify({ username: username, password: password }) });
  if (!res.ok) return toast(res.error || 'Login gagal');
  TOKEN = res.token; ME = res.user; localStorage.setItem('shirow_token', TOKEN); localStorage.setItem('shirow_user', JSON.stringify(ME));
  toast('Halo ' + ME.username); refreshProfileUI(); showView('profile'); if (isAdmin()) loadAdminUsers();
}
async function doRegister() {
  const username = $('#regUser').value.trim(); const password = $('#regPass').value; const confirm = $('#regConfirm').value;
  if (!username || !password) return toast('Isi username dan password');
  if (password !== confirm) return toast('Password tidak sama');
  if (password.length < 4) return toast('Password min 4 karakter');
  const res = await api('/api/register', { method: 'POST', body: JSON.stringify({ username: username, password: password }) });
  if (!res.ok) return toast(res.error || 'Gagal daftar');
  toast('Berhasil daftar, sekarang login ya'); showAuth('login');
}
function doLogout() {
  TOKEN = ''; localStorage.removeItem('shirow_token');
  ME = { id: 'guest-' + Date.now(), username: 'Anonim-' + Math.floor(Math.random() * 9000 + 1000), role: 'guest' };
  localStorage.setItem('shirow_user', JSON.stringify(ME)); toast('Kembali jadi Anonim'); refreshProfileUI();
}
function refreshProfilePhoto() {
  const saved = myPhoto(); const img = $('#profilePhoto'); const wrap = document.querySelector('.profile-photo-wrap');
  if (!img || !wrap) return;
  if (saved) { img.src = saved; img.classList.remove('hidden'); wrap.classList.add('has-photo'); }
  else { img.src = ''; img.classList.add('hidden'); wrap.classList.remove('has-photo'); }
}
function handlePhotoFile(file) {
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) return toast('Foto terlalu besar, max 2MB. Pilih foto yang lebih kecil.');
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas'); const max = 480; let w = img.width, h = img.height;
      if (w > max) { h = Math.round(h * max / w); w = max; }
      canvas.width = w; canvas.height = h; canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      localStorage.setItem('shirow_photo_' + ME.username, dataUrl); localStorage.setItem('shirow_photo_guest', dataUrl);
      refreshProfilePhoto(); toast('Foto profil diganti, temen bisa liat');
      const c = CHATS[CURRENT_CHAT]; if (c) sendMyProfileTo(c.name);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
function removeProfilePhoto() {
  localStorage.removeItem('shirow_photo_' + ME.username); localStorage.removeItem('shirow_photo_guest');
  refreshProfilePhoto(); toast('Foto profil dihapus, balik ke huruf awal');
}
async function refreshOnline() {
  const res = await api('/api/online', { method: 'POST', body: JSON.stringify({ username: ME.username }) });
  if (res.ok) {
    ONLINE = res.online.filter((o) => o.username !== ME.username).map((o) => ({ name: o.username, interest: o.mode || 'cepat', online: true }));
    const oc = $('#onlineCount'); if (oc) oc.textContent = res.online.length + ' online';
    const so = $('#statOnline'); if (so) so.textContent = ONLINE.length;
    renderOnline();
  }
}
async function startFinding() {
  const btn = $('#btnStartFind'); if (btn) btn.classList.add('hidden');
  const stopBtn = $('#btnStopFind'); if (stopBtn) stopBtn.classList.remove('hidden');
  const wait = $('#waitingBox'); if (wait) wait.classList.remove('hidden');
  const fr = $('#findResult'); if (fr) fr.classList.add('hidden');
  const st = $('#discoverStatusText'); if (st) st.textContent = 'Mencari...';
  WAIT_SEC = 0; if (WAIT_TIMER) clearInterval(WAIT_TIMER);
  WAIT_TIMER = setInterval(() => { WAIT_SEC++; const t = $('#waitingTimer'); if (t) t.textContent = fmtTime(WAIT_SEC); }, 1000);
  const res = await api('/api/match/join', { method: 'POST', body: JSON.stringify({ username: ME.username, mode: CURRENT_MODE }) });
  if (res.ok) { MY_QUEUE_ID = res.queue_id; const qc = $('#queueCount'); if (qc) qc.textContent = res.queue; }
  if (POLL_TIMER) clearInterval(POLL_TIMER);
  POLL_TIMER = setInterval(async () => {
    const p = await api('/api/match/poll', { method: 'POST', body: JSON.stringify({ queue_id: MY_QUEUE_ID, username: ME.username }) });
    if (p.ok && p.matched) { stopFinding(true); showMatch(p.partner, p.mode); }
    if (p.queue) { const qc = $('#queueCount'); if (qc) qc.textContent = p.queue; }
  }, 2000);
  toast('Masuk antrian. Tunggu orang lain juga pencet Cari.');
}
async function stopFinding(silent) {
  if (WAIT_TIMER) clearInterval(WAIT_TIMER); if (POLL_TIMER) clearInterval(POLL_TIMER);
  if (MY_QUEUE_ID) { await api('/api/match/leave', { method: 'POST', body: JSON.stringify({ queue_id: MY_QUEUE_ID }) }); MY_QUEUE_ID = null; }
  const btn = $('#btnStartFind'); if (btn) btn.classList.remove('hidden');
  const stopBtn = $('#btnStopFind'); if (stopBtn) stopBtn.classList.add('hidden');
  const wait = $('#waitingBox'); if (wait) wait.classList.add('hidden');
  const st = $('#discoverStatusText'); if (st) st.textContent = 'Siap';
  if (!silent) toast('Pencarian dibatalkan');
}
function showMatch(partnerName, mode) {
  const fr = $('#findResult'); if (fr) fr.classList.remove('hidden');
  const av = $('#findAvatar'); if (av) av.textContent = partnerName.charAt(0).toUpperCase();
  const fn = $('#findName'); if (fn) fn.textContent = partnerName;
  const fm = $('#findModeText'); if (fm) fm.textContent = 'Mode: ' + (mode || CURRENT_MODE) + ' - Orang beneran';
  const btn = $('#btnStartFind'); if (btn) { btn.setAttribute('data-pick', partnerName); btn.setAttribute('data-interest', mode || CURRENT_MODE); }
  toast('Ketemu ' + partnerName + ' - orang beneran');
}
function renderChats(filterText) {
  const list = $('#chatList'); if (!list) return;
  let html = '';
  for (let i = 0; i < CHATS.length; i++) {
    const c = CHATS[i];
    if (CURRENT_FILTER === 'unread' && !c.unread) continue;
    if (CURRENT_FILTER === 'anonim' && c.type !== 'anonim') continue;
    if (CURRENT_FILTER === 'teman' && c.type !== 'teman') continue;
    if (filterText && c.name.toLowerCase().indexOf(filterText.toLowerCase()) === -1) continue;
    const last = c.msgs && c.msgs.length ? c.msgs[c.msgs.length - 1].text : (c.last || '');
    let lastTxt = last;
    if (last.indexOf('__STICKER__') === 0) lastTxt = 'Stiker';
    else if (last.indexOf('__VOICE__') === 0 || last.indexOf('__VOICE_REAL__') === 0) lastTxt = 'Voice Note';
    else if (last.indexOf('__PHOTO__') === 0) lastTxt = 'Foto';
    else if (last.indexOf('__VIDEO__') === 0) lastTxt = 'Video';
    else if (last.indexOf('__SIGNAL__') === 0) lastTxt = 'Panggilan';
    else if (last.indexOf('__PROFILE__') === 0) lastTxt = 'Foto profil diperbarui';
    const lastTime = c.msgs && c.msgs.length ? c.msgs[c.msgs.length - 1].time : '';
    const unread = c.unread ? '<span class="badge">' + c.unread + '</span>' : '';
    const avatarHtml = c.photo ? '<img src="' + c.photo + '" class="avatar-photo" style="width:42px;height:42px" alt="">' : '<div class="avatar">' + c.name.charAt(0).toUpperCase() + '</div>';
    html += '<div class="chat-item" data-idx="' + i + '">' + avatarHtml + '<div class="chat-info"><div class="chat-info-top"><b>' + c.name + '</b><span class="chat-time">' + lastTime + '</span></div><span>' + lastTxt + '</span></div>' + unread + '</div>';
  }
  list.innerHTML = html;
  const empty = $('#emptyChat'); if (empty) empty.classList.toggle('hidden', !!html);
  $$('#chatList .chat-item').forEach((el) => { el.onclick = () => openChat(parseInt(el.getAttribute('data-idx'))); });
}
function openChat(idx) {
  CURRENT_CHAT = idx; const c = CHATS[idx]; if (!c) return;
  const title = $('#chatTitle'); if (title) title.textContent = c.name;
  const sub = $('#chatSub'); if (sub) sub.textContent = 'Online - Orang beneran';
  const av = $('#chatAvatar'); const avPhoto = $('#chatAvatarPhoto');
  if (c.photo && avPhoto) { avPhoto.src = c.photo; avPhoto.classList.remove('hidden'); if (av) av.classList.add('hidden'); }
  else { if (avPhoto) avPhoto.classList.add('hidden'); if (av) { av.classList.remove('hidden'); av.textContent = c.name.charAt(0).toUpperCase(); } }
  const callAv = $('#callAvatar'); if (callAv) callAv.textContent = c.name.charAt(0).toUpperCase();
  const callName = $('#callName'); if (callName) callName.textContent = c.name;
  const callPhoto = $('#callPhoto');
  if (c.photo && callPhoto) { callPhoto.src = c.photo; callPhoto.classList.remove('hidden'); } else if (callPhoto) callPhoto.classList.add('hidden');
  c.unread = 0; saveChats(); renderChats(''); renderMessages(); showView('room');
  sendMyProfileTo(c.name);
}
function renderMediaMessage(text) {
  if (text.indexOf('__PHOTO__') === 0) { const src = text.replace('__PHOTO__', ''); return '<div class="msg-media"><img src="' + src + '" alt="Foto" onerror="this.parentElement.innerHTML=\'<div class=msg-media-loading>Foto gagal dimuat</div>\'"></div>'; }
  if (text.indexOf('__VIDEO__') === 0) { const src = text.replace('__VIDEO__', ''); return '<div class="msg-media"><video src="' + src + '" controls preload="metadata" onerror="this.parentElement.innerHTML=\'<div class=msg-media-loading>Video gagal dimuat</div>\'"></video></div>'; }
  return '';
}
function renderMessages() {
  const box = $('#msgBox'); if (!box) return;
  const c = CHATS[CURRENT_CHAT]; if (!c) { box.innerHTML = ''; return; }
  let html = '';
  for (let i = 0; i < c.msgs.length; i++) {
    const m = c.msgs[i];
    if (m.text.indexOf('__SIGNAL__') === 0 || m.text.indexOf('__PROFILE__') === 0) continue;
    const cls = m.from === 'me' ? 'msg me' : 'msg';
    let inner = '';
    if (m.text.indexOf('__PHOTO__') === 0 || m.text.indexOf('__VIDEO__') === 0) inner = renderMediaMessage(m.text);
    else if (m.text.indexOf('__VOICE_REAL__') === 0) inner = '<audio controls style="width:200px" src="' + m.text.replace('__VOICE_REAL__', '') + '"></audio>';
    else if (m.text.indexOf('__STICKER__') === 0) { const si = parseInt(m.text.replace('__STICKER__', '')); inner = '<div class="sticker-big">' + (STICKERS[si] || STICKERS[0]) + '</div>'; }
    else if (m.text.indexOf('__VOICE__') === 0) inner = '<div class="voice-bubble"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4"/></svg><div class="bar"><i></i></div><span>Voice ' + m.text.replace('__VOICE__', '') + '</span></div>';
    else inner = '<span>' + m.text + '</span>';
    html += '<div class="' + cls + '">' + inner + '<small>' + (m.time || '') + '</small></div>';
  }
  if (!html) { box.innerHTML = '<p style="color:#888;text-align:center;padding:20px">Belum ada pesan. Kirim pesan pertama ke orang beneran ini.</p>'; return; }
  box.innerHTML = html; box.scrollTop = box.scrollHeight;
}
async function sendMsg() {
  const inp = $('#msgInput'); if (!inp || !inp.value.trim()) return;
  const txt = inp.value.trim(); inp.value = '';
  const c = CHATS[CURRENT_CHAT]; if (!c) return;
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  c.msgs.push({ from: 'me', text: txt, time: time }); c.last = txt; saveChats(); renderMessages(); renderChats('');
  await api('/api/chat/send', { method: 'POST', body: JSON.stringify({ from: ME.username, to: c.name, text: txt }) });
  toast('Terkirim ke ' + c.name + ' - orang beneran. Tunggu dia balas.');
}
async function pollInbox() {
  const res = await api('/api/chat/inbox', { method: 'POST', body: JSON.stringify({ username: ME.username }) });
  if (res.ok && res.messages && res.messages.length) {
    let hasChat = false;
    for (let i = 0; i < res.messages.length; i++) {
      const m = res.messages[i];
      if (m.text.indexOf('__SIGNAL__') === 0) { handleSignal(m.from, m.text.replace('__SIGNAL__', '')); continue; }
      if (m.text.indexOf('__PROFILE__') === 0) { setFriendPhoto(m.from, m.text.replace('__PROFILE__', '')); continue; }
      let found = -1;
      for (let j = 0; j < CHATS.length; j++) { if (CHATS[j].name === m.from) found = j; }
      if (found === -1) { CHATS.unshift({ name: m.from, last: m.text, unread: 1, type: 'anonim', msgs: [] }); found = 0; }
      CHATS[found].msgs.push({ from: 'other', text: m.text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
      CHATS[found].last = m.text; hasChat = true;
      if (found !== CURRENT_CHAT || !document.querySelector('#view-room.active')) CHATS[found].unread = (CHATS[found].unread || 0) + 1;
    }
    saveChats(); renderChats(''); renderMessages();
    if (hasChat) toast('Pesan baru dari orang beneran');
  }
}
function sendSticker(idx) {
  const c = CHATS[CURRENT_CHAT]; if (!c) return;
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  c.msgs.push({ from: 'me', text: '__STICKER__' + idx, time: time }); c.last = '__STICKER__' + idx; saveChats(); renderMessages(); renderChats('');
  const panel = $('#stickerPanel'); if (panel) panel.classList.add('hidden');
  api('/api/chat/send', { method: 'POST', body: JSON.stringify({ from: ME.username, to: c.name, text: '__STICKER__' + idx }) });
}
function renderStickers() {
  const grid = $('#stickerGrid'); if (!grid) return;
  grid.innerHTML = STICKERS.map((s, i) => '<div class="sticker-item" data-sticker="' + i + '">' + s + '</div>').join('');
  $$('[data-sticker]').forEach((el) => { el.onclick = () => sendSticker(parseInt(el.getAttribute('data-sticker'))); });
}
function newChat() {
  const name = prompt('Nama chat / username orang beneran yang mau lu chat:'); if (!name) return;
  for (let j = 0; j < CHATS.length; j++) { if (CHATS[j].name === name) { openChat(j); return; } }
  CHATS.unshift({ name: name, last: '', unread: 0, type: 'anonim', msgs: [] }); saveChats(); renderChats(''); openChat(0);
}
function deleteChat() { if (!confirm('Hapus chat ini?')) return; CHATS.splice(CURRENT_CHAT, 1); saveChats(); renderChats(''); showView('chat'); }
function clearAllChats() { if (!confirm('Hapus SEMUA chat?')) return; CHATS = []; saveChats(); renderChats(''); renderMessages(); toast('Semua chat dihapus'); }
function renderContacts() {
  const list = $('#contactList'); if (!list) return;
  let html = '';
  for (let i = 0; i < CONTACTS.length; i++) { const c = CONTACTS[i]; html += '<div class="chat-item" data-contact="' + i + '"><div class="avatar">' + c.name.charAt(0).toUpperCase() + '</div><div class="chat-info"><div class="chat-info-top"><b>' + c.name + '</b><span class="chat-time">Online</span></div><span>Mode: ' + (c.interest || 'cepat') + '</span></div></div>'; }
  list.innerHTML = html; const empty = $('#emptyContact'); if (empty) empty.classList.toggle('hidden', !!html);
  $$('[data-contact]').forEach((el) => {
    el.onclick = () => {
      const name = CONTACTS[parseInt(el.getAttribute('data-contact'))].name;
      let found = -1; for (let j = 0; j < CHATS.length; j++) { if (CHATS[j].name === name) found = j; }
      if (found === -1) { CHATS.unshift({ name: name, last: '', unread: 0, type: 'teman', msgs: [] }); found = 0; saveChats(); }
      openChat(found);
    };
  });
}
function renderOnline() {
  const list = $('#onlineList'); if (!list) return;
  let html = '';
  for (let i = 0; i < ONLINE.length; i++) { const o = ONLINE[i]; html += '<div class="chat-item" data-online="' + i + '"><div class="avatar">' + o.name.charAt(0).toUpperCase() + '</div><div class="chat-info"><div class="chat-info-top"><b>' + o.name + '</b><span class="chat-time"><span class="dot-green"></span> Online</span></div><span>Mode: ' + o.interest + ' - Orang beneran</span></div></div>'; }
  list.innerHTML = html || '<p class="muted" style="padding:8px 4px">Belum ada yang online selain kamu. Ajak teman buka link ini bareng.</p>';
  $$('[data-online]').forEach((el) => { el.onclick = () => { const o = ONLINE[parseInt(el.getAttribute('data-online'))]; startChatWith(o.name, o.interest); }; });
}
function startChatWith(name, interest) {
  let found = -1; for (let j = 0; j < CHATS.length; j++) { if (CHATS[j].name === name) found = j; }
  if (found === -1) { CHATS.unshift({ name: name, last: '', unread: 0, type: 'anonim', msgs: [] }); found = 0; saveChats(); }
  openChat(found);
}
// V9.1 - EMOJI + FOTO VIDEO KOMPRES + VOICE + CALL + DYNAMIC ISLAND
let MEDIA_RECORDER = null; let MEDIA_CHUNKS = [];
let LOCAL_STREAM = null; let PEER = null; let CALL_WITH = null; let CALL_IS_VIDEO = false;
const EMOJI_SETS = {
  wajah: ['😀','😂','🤣','😊','😍','😘','😎','🤔','😅','😭','😡','🥺','😇','🤯','😴','🙃'],
  hati: ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','💔','💖','💘','💝','💯','🔥','✨','⭐'],
  tangan: ['👍','👎','🙏','👏','✌️','🤞','👌','🤝','👋','🫶','💪','👀','🙌','🤲','👊','✋'],
  hewan: ['🐶','🐱','🐰','🦊','🐻','🐼','🦁','🐯','🐵','🐷','🐥','🦋','🐢','🐙','🦄','🐝']
};
function renderEmoji(tab) {
  const grid = $('#emojiGrid'); if (!grid) return;
  const list = EMOJI_SETS[tab] || EMOJI_SETS.wajah;
  grid.innerHTML = list.map(e => '<div class="emoji-item" data-emoji="' + e + '">' + e + '</div>').join('');
  $$('.emoji-item').forEach(el => { el.onclick = () => { const inp = $('#msgInput'); if (inp) { inp.value += el.getAttribute('data-emoji'); inp.focus(); } }; });
  $$('.emoji-tab').forEach(t => t.classList.toggle('active', t.getAttribute('data-emoji-tab') === tab));
}
function compressImageFile(file, cb) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas'); const max = 1280; let w = img.width, h = img.height;
      if (w > max) { h = Math.round(h * max / w); w = max; }
      canvas.width = w; canvas.height = h; canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      cb(canvas.toDataURL('image/jpeg', 0.72));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
function handleChatMedia(file) {
  if (!file) return; const c = CHATS[CURRENT_CHAT]; if (!c) return toast('Buka chat dulu');
  if (file.size > 8 * 1024 * 1024) return toast('File terlalu besar, max 8MB');
  const isVideo = file.type.indexOf('video') === 0;
  const sendIt = (dataUrl) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tag = isVideo ? '__VIDEO__' : '__PHOTO__';
    c.msgs.push({ from: 'me', text: tag + dataUrl, time: time }); c.last = isVideo ? 'Video' : 'Foto';
    saveChats(); renderMessages(); renderChats('');
    api('/api/chat/send', { method: 'POST', body: JSON.stringify({ from: ME.username, to: c.name, text: tag + dataUrl }) });
    toast(isVideo ? 'Video terkirim' : 'Foto terkirim');
  };
  if (isVideo) { const r = new FileReader(); r.onload = (e) => sendIt(e.target.result); r.readAsDataURL(file); }
  else compressImageFile(file, sendIt);
}
function startVoiceReal() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return toast('HP tidak support rekam suara');
  navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
    MEDIA_CHUNKS = []; MEDIA_RECORDER = new MediaRecorder(stream);
    MEDIA_RECORDER.ondataavailable = (e) => { if (e.data.size) MEDIA_CHUNKS.push(e.data); };
    MEDIA_RECORDER.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(MEDIA_CHUNKS, { type: 'audio/webm' }); const reader = new FileReader();
      reader.onload = (e) => {
        const c = CHATS[CURRENT_CHAT]; if (!c) return;
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        c.msgs.push({ from: 'me', text: '__VOICE_REAL__' + e.target.result, time: time }); c.last = 'Voice Note'; saveChats(); renderMessages(); renderChats('');
        api('/api/chat/send', { method: 'POST', body: JSON.stringify({ from: ME.username, to: c.name, text: '__VOICE_REAL__' + e.target.result }) });
      };
      reader.readAsDataURL(blob);
    };
    MEDIA_RECORDER.start(); const panel = $('#voicePanel'); if (panel) panel.classList.remove('hidden');
    VOICE_SEC = 0; if (VOICE_TIMER) clearInterval(VOICE_TIMER);
    VOICE_TIMER = setInterval(() => { VOICE_SEC++; const t = $('#voiceTimer'); if (t) t.textContent = fmtTime(VOICE_SEC); }, 1000);
    toast('Merekam suara beneran...');
  }).catch(() => toast('Izin mic ditolak, izinkan mic di Chrome dulu'));
}
function stopVoiceReal() {
  if (VOICE_TIMER) clearInterval(VOICE_TIMER);
  const panel = $('#voicePanel'); if (panel) panel.classList.add('hidden');
  if (MEDIA_RECORDER && MEDIA_RECORDER.state !== 'inactive') MEDIA_RECORDER.stop(); else VOICE_SEC = 0;
}
// CALL + DYNAMIC ISLAND
function showCallIsland(from, isVideo) {
  const island = $('#callIsland'); if (!island) return;
  const nameEl = $('#callIslandName'); if (nameEl) nameEl.textContent = from;
  const stEl = $('#callIslandStatus'); if (stEl) stEl.textContent = isVideo ? 'Panggilan video masuk...' : 'Panggilan suara masuk...';
  const photo = friendPhoto(from); const pEl = $('#callIslandPhoto'); const aEl = $('#callIslandAvatar');
  if (photo && pEl) { pEl.src = photo; pEl.classList.remove('hidden'); if (aEl) aEl.classList.add('hidden'); }
  else { if (pEl) pEl.classList.add('hidden'); if (aEl) { aEl.classList.remove('hidden'); aEl.textContent = from.charAt(0).toUpperCase(); } }
  island.classList.remove('hidden');
}
function hideCallIsland() { const island = $('#callIsland'); if (island) island.classList.add('hidden'); }
function showCallScreen(name, isVideo, statusText) {
  const modal = $('#callModal'); if (modal) modal.classList.remove('hidden');
  const topLabel = $('#callTopLabel'); if (topLabel) topLabel.textContent = isVideo ? 'Panggilan video' : 'Panggilan suara';
  const cn = $('#callName'); if (cn) cn.textContent = name;
  const st = $('#callStatus'); if (st) st.textContent = statusText || 'Memanggil...';
  const ca = $('#callAvatar'); if (ca) ca.textContent = name.charAt(0).toUpperCase();
  const photo = friendPhoto(name); const cp = $('#callPhoto');
  if (photo && cp) { cp.src = photo; cp.classList.remove('hidden'); } else if (cp) cp.classList.add('hidden');
  const wrap = $('#callVideoWrap'); if (wrap) wrap.classList.toggle('show', !!isVideo);
  const btnVideo = $('#btnVideoToggleCall'); if (btnVideo) btnVideo.classList.toggle('active', !!isVideo);
}
function startCallTimer() {
  CALL_SEC = 0; if (CALL_TIMER) clearInterval(CALL_TIMER);
  CALL_TIMER = setInterval(() => { CALL_SEC++; const t = $('#callTimer'); if (t) t.textContent = fmtTime(CALL_SEC); }, 1000);
}
async function startCallReal(isVideo) {
  const c = CHATS[CURRENT_CHAT]; if (!c) return toast('Buka chat dulu');
  if (PEER) return toast('Udah ada panggilan jalan');
  CALL_WITH = c.name; CALL_IS_VIDEO = isVideo; ENDING_CALL = false; PENDING_ICE = [];
  showCallScreen(c.name, isVideo, isVideo ? 'Video Call - Memanggil...' : 'Voice Call - Memanggil...');
  const stReal = $('#callStatusReal'); if (stReal) stReal.textContent = 'Meminta izin kamera / mic...';
  try {
    LOCAL_STREAM = await navigator.mediaDevices.getUserMedia({ video: isVideo, audio: true });
    const lv = $('#localVideo'); if (lv) lv.srcObject = LOCAL_STREAM;
    PEER = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    LOCAL_STREAM.getTracks().forEach(t => PEER.addTrack(t, LOCAL_STREAM));
    PEER.ontrack = (e) => { const rv = $('#remoteVideo'); if (rv) rv.srcObject = e.streams[0]; if (stReal) stReal.textContent = 'Tersambung - Orang beneran'; };
    PEER.onicecandidate = (e) => { if (e.candidate) api('/api/chat/send', { method: 'POST', body: JSON.stringify({ from: ME.username, to: CALL_WITH, text: '__SIGNAL__' + JSON.stringify({ type: 'ice', candidate: e.candidate }) }) }); };
    const offer = await PEER.createOffer(); await PEER.setLocalDescription(offer);
    await api('/api/chat/send', { method: 'POST', body: JSON.stringify({ from: ME.username, to: CALL_WITH, text: '__SIGNAL__' + JSON.stringify({ type: 'offer', sdp: offer, video: isVideo }) }) });
    if (stReal) stReal.textContent = 'Menunggu lawan angkat...';
    startCallTimer();
  } catch (e) { toast('Izin kamera / mic ditolak, izinkan dulu di Chrome'); if (stReal) stReal.textContent = 'Izin ditolak'; }
}
async function acceptIncomingCall() {
  if (!PENDING_OFFER) return;
  const sig = PENDING_OFFER; PENDING_OFFER = null; hideCallIsland();
  CALL_WITH = sig.from; CALL_IS_VIDEO = !!sig.video; ENDING_CALL = false;
  showCallScreen(sig.from, sig.video, sig.video ? 'Video Call - Tersambung' : 'Voice Call - Tersambung');
  const stReal = $('#callStatusReal'); if (stReal) stReal.textContent = 'Menyambungkan...';
  try {
    LOCAL_STREAM = await navigator.mediaDevices.getUserMedia({ video: sig.video, audio: true });
    const lv = $('#localVideo'); if (lv) lv.srcObject = LOCAL_STREAM;
    PEER = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    LOCAL_STREAM.getTracks().forEach(t => PEER.addTrack(t, LOCAL_STREAM));
    PEER.ontrack = (e) => { const rv = $('#remoteVideo'); if (rv) rv.srcObject = e.streams[0]; if (stReal) stReal.textContent = 'Tersambung - Orang beneran'; };
    PEER.onicecandidate = (e) => { if (e.candidate) api('/api/chat/send', { method: 'POST', body: JSON.stringify({ from: ME.username, to: CALL_WITH, text: '__SIGNAL__' + JSON.stringify({ type: 'ice', candidate: e.candidate }) }) }); };
    await PEER.setRemoteDescription(new RTCSessionDescription(sig.sdp));
    for (let i = 0; i < PENDING_ICE.length; i++) { try { await PEER.addIceCandidate(new RTCIceCandidate(PENDING_ICE[i])); } catch (e) {} }
    PENDING_ICE = [];
    const ans = await PEER.createAnswer(); await PEER.setLocalDescription(ans);
    await api('/api/chat/send', { method: 'POST', body: JSON.stringify({ from: ME.username, to: CALL_WITH, text: '__SIGNAL__' + JSON.stringify({ type: 'answer', sdp: ans }) }) });
    if (stReal) stReal.textContent = 'Tersambung - Orang beneran';
    startCallTimer();
  } catch (e) { toast('Izin kamera / mic ditolak'); if (stReal) stReal.textContent = 'Izin ditolak'; }
}
function rejectIncomingCall() {
  if (!PENDING_OFFER) { hideCallIsland(); return; }
  const from = PENDING_OFFER.from; PENDING_OFFER = null; hideCallIsland();
  api('/api/chat/send', { method: 'POST', body: JSON.stringify({ from: ME.username, to: from, text: '__SIGNAL__' + JSON.stringify({ type: 'end' }) }) });
  toast('Panggilan ditolak');
}
async function handleSignal(from, data) {
  try {
    const sig = JSON.parse(data);
    if (sig.type === 'offer') {
      if (PEER || PENDING_OFFER) return;
      PENDING_OFFER = { from: from, sdp: sig.sdp, video: !!sig.video }; PENDING_ICE = [];
      showCallIsland(from, !!sig.video);
      return;
    }
    if (sig.type === 'answer' && PEER) { await PEER.setRemoteDescription(new RTCSessionDescription(sig.sdp)); const stReal = $('#callStatusReal'); if (stReal) stReal.textContent = 'Tersambung - Orang beneran'; return; }
    if (sig.type === 'ice') {
      if (!PEER && PENDING_OFFER) { PENDING_ICE.push(sig.candidate); return; }
      if (PEER) { try { await PEER.addIceCandidate(new RTCIceCandidate(sig.candidate)); } catch (e) {} }
      return;
    }
    if (sig.type === 'end') { PENDING_OFFER = null; hideCallIsland(); endCallReal(true); return; }
  } catch (e) {}
}
function endCallReal(silent) {
  if (CALL_TIMER) clearInterval(CALL_TIMER);
  if (PEER) { try { PEER.close(); } catch (e) {} PEER = null; }
  if (LOCAL_STREAM) { LOCAL_STREAM.getTracks().forEach(t => t.stop()); LOCAL_STREAM = null; }
  const modal = $('#callModal'); if (modal) modal.classList.add('hidden');
  const wrap = $('#callVideoWrap'); if (wrap) wrap.classList.remove('show');
  const rv = $('#remoteVideo'); if (rv) rv.srcObject = null;
  const lv = $('#localVideo'); if (lv) lv.srcObject = null;
  hideCallIsland(); PENDING_OFFER = null; PENDING_ICE = [];
  if (CALL_WITH && !silent && !ENDING_CALL) { ENDING_CALL = true; const to = CALL_WITH; api('/api/chat/send', { method: 'POST', body: JSON.stringify({ from: ME.username, to: to, text: '__SIGNAL__' + JSON.stringify({ type: 'end' }) }) }); }
  CALL_WITH = null; IS_MUTED = false; if (!silent) toast('Panggilan berakhir');
}
async function loadAdminUsers() {
  if (!isAdmin()) return;
  const res = await api('/api/admin/users', { method: 'GET' }, true);
  const list = $('#adminList'); if (!list) return;
  if (!res.ok) { list.innerHTML = '<p style="color:#888">Gagal load user. Login dulu sebagai shirow_on.</p>'; return; }
  const stat = $('#adminStat'); if (stat) stat.textContent = 'Total user: ' + res.users.length;
  let html = '';
  for (let i = 0; i < res.users.length; i++) { const u = res.users[i]; const badge = u.role === 'admin' ? '<span class="badge-admin">ADMIN</span>' : '<span class="badge-user">USER</span>'; const btnLabel = u.banned ? 'Unban' : 'Blokir'; html += '<div class="admin-row"><div><b>' + u.username + '</b> ' + badge + '<br><small style="color:#888">ID ' + u.id + ' - ' + (u.created_at || '-') + '</small></div><div><button class="mini" data-ban="' + u.id + '">' + btnLabel + '</button> <button class="mini danger" data-del="' + u.id + '">Hapus</button></div></div>'; }
  list.innerHTML = html || '<p style="color:#888">Belum ada user</p>';
  $$('[data-ban]').forEach((b) => { b.onclick = async () => { const id = b.getAttribute('data-ban'); const r = await api('/api/admin/ban', { method: 'POST', body: JSON.stringify({ id: id }) }, true); toast(r.ok ? 'Berhasil' : 'Gagal'); loadAdminUsers(); }; });
  $$('[data-del]').forEach((b) => { b.onclick = async () => { if (!confirm('Hapus user ini?')) return; const id = b.getAttribute('data-del'); const r = await api('/api/admin/delete', { method: 'POST', body: JSON.stringify({ id: id }) }, true); toast(r.ok ? 'Dihapus' : 'Gagal'); loadAdminUsers(); }; });
}
async function loadAdminStats() {
  if (!isAdmin()) return;
  const res = await api('/api/admin/stats', { method: 'GET' }, true);
  if (!res.ok) return;
  const el = $('#adminStatsBox'); if (el) el.textContent = 'User: ' + res.total_users + ' | Chat: ' + res.total_chats + ' | Online: ' + res.online + ' | Admin: shirow_on';
}
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(); refreshProfileUI(); renderChats(''); renderContacts(); renderStickers(); showView('chat'); initDockMagnify(); refreshOnline();
  setInterval(refreshOnline, 8000); setInterval(pollInbox, 3000);
  const bLogin = $('#btnLogin'); if (bLogin) bLogin.onclick = doLogin;
  const bReg = $('#btnRegister'); if (bReg) bReg.onclick = doRegister;
  const bLogout = $('#btnLogout'); if (bLogout) bLogout.onclick = doLogout;
  const bGoLogin = $('#btnGoLogin'); if (bGoLogin) bGoLogin.onclick = () => showAuth('login');
  const bGoReg = $('#btnGoRegister'); if (bGoReg) bGoReg.onclick = () => showAuth('register');
  const bSwitchReg = $('#btnSwitchToRegister'); if (bSwitchReg) bSwitchReg.onclick = () => showAuth('register');
  const bSwitchLog = $('#btnSwitchToLogin'); if (bSwitchLog) bSwitchLog.onclick = () => showAuth('login');
  const bBackAuth = $('#btnBackAuth'); if (bBackAuth) bBackAuth.onclick = () => showView('profile');
  const bSend = $('#btnSend'); if (bSend) bSend.onclick = sendMsg;
  const bDel = $('#btnDeleteChat'); if (bDel) bDel.onclick = deleteChat;
  const bClear = $('#btnClearChats'); if (bClear) bClear.onclick = clearAllChats;
  const bClearC = $('#btnClearContacts'); if (bClearC) bClearC.onclick = () => { if (!confirm('Hapus semua kontak?')) return; CONTACTS = []; saveContacts(); renderContacts(); refreshProfileUI(); };
  const bSaveProf = $('#btnSaveProfile');
  if (bSaveProf) bSaveProf.onclick = () => {
    const bio = $('#profileBio') ? $('#profileBio').value : ''; localStorage.setItem('shirow_bio_' + ME.username, bio);
    const disp = $('#profileDisplayName') ? $('#profileDisplayName').value.trim() : '';
    if (disp && ME.role !== 'guest') { ME.username = disp; localStorage.setItem('shirow_user', JSON.stringify(ME)); }
    toast('Profil disimpan'); refreshProfileUI();
    const c = CHATS[CURRENT_CHAT]; if (c) sendMyProfileTo(c.name);
  };
  const inputPhoto = $('#inputPhoto'); const btnEditPhoto = $('#btnEditPhoto'); const btnEditPhoto2 = $('#btnEditPhoto2'); const btnRemovePhoto = $('#btnRemovePhoto'); const profilePhotoEl = $('#profilePhoto');
  if (btnEditPhoto && inputPhoto) btnEditPhoto.onclick = (e) => { e.stopPropagation(); inputPhoto.click(); };
  if (btnEditPhoto2 && inputPhoto) btnEditPhoto2.onclick = () => inputPhoto.click();
  if (profilePhotoEl) profilePhotoEl.onclick = () => { if (inputPhoto) inputPhoto.click(); };
  const avatarEl = $('#meAvatar'); if (avatarEl) avatarEl.onclick = () => { if (inputPhoto) inputPhoto.click(); };
  if (inputPhoto) inputPhoto.onchange = () => { if (inputPhoto.files && inputPhoto.files[0]) handlePhotoFile(inputPhoto.files[0]); inputPhoto.value = ''; };
  if (btnRemovePhoto) btnRemovePhoto.onclick = removeProfilePhoto;
  const btnToggleVideo = $('#btnToggleVideo');
  if (btnToggleVideo) btnToggleVideo.onclick = () => { const v = $('#profileVideo'); if (!v) return; if (v.paused) { v.play(); btnToggleVideo.textContent = 'Pause Video'; } else { v.pause(); btnToggleVideo.textContent = 'Play Video'; } };
  const themeSel = $('#themeSelect'); if (themeSel) themeSel.onchange = () => { THEME = themeSel.value; localStorage.setItem('shirow_theme', THEME); applyTheme(); };
  const fontSel = $('#fontSizeSelect'); if (fontSel) fontSel.onchange = () => { document.body.setAttribute('data-font', fontSel.value === 'big' ? 'big' : fontSel.value === 'small' ? 'small' : 'normal'); localStorage.setItem('shirow_font', fontSel.value); };
  const search = $('#searchChat'); if (search) search.oninput = () => { if (document.querySelector('#view-chat.active')) renderChats(search.value); };
  const msgInp = $('#msgInput'); if (msgInp) msgInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMsg(); });
  $$('.chip').forEach((c) => { c.onclick = () => { $$('.chip').forEach((x) => x.classList.remove('active')); c.classList.add('active'); CURRENT_FILTER = c.getAttribute('data-filter'); renderChats(''); }; });
  $$('.interest-btn').forEach((b) => { b.onclick = () => { $$('.interest-btn').forEach((x) => x.classList.remove('active')); b.classList.add('active'); CURRENT_MODE = b.getAttribute('data-mode'); const info = $('#modeInfo'); if (info) info.textContent = MODE_INFO[CURRENT_MODE] || ''; }; });
  $$('.toggle').forEach((t) => { t.onclick = () => { t.classList.toggle('active'); t.textContent = t.classList.contains('active') ? 'ON' : 'OFF'; toast('Pengaturan disimpan'); }; });
  const btnBack = $('#btnBackChat'); if (btnBack) btnBack.onclick = () => showView('chat');
  const btnAdmin = $('#btnAdmin'); if (btnAdmin) btnAdmin.onclick = () => { const m = $('#page-admin'); if (m) m.classList.remove('hidden'); loadAdminUsers(); loadAdminStats(); };
  const btnCloseAdmin = $('#btnCloseAdmin'); if (btnCloseAdmin) btnCloseAdmin.onclick = () => { const m = $('#page-admin'); if (m) m.classList.add('hidden'); };
  const btnSticker = $('#btnSticker'); if (btnSticker) btnSticker.onclick = () => { const p = $('#stickerPanel'); if (p) p.classList.toggle('hidden'); };
  const btnCloseSticker = $('#btnCloseSticker'); if (btnCloseSticker) btnCloseSticker.onclick = () => { const p = $('#stickerPanel'); if (p) p.classList.add('hidden'); };
  const btnVoice = $('#btnVoice'); if (btnVoice) btnVoice.onclick = startVoiceReal;
  const btnStopVoice = $('#btnStopVoice'); if (btnStopVoice) btnStopVoice.onclick = stopVoiceReal;
  const btnVoiceCall = $('#btnVoiceCall'); if (btnVoiceCall) btnVoiceCall.onclick = () => startCallReal(false);
  const btnVideoCall = $('#btnVideoCall'); if (btnVideoCall) btnVideoCall.onclick = () => startCallReal(true);
  const btnEndCall = $('#btnEndCall'); if (btnEndCall) btnEndCall.onclick = () => endCallReal(false);
  const btnMuteCall = $('#btnMuteCall');
  if (btnMuteCall) btnMuteCall.onclick = () => {
    IS_MUTED = !IS_MUTED; btnMuteCall.classList.toggle('active', IS_MUTED);
    if (LOCAL_STREAM) LOCAL_STREAM.getAudioTracks().forEach(t => t.enabled = !IS_MUTED);
    toast(IS_MUTED ? 'Mic dimute' : 'Mic nyala lagi');
  };
  const btnSpeaker = $('#btnSpeakerCall'); if (btnSpeaker) btnSpeaker.onclick = () => { IS_SPEAKER = !IS_SPEAKER; btnSpeaker.classList.toggle('active', IS_SPEAKER); toast(IS_SPEAKER ? 'Speaker nyala' : 'Speaker mati'); };
  const btnVideoToggle = $('#btnVideoToggleCall');
  if (btnVideoToggle) btnVideoToggle.onclick = () => {
    if (!LOCAL_STREAM) return toast('Mulai telpon dulu');
    const vt = LOCAL_STREAM.getVideoTracks()[0]; if (!vt) return toast('Ini panggilan suara, video ga ada');
    vt.enabled = !vt.enabled; btnVideoToggle.classList.toggle('active', vt.enabled);
    const wrap = $('#callVideoWrap'); if (wrap) wrap.classList.toggle('show', vt.enabled);
  };
  const btnShare = $('#btnShareCall'); if (btnShare) btnShare.onclick = () => { if (navigator.share) navigator.share({ text: 'Lagi telpon di SHIROW - ' + (CALL_WITH || '') }).catch(() => {}); else toast('Link SHIROW tersalin'); };
  const btnMore = $('#btnMoreCall'); if (btnMore) btnMore.onclick = () => toast('Lainnya: Speaker / Video / Senyapkan ada di atas');
  const btnCallBack = $('#btnCallBack'); if (btnCallBack) btnCallBack.onclick = () => { const m = $('#callModal'); if (m) m.classList.add('hidden'); };
  const btnIslandAccept = $('#btnIslandAccept'); if (btnIslandAccept) btnIslandAccept.onclick = acceptIncomingCall;
  const btnIslandReject = $('#btnIslandReject'); if (btnIslandReject) btnIslandReject.onclick = rejectIncomingCall;
  const btnNotif = $('#btnNotif'); if (btnNotif) btnNotif.onclick = () => { toast('Cek chat kamu, ada pesan baru dari orang beneran'); const dot = $('#notifDot'); if (dot) dot.style.display = 'none'; };
  const btnPlusTop = $('#btnPlusTop'); if (btnPlusTop) btnPlusTop.onclick = newChat;
  const btnNewChat = $('#btnNewChat'); if (btnNewChat) btnNewChat.onclick = newChat;
  const btnProfileTop = $('#btnProfileTop'); if (btnProfileTop) btnProfileTop.onclick = () => showView('profile');
  const btnEmptyFind = $('#btnEmptyFind'); if (btnEmptyFind) btnEmptyFind.onclick = () => showView('discover');
  const btnAddContact = $('#btnAddContact');
  if (btnAddContact) btnAddContact.onclick = () => {
    const inp = $('#contactName'); const name = inp ? inp.value.trim() : ''; if (!name) return toast('Isi username dulu');
    CONTACTS.unshift({ name: name, interest: CURRENT_MODE }); saveContacts(); renderContacts(); refreshProfileUI(); if (inp) inp.value = ''; toast('Kontak ditambah');
  };
  const btnStartFind = $('#btnStartFind'); if (btnStartFind) btnStartFind.onclick = startFinding;
  const btnStopFind = $('#btnStopFind'); if (btnStopFind) btnStopFind.onclick = () => stopFinding(false);
  const btnFindSkip = $('#btnFindSkip'); if (btnFindSkip) btnFindSkip.onclick = () => { stopFinding(true); startFinding(); };
  const btnFindChat = $('#btnFindChat');
  if (btnFindChat) btnFindChat.onclick = () => {
    const btn = $('#btnStartFind'); const name = btn ? btn.getAttribute('data-pick') : ''; const interest = btn ? btn.getAttribute('data-interest') : '';
    if (!name) return toast('Pencet Mulai Mencari dulu, tunggu ketemu orang beneran');
    stopFinding(true); startChatWith(name, interest);
  };
  const btnEmoji = $('#btnEmoji'); if (btnEmoji) btnEmoji.onclick = () => { const p = $('#emojiPanel'); if (p) p.classList.toggle('hidden'); renderEmoji('wajah'); };
  const btnCloseEmoji = $('#btnCloseEmoji'); if (btnCloseEmoji) btnCloseEmoji.onclick = () => { const p = $('#emojiPanel'); if (p) p.classList.add('hidden'); };
  $$('.emoji-tab').forEach(t => { t.onclick = () => renderEmoji(t.getAttribute('data-emoji-tab')); });
  const btnAttachNew = $('#btnAttach'); if (btnAttachNew) btnAttachNew.onclick = () => { const inp = $('#inputChatMedia'); if (inp) inp.click(); };
  const inputChatMedia = $('#inputChatMedia'); if (inputChatMedia) inputChatMedia.onchange = () => { if (inputChatMedia.files && inputChatMedia.files[0]) handleChatMedia(inputChatMedia.files[0]); inputChatMedia.value = ''; };
});
