// ============================================================
// SHIROW v4 - server.js - TOTAL DETAIL
// Tanpa emoji, semua log pakai teks biasa
// Fitur:
// - Serve file statis (index.html, style.css, app.js)
// - Register / Login pakai bcrypt + JWT
// - Admin: shirow_on / shirow123
// - Online real: siapa aja yang lagi buka web
// - Matchmaking real: 2 orang online dicocokin, bukan bot
// - Chat real: kirim pesan ke orang beneran via inbox server
// - Admin: list user, stats, ban / unban, delete user
// ============================================================

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET = 'shirow-secret-2026-aman';
const DB_FILE = path.join(__dirname, 'shirow.db.json');

// ---------- MIDDLEWARE DASAR ----------
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(__dirname));

// ---------- STATE DI MEMORI SERVER ----------
// ONLINE_USERS: username -> timestamp terakhir online
// Contoh: { "Anonim-1234": 1710000000000 }
let ONLINE_USERS = {};

// MATCH_QUEUE: antrian orang yang lagi pencet Cari
// Contoh: [{ id: "q-123", username: "Anonim-1234", mode: "cepat", time: 1710000000000 }]
let MATCH_QUEUE = [];

// INBOX: pesan yang belum diambil lawan
// Contoh: { "Anonim-1234": [{ from: "Anonim-5678", text: "Halo", time: 1710000000000 }] }
let INBOX = {};

// ---------- DATABASE FILE JSON ----------
function loadDB() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed.users) parsed.users = [];
    if (!parsed.chats) parsed.chats = [];
    return parsed;
  } catch (e) {
    return { users: [], chats: [] };
  }
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function findUser(db, username) {
  if (!username) return null;
  return db.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
}

// ---------- BUAT ADMIN OTOMATIS PERTAMA KALI ----------
async function initAdmin() {
  const db = loadDB();
  const ex = findUser(db, 'shirow_on');
  if (!ex) {
    const hash = await bcrypt.hash('shirow123', 10);
    db.users.push({
      id: 1,
      username: 'shirow_on',
      password: hash,
      role: 'admin',
      banned: false,
      created_at: new Date().toISOString()
    });
    saveDB(db);
    console.log('Admin dibuat: shirow_on / shirow123');
    console.log('Ganti password admin ini setelah pertama login kalau perlu');
  } else {
    console.log('Admin sudah ada: shirow_on');
  }
}
initAdmin();

// ---------- AUTH JWT ----------
function auth(req, res, next) {
  const h = req.headers['authorization'] || '';
  const token = h.replace('Bearer ', '');
  if (!token || token === 'guest' || token === '') {
    return res.json({ ok: false, error: 'No token' });
  }
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch (e) {
    return res.json({ ok: false, error: 'Token invalid' });
  }
}

function adminOnly(req, res, next) {
  if (!req.user) return res.json({ ok: false, error: 'Belum login' });
  if (req.user.role !== 'admin' && req.user.username !== 'shirow_on') {
    return res.json({ ok: false, error: 'Bukan admin' });
  }
  next();
}

// ============================================================
// BAGIAN 1 - ONLINE REAL
// Dipanggil app.js tiap 8 detik biar server tau siapa yang online
// ============================================================
app.post('/api/online', (req, res) => {
  const username = (req.body && req.body.username) || 'anonim';
  const clean = String(username).trim() || 'anonim';
  ONLINE_USERS[clean] = Date.now();

  // Hapus yang sudah lebih dari 30 detik tidak panggil /api/online
  const now = Date.now();
  const keys = Object.keys(ONLINE_USERS);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (now - ONLINE_USERS[k] > 30000) {
      delete ONLINE_USERS[k];
    }
  }

  const online = Object.keys(ONLINE_USERS).map((u) => {
    return { username: u, mode: 'cepat' };
  });

  res.json({ ok: true, online: online, total: online.length });
});

// ============================================================
// BAGIAN 2 - MATCHMAKING REAL - 2 ORANG ONLINE DICOCokin
// Bukan bot. Kalau cuma 1 orang, dia masuk antrian dan menunggu.
// Begitu ada orang kedua yang join, langsung matched.
// ============================================================
app.post('/api/match/join', (req, res) => {
  const username = (req.body && req.body.username) || '';
  const mode = (req.body && req.body.mode) || 'cepat';
  if (!username) return res.json({ ok: false, error: 'Username kosong' });

  // Hapus antrian lama orang yang sama biar tidak dobel
  MATCH_QUEUE = MATCH_QUEUE.filter((q) => q.username !== username);

  const id = 'q-' + Date.now() + '-' + Math.floor(Math.random() * 9999);
  MATCH_QUEUE.push({ id: id, username: username, mode: mode, time: Date.now() });

  console.log('Match join: ' + username + ' mode ' + mode + ' antrian ' + MATCH_QUEUE.length);
  res.json({ ok: true, queue_id: id, queue: MATCH_QUEUE.length });
});

app.post('/api/match/poll', (req, res) => {
  const queue_id = req.body && req.body.queue_id;
  const username = req.body && req.body.username;
  const me = MATCH_QUEUE.find((q) => q.id === queue_id);
  if (!me) return res.json({ ok: false, error: 'not in queue' });

  // Cari orang lain di antrian, siapa aja, biar cepet ketemu
  // Prioritas: mode sama dulu, kalau tidak ada, mode beda tetap dicocokin
  let partner = null;
  const others = MATCH_QUEUE.filter((q) => q.id !== queue_id);
  if (others.length === 0) {
    return res.json({ ok: true, matched: false, queue: MATCH_QUEUE.length });
  }

  // Cari mode sama dulu
  for (let i = 0; i < others.length; i++) {
    if (others[i].mode === me.mode) { partner = others[i]; break; }
  }
  // Kalau tidak ada mode sama, ambil yang pertama aja biar ketemu
  if (!partner) partner = others[0];

  // Hapus berdua dari antrian, karena sudah ketemu
  MATCH_QUEUE = MATCH_QUEUE.filter((q) => q.id !== queue_id && q.id !== partner.id);

  console.log('Match ketemu: ' + me.username + ' ketemu ' + partner.username);
  res.json({ ok: true, matched: true, partner: partner.username, mode: me.mode, queue: MATCH_QUEUE.length });
});

app.post('/api/match/leave', (req, res) => {
  const queue_id = req.body && req.body.queue_id;
  const before = MATCH_QUEUE.length;
  MATCH_QUEUE = MATCH_QUEUE.filter((q) => q.id !== queue_id);
  console.log('Match leave, antrian ' + before + ' jadi ' + MATCH_QUEUE.length);
  res.json({ ok: true, queue: MATCH_QUEUE.length });
});

// ============================================================
// BAGIAN 3 - CHAT ORANG BENERAN - KIRIM DAN INBOX
// app.js kirim ke sini, lawan ambil lewat /api/chat/inbox tiap 3 detik
// ============================================================
app.post('/api/chat/send', (req, res) => {
  const from = req.body && req.body.from;
  const to = req.body && req.body.to;
  const text = req.body && req.body.text;
  if (!from || !to || !text) return res.json({ ok: false, error: 'Data chat tidak lengkap' });
  if (!INBOX[to]) INBOX[to] = [];
  INBOX[to].push({ from: from, text: text, time: Date.now() });
  console.log('Chat: ' + from + ' ke ' + to + ' : ' + String(text).substring(0, 60));
  res.json({ ok: true });
});

app.post('/api/chat/inbox', (req, res) => {
  const username = req.body && req.body.username;
  if (!username) return res.json({ ok: true, messages: [] });
  const msgs = INBOX[username] || [];
  // Kosongkan setelah diambil, biar tidak dobel
  INBOX[username] = [];
  res.json({ ok: true, messages: msgs });
});

// ============================================================
// BAGIAN 4 - REGISTER
// ============================================================
app.post('/api/register', async (req, res) => {
  const username = ((req.body && req.body.username) || '').trim();
  const password = (req.body && req.body.password) || '';

  if (!username || !password) return res.json({ ok: false, error: 'Isi username dan password' });
  if (username.length < 3) return res.json({ ok: false, error: 'Username min 3 huruf' });
  if (password.length < 4) return res.json({ ok: false, error: 'Password min 4 karakter' });
  if (username.toLowerCase() === 'guest') return res.json({ ok: false, error: 'Username tidak boleh guest' });

  const db = loadDB();
  if (findUser(db, username)) return res.json({ ok: false, error: 'Username sudah dipakai' });

  const hash = await bcrypt.hash(password, 10);
  const id = Date.now();
  db.users.push({
    id: id,
    username: username,
    password: hash,
    role: 'user',
    banned: false,
    created_at: new Date().toISOString()
  });
  saveDB(db);
  console.log('Register baru: ' + username);
  res.json({ ok: true });
});

// ============================================================
// BAGIAN 5 - LOGIN
// ============================================================
app.post('/api/login', async (req, res) => {
  const username = ((req.body && req.body.username) || '').trim();
  const password = (req.body && req.body.password) || '';
  if (!username || !password) return res.json({ ok: false, error: 'Isi username dan password' });

  const db = loadDB();
  const u = findUser(db, username);
  if (!u) return res.json({ ok: false, error: 'User tidak ditemukan' });
  if (u.banned) return res.json({ ok: false, error: 'Akun diblokir admin' });

  const ok = await bcrypt.compare(password, u.password);
  if (!ok) return res.json({ ok: false, error: 'Password salah' });

  const token = jwt.sign({ id: u.id, username: u.username, role: u.role }, SECRET, { expiresIn: '7d' });
  console.log('Login: ' + u.username + ' role ' + u.role);
  res.json({ ok: true, token: token, user: { id: u.id, username: u.username, role: u.role } });
});

// ============================================================
// BAGIAN 6 - ADMIN - LIST USER
// ============================================================
app.get('/api/admin/users', auth, adminOnly, (req, res) => {
  const db = loadDB();
  const users = db.users.map((u) => {
    return { id: u.id, username: u.username, role: u.role, banned: u.banned, created_at: u.created_at };
  });
  res.json({ ok: true, users: users });
});

// ============================================================
// BAGIAN 7 - ADMIN - STATS
// ============================================================
app.get('/api/admin/stats', auth, adminOnly, (req, res) => {
  const db = loadDB();
  const onlineCount = Object.keys(ONLINE_USERS).length;
  res.json({
    ok: true,
    total_users: db.users.length,
    total_chats: db.chats.length,
    online: onlineCount,
    queue: MATCH_QUEUE.length,
    admin: 'shirow_on'
  });
});

// ============================================================
// BAGIAN 8 - ADMIN - BAN / UNBAN
// ============================================================
app.post('/api/admin/ban', auth, adminOnly, (req, res) => {
  const db = loadDB();
  const targetId = req.body && req.body.id;
  const u = db.users.find((x) => String(x.id) === String(targetId));
  if (!u) return res.json({ ok: false, error: 'User tidak ditemukan' });
  if (u.username === 'shirow_on') return res.json({ ok: false, error: 'Tidak bisa ban admin utama' });
  u.banned = !u.banned;
  saveDB(db);
  console.log('Admin ban toggle: ' + u.username + ' banned=' + u.banned);
  res.json({ ok: true, banned: u.banned });
});

// ============================================================
// BAGIAN 9 - ADMIN - DELETE USER
// ============================================================
app.post('/api/admin/delete', auth, adminOnly, (req, res) => {
  const targetId = req.body && req.body.id;
  let db = loadDB();
  const before = db.users.length;
  db.users = db.users.filter((x) => String(x.id) !== String(targetId) || x.username === 'shirow_on');
  saveDB(db);
  console.log('Admin delete user id ' + targetId + ', dari ' + before + ' jadi ' + db.users.length);
  res.json({ ok: true });
});

// ============================================================
// BAGIAN 10 - START SERVER
// ============================================================
app.listen(PORT, () => {
  console.log('SHIROW v4 jalan di port ' + PORT);
  console.log('Buka http://localhost:' + PORT);
  console.log('Admin login: shirow_on / shirow123');
});
