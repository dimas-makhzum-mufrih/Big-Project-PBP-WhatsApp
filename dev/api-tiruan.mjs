// API tiruan untuk menguji tampilan tanpa server asli. Tanpa dependensi.
//   node dev/api-tiruan.mjs            (port 8787)
// Lalu buka halaman lewat localhost dengan ?api=tiruan, mis. http://localhost:5173/pages/auth/login.html?api=tiruan
// Masuk dengan email dan sandi apa saja. Data hanya di memori, hilang saat server dimatikan.
// Yang ditiru: akun, profil, preferensi, teman, pesan pribadi. Sisanya dijawab kosong. WebSocket tidak ada (pesan baru tidak datang sendiri).
import http from 'node:http';

const PORT = Number(process.env.PORT) || 8787;
const aku = { id: 'u-aku', name: 'Kamu (uji)', username: 'kamu', email: 'kamu@contoh.test', emailVerified: true, image: null };
const teman = [
  { userId: 'u-lina', username: 'lina', displayName: 'Lina', avatar: null },
  { userId: 'u-bayu', username: 'bayu', displayName: 'Bayu', avatar: null },
  { userId: 'u-sari', username: 'sari', displayName: 'Sari', avatar: null },
];
let profil = { username: aku.username, displayName: aku.name, bio: 'Akun uji lokal', avatar: null, banner: null, isPublic: true };
let prefs = { theme: 'light', textSize: 'medium', chatListSort: 'recent', chatListFilter: 'all', notifyDirectMessages: true, notifyChannels: true, notifyMentions: true, settings: {} };
let privasi = { photoVisibility: 'everyone', onlineStatusVisibility: 'everyone', lastSeenVisibility: 'everyone' };
const convPref = { favorite: false, archived: false, markedUnread: false, notificationLevel: 'all', mutedUntil: null, disappearingSeconds: null, sortOrder: 0 };
const pesan = []; let n = 0;
const pins = new Set();
const buat = (dari, ke, text, menit = 0) => {
  const m = { id: 'm' + ++n, senderId: dari, recipientId: ke, text, createdAt: new Date(Date.now() - menit * 60000).toISOString(), status: dari === aku.id ? 'sent' : 'read', reactions: [], replyTo: null };
  pesan.push(m); return m;
};
buat('u-lina', aku.id, 'Halo! Ini pesan contoh dari akun tiruan.', 30);
buat(aku.id, 'u-lina', 'Halo Lina, tampilannya sudah rapi belum?', 28);
buat('u-lina', aku.id, 'Sudah, coba ganti tema di Pengaturan.', 26);
buat('u-bayu', aku.id, 'Tugas PBP dikumpulkan hari apa?', 300);

const peer = (m) => (m.senderId === aku.id ? m.recipientId : m.senderId);
const kirim = (res, code, body) => {
  res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' });
  res.end(code === 204 ? undefined : JSON.stringify(body ?? {}));
};
const baca = (req) => new Promise((ok) => { let s = ''; req.on('data', (c) => (s += c)); req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch { ok({}); } }); });

http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return kirim(res, 204);
  const u = new URL(req.url, 'http://x'); const k = u.pathname.replace(/^\/api\//, '').replace(/\/$/, ''); const M = req.method; const b = M === 'GET' ? {} : await baca(req);
  console.log(M, '/' + k);
  const sesi = { session: { token: 'token-uji', id: 's1' }, user: aku };
  if (k === 'auth/sign-in/email') return kirim(res, 200, { token: 'token-uji', user: aku });
  if (k === 'auth/sign-up/email') return kirim(res, 200, { token: 'token-uji', user: aku });
  if (k.startsWith('auth/email-otp')) return kirim(res, 200, { status: true, token: 'token-uji', user: aku });
  if (k === 'auth/get-session') return kirim(res, 200, sesi);
  if (k === 'auth/sign-out') return kirim(res, 200, { success: true });
  if (k === 'auth/list-sessions') return kirim(res, 200, [{ id: 's1', token: 'token-uji', userAgent: 'Browser uji', createdAt: new Date().toISOString(), ipAddress: '127.0.0.1' }]);
  if (k === 'me') return kirim(res, 200, { user: aku });
  if (k === 'profile') { if (M === 'PUT') { profil = { ...profil, ...b }; if (b.username) aku.username = b.username; if (b.displayName) aku.name = b.displayName; } return kirim(res, 200, { profile: profil }); }
  if (k === 'preferences') { if (M === 'PUT') prefs = { ...prefs, ...b, settings: { ...prefs.settings, ...(b.settings || {}) } }; return kirim(res, 200, { preferences: prefs }); }
  if (k === 'privacy') { if (M === 'PUT') privasi = { ...privasi, ...b }; return kirim(res, 200, { privacy: privasi }); }
  if (k === 'friends') return kirim(res, 200, { friends: teman });
  if (k === 'friends/requests') return kirim(res, 200, { incoming: [], outgoing: [] });
  if (k === 'servers') return kirim(res, 200, { servers: [] });
  if (k === 'notifications/unread-count') return kirim(res, 200, { unreadCount: 0 });
  if (k === 'notifications') return kirim(res, 200, { notifications: [], nextCursor: null, unreadCount: 0 });
  if (k === 'conversations') return kirim(res, 200, { conversations: [] });
  if (/^conversations\//.test(k)) return kirim(res, 200, { preference: { ...convPref, ...(M === 'PUT' || M === 'PATCH' ? b : {}) } });
  if (k === 'drafts') return kirim(res, 200, { drafts: [] });
  if (/^drafts\//.test(k)) return kirim(res, 200, { draft: null });
  if (k === 'blocks') return kirim(res, 200, { blocked: [] });
  if (k === 'presence' || /^presence\//.test(k)) return kirim(res, 200, { presences: [], presence: { status: 'online', lastSeenAt: null } });
  if (k === 'direct-calls') return kirim(res, 200, { calls: [] });
  let m;
  if ((m = k.match(/^direct-messages\/([^/]+)\/pins$/))) return kirim(res, 200, { messages: pesan.filter((x) => pins.has(x.id) && peer(x) === m[1]) });
  if ((m = k.match(/^direct-messages\/([^/]+)\/(receipts|reactions|pin)$/))) {
    if (m[2] === 'receipts') { pesan.filter((x) => peer(x) && x.senderId !== aku.id).forEach((x) => (x.status = b.status || 'read')); return kirim(res, 200, { status: b.status || 'read', upToMessageId: m[1], updatedCount: 1 }); }
    if (m[2] === 'pin') { M === 'DELETE' ? pins.delete(m[1]) : pins.add(m[1]); return kirim(res, 200, { pinned: M !== 'DELETE', messageId: m[1] }); }
    const p = pesan.find((x) => x.id === m[1]); if (p) { p.reactions = [{ emoji: b.emoji, count: 1, userIds: [aku.id], me: true }]; return kirim(res, 200, { messageId: p.id, reactions: p.reactions }); }
  }
  if ((m = k.match(/^direct-messages\/([^/]+)$/))) {
    if (M === 'GET') return kirim(res, 200, { messages: pesan.filter((x) => peer(x) === m[1]), nextCursor: null });
    if (M === 'POST') return kirim(res, 201, { message: buat(aku.id, m[1], b.text || '') });
    const p = pesan.find((x) => x.id === m[1]);
    if (M === 'PATCH' && p) { p.text = b.text; p.editedAt = new Date().toISOString(); return kirim(res, 200, { message: p }); }
    if (M === 'DELETE' && p) { if (u.searchParams.get('scope') === 'everyone') { p.deletedAt = new Date().toISOString(); p.text = ''; } else pesan.splice(pesan.indexOf(p), 1); return kirim(res, 204); }
  }
  return kirim(res, 200, {});
}).listen(PORT, () => console.log('API tiruan jalan di http://localhost:' + PORT + '/api/  (Ctrl+C untuk berhenti)'));
