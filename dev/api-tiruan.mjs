// API tiruan untuk menguji tampilan tanpa server asli. Tanpa dependensi, butuh Node 18+.
//
//   node dev/api-tiruan.mjs                    (port 3000)
//   PORT=9000 node dev/api-tiruan.mjs          (ganti port)
//   BALAS_OTOMATIS=0 node dev/api-tiruan.mjs   (teman tidak membalas sendiri)
//
// Cara memakai dan tombol pindah API: lihat dev/README.md.
// Masuk dengan email dan sandi apa saja. Data hanya di memori dan hilang saat server dimatikan.
//
// Yang ditiru:
//   akun, profil, preferensi, privasi, notifikasi kosong
//   teman (3 teman + 1 permintaan masuk), pesan pribadi lengkap (kirim, edit, hapus, reaksi, sematan, centang)
//   grup "Kelas PBP": 2 channel teks + 1 channel suara, anggota, pesan, sematan
//   riwayat panggilan pribadi
//   papan gambar: /api/boards (+ ops) dan /ws/board; Lina ikut menggambar hati saat papan dibuka
//   WebSocket /ws/user, /ws/dm, /ws/channel (event "connected", pesan baru, balasan otomatis teman)
// Yang tidak ditiru: LiveKit (panggilan sungguhan), lampiran/S3, email OTP, Google login.
import http from 'node:http';
import crypto from 'node:crypto';

const PORT = Number(process.env.PORT) || 3000;
const BALAS_OTOMATIS = process.env.BALAS_OTOMATIS !== '0';

// ---------------------------------------------------------------- data awal
const aku = { id: 'u-aku', name: 'Kamu (uji)', username: 'kamu', email: 'kamu@contoh.test', emailVerified: true, image: null };
const orang = {
  'u-lina': { userId: 'u-lina', username: 'lina', displayName: 'Lina', avatar: null },
  'u-bayu': { userId: 'u-bayu', username: 'bayu', displayName: 'Bayu', avatar: null },
  'u-sari': { userId: 'u-sari', username: 'sari', displayName: 'Sari', avatar: null },
};
let teman = Object.values(orang);
let masuk = [{ id: 'u-dimas', userId: 'u-dimas', username: 'dimas', displayName: 'Dimas', avatar: null }];
let keluar = [];
let profil = { username: aku.username, displayName: aku.name, bio: 'Akun uji lokal', avatar: null, banner: null, isPublic: true };
let prefs = { theme: 'light', textSize: 'medium', chatListSort: 'recent', chatListFilter: 'all', notifyDirectMessages: true, notifyChannels: true, notifyMentions: true, settings: {} };
let privasi = { photoVisibility: 'everyone', onlineStatusVisibility: 'everyone', lastSeenVisibility: 'everyone' };
const convPref = { favorite: false, archived: false, markedUnread: false, notificationLevel: 'all', mutedUntil: null, disappearingSeconds: null, sortOrder: 0 };


// ---- polling dan lokasi (dipakai tombol + di chat dan grup)
const TEMA_PREMIUM = new Set(['pastelparty', 'keplerazure', 'liquidglass', 'goldenhour', 'mapleamber', 'gameboy', 'terminal', 'synthwave', 'nebula', 'supernova', 'stardust', 'aurora', 'glacier', 'noir', 'ivory']);
let premium = { active: false, plan: null, expiresAt: null };
const premiumKeadaan = () => ({ ...premium });
const polls = new Map();
let np = 0;
const lampiranPesan = (x, b) => {
  if (b.location) x.location = b.location;
  if (b.poll) {
    const id = 'pl' + ++np;
    const poll = { id, question: b.poll.question, allowMultiple: !!b.poll.allowMultiple, anonymous: !!b.poll.anonymous, closedAt: null,
      options: (b.poll.options || []).map((label, i) => ({ id: id + 'o' + i, label, votes: 0, votedByMe: false })) };
    polls.set(id, poll);
    x.poll = poll;
  }
  return x;
};

const pesan = [];
let n = 0;
const pins = new Set();
const menit = (m) => new Date(Date.now() - m * 60000).toISOString();
const buat = (dari, ke, text, m = 0) => {
  const x = { id: 'm' + ++n, senderId: dari, recipientId: ke, text, createdAt: menit(m), status: dari === aku.id ? 'sent' : 'read', reactions: [], replyTo: null };
  pesan.push(x);
  return x;
};
buat('u-lina', aku.id, 'Halo! Ini pesan contoh dari akun tiruan.', 30);
buat(aku.id, 'u-lina', 'Halo Lina, tampilannya sudah rapi belum?', 28);
buat('u-lina', aku.id, 'Sudah, coba ganti tema di Pengaturan.', 26);
buat('u-bayu', aku.id, 'Tugas PBP dikumpulkan hari apa?', 300);

// grup
const server = { id: 's-pbp', name: 'Kelas PBP', description: 'Ruang diskusi tugas akhir PBP', icon: null, ownerId: aku.id, role: 'owner', membersCanInvite: true, createdAt: menit(9000), joinedAt: menit(9000) };
let channels = [
  { id: 'c-umum', name: 'umum', kind: 'text', position: 0, categoryId: null, description: 'Obrolan bebas' },
  { id: 'c-tugas', name: 'tugas', kind: 'text', position: 1, categoryId: null, description: 'Info dan deadline tugas' },
  { id: 'c-suara', name: 'ruang-belajar', kind: 'voice', position: 2, categoryId: null, description: '' },
];
let anggota = [
  { userId: aku.id, username: aku.username, displayName: aku.name, avatar: null, role: 'owner', joinedAt: menit(9000) },
  { userId: 'u-lina', username: 'lina', displayName: 'Lina', avatar: null, role: 'admin', joinedAt: menit(8900) },
  { userId: 'u-bayu', username: 'bayu', displayName: 'Bayu', avatar: null, role: 'member', joinedAt: menit(8800) },
  { userId: 'u-sari', username: 'sari', displayName: 'Sari', avatar: null, role: 'member', joinedAt: menit(8700) },
];
const pesanChannel = [];
const pinsChannel = new Set();
const buatCh = (cid, dari, text, m = 0) => {
  const x = { id: 'cm' + ++n, channelId: cid, serverId: server.id, senderId: dari, text, createdAt: menit(m), reactions: [], replyTo: null };
  pesanChannel.push(x);
  return x;
};
buatCh('c-umum', 'u-lina', 'Selamat datang di Kelas PBP!', 200);
buatCh('c-umum', 'u-bayu', 'Ada yang sudah mulai bagian frontend?', 120);
buatCh('c-umum', aku.id, 'Aku sedang rapikan tampilan, nanti dicek bareng.', 90);
buatCh('c-tugas', 'u-lina', 'Deadline pengumpulan Jumat depan.', 60);

const panggilan = [
  { id: 'k1', callerId: 'u-lina', recipientId: aku.id, kind: 'audio', status: 'missed', createdAt: menit(180) },
  { id: 'k2', callerId: aku.id, recipientId: 'u-bayu', kind: 'video', status: 'ended', createdAt: menit(1500), endedAt: menit(1490) },
];

// papan gambar: { board, ops[] } per id. Bentuk data = kontrak di docs/PAPAN_GAMBAR_API.md
const papan = new Map();
const boleh = (b, uid) => b.peserta.includes(uid);
const bolehGambar = (b, uid) => boleh(b, uid) && (uid === b.pembuat || (b.jenis === 'pribadi' ? b.akses?.mode === 'berdua' : b.akses?.mode === 'semua' || (b.akses?.ids || []).includes(uid)));

const peer = (m) => (m.senderId === aku.id ? m.recipientId : m.senderId);

// ---------------------------------------------------------------- WebSocket minimal (tanpa dependensi)
const soket = new Set(); // { s, jenis, peerId, channelId }
const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
function bingkai(teks) {
  const data = Buffer.from(teks);
  const len = data.length;
  let kepala;
  if (len < 126) kepala = Buffer.from([0x81, len]);
  else if (len < 65536) kepala = Buffer.from([0x81, 126, len >> 8, len & 255]);
  else { kepala = Buffer.alloc(10); kepala[0] = 0x81; kepala[1] = 127; kepala.writeBigUInt64BE(BigInt(len), 2); }
  return Buffer.concat([kepala, data]);
}
function kirimWs(c, objek) {
  const b = bingkai(JSON.stringify(objek));
  if (b && !c.s.destroyed) c.s.write(b);
}
function siarkan(saring, objek) {
  for (const c of soket) if (saring(c)) kirimWs(c, objek);
}
function bacaBingkai(buf) {
  // balikan: { opcode, teks } untuk bingkai pertama dari klien (selalu bertopeng)
  if (buf.length < 6) return null;
  const opcode = buf[0] & 15;
  let len = buf[1] & 127, off = 2;
  if (len === 126) { len = buf.readUInt16BE(2); off = 4; } else if (len === 127) { len = Number(buf.readBigUInt64BE(2)); off = 10; }
  const topeng = buf.subarray(off, off + 4); off += 4;
  const isi = Buffer.from(buf.subarray(off, off + len));
  for (let i = 0; i < isi.length; i++) isi[i] ^= topeng[i % 4];
  return { opcode, teks: isi.toString('utf8') };
}

// ---------------------------------------------------------------- bantuan HTTP
const kirim = (res, code, body) => {
  res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' });
  res.end(code === 204 ? undefined : JSON.stringify(body ?? {}));
};
const baca = (req) => new Promise((ok) => { let s = ''; req.on('data', (c) => (s += c)); req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch { ok({}); } }); });

function peristiwaDm(jenis, m) {
  const objek = { type: 'direct_message', event: jenis, message: m };
  siarkan((c) => c.jenis === 'user' || (c.jenis === 'dm' && c.peerId === peer(m)), objek);
}
function peristiwaCh(jenis, m) {
  siarkan((c) => c.jenis === 'channel' && c.channelId === m.channelId, { type: 'channel_message', event: jenis, message: m });
}

const balasan = ['Siap, nanti aku lihat ya.', 'Oke, makasih infonya!', 'Mantap, lanjut.', 'Hehe, noted.', 'Nanti kita bahas bareng di grup.'];
function balasOtomatis(ke) {
  if (!BALAS_OTOMATIS) return;
  setTimeout(() => {
    const m = buat(ke, aku.id, balasan[Math.floor(Math.random() * balasan.length)]);
    peristiwaDm('created', m);
  }, 1600);
}

// ---------------------------------------------------------------- rute HTTP
const srv = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return kirim(res, 204);
  const u = new URL(req.url, 'http://x');
  const k = u.pathname.replace(/^\/api\//, '').replace(/\/$/, '');
  const M = req.method;
  const b = M === 'GET' ? {} : await baca(req);
  console.log(M, '/' + k);
  const sesi = { session: { token: 'token-uji', id: 's1' }, user: aku };
  let m;

  // ---- auth
  if (k === 'auth/sign-in/email') return kirim(res, 200, { token: 'token-uji', user: aku });
  if (k === 'auth/sign-up/email') return kirim(res, 200, { token: 'token-uji', user: aku });
  if (k.startsWith('auth/email-otp')) return kirim(res, 200, { status: true, token: 'token-uji', user: aku });
  if (k === 'auth/get-session') return kirim(res, 200, sesi);
  if (k === 'auth/sign-out') return kirim(res, 200, { success: true });
  if (k === 'auth/list-sessions') return kirim(res, 200, [{ id: 's1', token: 'token-uji', userAgent: 'Browser uji', createdAt: new Date().toISOString(), ipAddress: '127.0.0.1' }]);

  // ---- akun
  if (k === 'me') return kirim(res, 200, { user: aku });
  if (k === 'profile') {
    if (M === 'PUT') { profil = { ...profil, ...b }; if (b.username) aku.username = b.username; if (b.displayName) aku.name = b.displayName; }
    return kirim(res, 200, { profile: profil });
  }
  if (k === 'profile/username-availability' && M === 'GET') {
    const u = (new URL(req.url, 'http://x').searchParams.get('username') || '').toLowerCase();
    return kirim(res, 200, { username: u, available: !['lina', 'bayu', 'sari', 'admin'].includes(u) });
  }
  if (k === 'preferences') {
    if (M === 'PUT' && b.theme && TEMA_PREMIUM.has(b.theme) && !premium.active) return kirim(res, 403, { error: 'premium_required' });
    if (M === 'PUT') prefs = { ...prefs, ...b, settings: { ...prefs.settings, ...(b.settings || {}) } };
    return kirim(res, 200, { preferences: prefs });
  }
  if (k === 'privacy') { if (M === 'PUT') privasi = { ...privasi, ...b }; return kirim(res, 200, { privacy: privasi }); }
  if (k === 'blocks') return kirim(res, 200, { blocked: [] });
  if (k === 'presence' || /^presence\//.test(k)) return kirim(res, 200, { presences: [], presence: { status: 'online', lastSeenAt: null } });
  if (k === 'notifications/unread-count') return kirim(res, 200, { unreadCount: 0 });
  if (k === 'notifications') return kirim(res, 200, { notifications: [], nextCursor: null, unreadCount: 0 });
  if (k === 'conversations') return kirim(res, 200, { conversations: [] });
  if (/^conversations\//.test(k)) return kirim(res, 200, { preference: { ...convPref, ...(M === 'PUT' || M === 'PATCH' ? b : {}) } });
  if (k === 'drafts') return kirim(res, 200, { drafts: [] });
  if (/^drafts\//.test(k)) return kirim(res, 200, { draft: null });

  // ---- teman
  if (k === 'friends') return kirim(res, 200, { friends: teman });
  if (k === 'friends/requests' && M === 'GET') return kirim(res, 200, { incoming: masuk, outgoing: keluar });
  if (k === 'friends/requests' && M === 'POST') {
    keluar.push({ id: 'u-' + b.username, userId: 'u-' + b.username, username: b.username, displayName: b.username, avatar: null });
    return kirim(res, 201, { ok: true });
  }
  if ((m = k.match(/^friends\/requests\/([^/]+)\/(accept|decline|cancel)$/))) {
    const dari = masuk.find((x) => x.id === m[1]);
    if (m[2] === 'accept' && dari) teman = [...teman, { userId: dari.userId, username: dari.username, displayName: dari.displayName, avatar: null }];
    masuk = masuk.filter((x) => x.id !== m[1]);
    keluar = keluar.filter((x) => x.id !== m[1]);
    return kirim(res, 200, { ok: true });
  }
  if (k === 'friends/qr') return kirim(res, 200, { qr: { code: 'kode-uji-0123456789', username: aku.username, expiresAt: new Date(Date.now() + 600000).toISOString() } });
  if ((m = k.match(/^friends\/([^/]+)$/)) && M === 'DELETE') { teman = teman.filter((x) => x.userId !== m[1]); return kirim(res, 204); }
  if (k === 'users/search') {
    const q = (u.searchParams.get('username') || '').toLowerCase();
    return kirim(res, 200, { users: Object.values(orang).filter((x) => x.username.includes(q)).map((x) => ({ id: x.userId, username: x.username, name: x.displayName, image: null })) });
  }

  // ---- grup / server
  if (k === 'servers' && M === 'GET') return kirim(res, 200, { servers: [server] });
  if (k === 'servers' && M === 'POST') return kirim(res, 201, { server: { ...server, id: 's-' + ++n, name: b.name || 'Grup baru' } });
  if ((m = k.match(/^servers\/([^/]+)$/)) && m[1] !== 'invites') {
    if (M === 'PATCH') Object.assign(server, b);
    if (M === 'DELETE') return kirim(res, 204);
    return kirim(res, 200, { server });
  }
  if (/^servers\/[^/]+\/channels$/.test(k)) {
    if (M === 'POST') {
      const c = { id: 'c-' + ++n, name: String(b.name || 'baru').toLowerCase().replace(/\s+/g, '-'), kind: b.kind || 'text', position: channels.length, categoryId: null, description: b.description || '' };
      channels.push(c);
      return kirim(res, 201, { channel: c });
    }
    return kirim(res, 200, { channels, categories: [] });
  }
  if ((m = k.match(/^servers\/([^/]+)\/channels\/([^/]+)$/))) {
    const c = channels.find((x) => x.id === m[2]);
    if (M === 'PATCH' && c) Object.assign(c, b);
    if (M === 'DELETE') { channels = channels.filter((x) => x.id !== m[2]); return kirim(res, 204); }
    return kirim(res, 200, { channel: c });
  }
  if (/^servers\/[^/]+\/members$/.test(k)) {
    if (M === 'POST') {
      const o = Object.values(orang).find((x) => x.userId === b.userId || x.username === b.username);
      const baru = { userId: o?.userId || b.userId, username: o?.username || b.username, displayName: o?.displayName || b.username, avatar: null, role: 'member', joinedAt: new Date().toISOString() };
      anggota.push(baru);
      return kirim(res, 201, { member: baru });
    }
    return kirim(res, 200, { members: anggota });
  }
  if ((m = k.match(/^servers\/([^/]+)\/members\/([^/]+)$/))) {
    if (M === 'DELETE') { anggota = anggota.filter((x) => x.userId !== m[2]); return kirim(res, 204); }
    const a = anggota.find((x) => x.userId === m[2]);
    if (a) Object.assign(a, b);
    return kirim(res, 200, { member: a });
  }
  if (/^servers\/[^/]+\/unread$/.test(k)) return kirim(res, 200, { channels: channels.filter((c) => c.kind === 'text').map((c) => ({ channelId: c.id, unreadCount: 0 })) });
  if (/^servers\/[^/]+\/invites$/.test(k)) return kirim(res, 201, { invite: { code: 'UNDANGAN-UJI-1234', expiresAt: null, maxUses: null, uses: 0 } });
  if (/^servers\/[^/]+\/channels\/[^/]+\/voice-token$/.test(k)) return kirim(res, 501, { error: 'LiveKit tidak ditiru di API tiruan.' });
  if ((m = k.match(/^servers\/([^/]+)\/channels\/([^/]+)\/pins$/))) return kirim(res, 200, { messages: pesanChannel.filter((x) => x.channelId === m[2] && pinsChannel.has(x.id)) });
  if ((m = k.match(/^servers\/([^/]+)\/channels\/([^/]+)\/messages\/search$/))) {
    const q = (u.searchParams.get('q') || '').toLowerCase();
    return kirim(res, 200, { messages: pesanChannel.filter((x) => x.channelId === m[2] && x.text.toLowerCase().includes(q)) });
  }
  if ((m = k.match(/^servers\/([^/]+)\/channels\/([^/]+)\/messages\/([^/]+)\/(pin|reactions)(?:\/([^/]+))?$/))) {
    const x = pesanChannel.find((p) => p.id === m[3]);
    if (m[4] === 'pin') { M === 'DELETE' ? pinsChannel.delete(m[3]) : pinsChannel.add(m[3]); return kirim(res, 200, { pinned: M !== 'DELETE', messageId: m[3] }); }
    if (x) { x.reactions = M === 'DELETE' ? [] : [{ emoji: b.emoji, count: 1, userIds: [aku.id], me: true }]; return kirim(res, 200, { messageId: x.id, reactions: x.reactions }); }
  }
  if ((m = k.match(/^servers\/([^/]+)\/channels\/([^/]+)\/messages(?:\/([^/]+))?$/))) {
    const cid = m[2], mid = m[3];
    if (!mid && M === 'GET') return kirim(res, 200, { messages: pesanChannel.filter((x) => x.channelId === cid), nextCursor: null });
    if (!mid && M === 'POST') { const x = lampiranPesan(buatCh(cid, aku.id, b.text || ''), b); peristiwaCh('created', x); return kirim(res, 201, { message: x }); }
    const x = pesanChannel.find((p) => p.id === mid);
    if (M === 'PATCH' && x) { x.text = b.text; x.editedAt = new Date().toISOString(); peristiwaCh('updated', x); return kirim(res, 200, { message: x }); }
    if (M === 'DELETE' && x) {
      if (u.searchParams.get('scope') === 'everyone') { x.deletedAt = new Date().toISOString(); x.text = ''; peristiwaCh('deleted', x); }
      else pesanChannel.splice(pesanChannel.indexOf(x), 1);
      return kirim(res, 204);
    }
  }
  if (/^channels\/[^/]+\/read-state$/.test(k)) return kirim(res, 200, { ok: true });

  // ---- uji statistik penyimpanan (hanya di sandbox)
  if (k === 'backup' && M === 'GET') return kirim(res, 200, { backup: { version: 1, exportedAt: new Date().toISOString(),
    servers: [{ id: server.id, name: server.name, description: '', channels: channels.map((c) => ({ id: c.id, name: c.name, kind: c.kind })) }],
    directMessages: pesan.map((x) => ({ id: x.id, senderId: x.senderId || x.sender || 'u-lina', recipientId: x.recipientId || 'u-aku', text: x.text || '' })),
    channelMessages: pesanChannel.map((x) => ({ id: x.id, channelId: x.channelId, text: x.text || '' })) } });
  if (k === 'attachments' && M === 'GET') {
    const t = u.searchParams.get('targetId');
    const tipe = [['image/jpeg', 'foto.jpg', 2400000], ['image/png', 'ss.png', 820000], ['video/mp4', 'klip.mp4', 9100000], ['audio/webm', 'vn.webm', 140000], ['application/pdf', 'laporan.pdf', 530000]];
    const hit = t.length % 3 + 2;
    return kirim(res, 200, { attachments: tipe.slice(0, hit).map((x, i) => ({ id: t + i, targetType: u.searchParams.get('targetType'), targetId: t, fileName: x[1], mimeType: x[0], sizeBytes: x[2] + t.length * 1000 })) });
  }
  // ---- premium
  if (k === 'premium' && M === 'GET') return kirim(res, 200, { premium: premiumKeadaan() });
  if (k === 'premium/activate' && M === 'POST') { premium = { active: true, plan: 'premium', expiresAt: null }; return kirim(res, 200, { premium: premiumKeadaan() }); }
  if (k === 'premium/cancel' && M === 'POST') { premium = { active: false, plan: 'premium', expiresAt: null }; return kirim(res, 200, { premium: premiumKeadaan() }); }

  // ---- polling
  if ((m = k.match(/^polls\/([^/]+)(?:\/(votes|close))?$/))) {
    const poll = polls.get(m[1]);
    if (!poll) return kirim(res, 404, { error: 'not_found' });
    if (m[2] === 'votes' && M === 'POST') {
      const o = poll.options.find((x) => x.id === b.optionId);
      if (o && !o.votedByMe) {
        if (!poll.allowMultiple) poll.options.forEach((x) => { if (x.votedByMe) { x.votedByMe = false; x.votes--; } });
        o.votedByMe = true; o.votes++;
      }
    }
    if (m[2] === 'votes' && M === 'DELETE') poll.options.forEach((x) => { if (x.votedByMe) { x.votedByMe = false; x.votes--; } });
    if (m[2] === 'close' && M === 'POST') poll.closedAt = new Date().toISOString();
    return kirim(res, 200, { poll });
  }

  // ---- papan gambar
  if (k === 'boards' && M === 'POST') {
    const peserta = [...new Set([aku.id, ...(b.peserta || [])])];
    const id = /^pg_[A-Za-z0-9_-]+$/.test(b.id || '') ? b.id : 'pg_' + Math.random().toString(36).slice(2, 12);
    const board = { id, nama: String(b.nama || 'Papan gambar').slice(0, 80), pembuat: aku.id, jenis: b.jenis || 'pribadi', peserta, akses: b.akses || { mode: 'berdua', ids: [] }, latar: b.latar || 'putih', dibuat: Date.now(), rev: 0, thumb: '' };
    papan.set(id, { board, ops: [], linaSudah: false });
    return kirim(res, 201, { board });
  }
  if ((m = k.match(/^boards\/([^/]+)(?:\/(ops))?$/))) {
    const p = papan.get(m[1]);
    if (!p) return kirim(res, 404, { error: 'Papan tidak ditemukan' });
    if (!boleh(p.board, aku.id)) return kirim(res, 403, { error: 'Bukan peserta papan ini' });
    if (m[2] === 'ops') {
      if (M === 'POST') { if (b.op && !p.ops.some((o) => o.id === b.op.id)) p.ops.push(b.op); return kirim(res, 201, { ok: true }); }
      const after = Number(u.searchParams.get('after') || 0);
      return kirim(res, 200, { ops: p.ops.slice(after), next: p.ops.length });
    }
    if (M === 'PATCH') { Object.assign(p.board, { nama: b.nama ?? p.board.nama, latar: b.latar ?? p.board.latar, akses: b.akses ?? p.board.akses, thumb: b.thumb ?? p.board.thumb, rev: p.board.rev + 1 }); }
    if (M === 'DELETE') { papan.delete(m[1]); return kirim(res, 204); }
    return kirim(res, 200, { board: p.board });
  }

  // ---- panggilan pribadi
  if (k === 'direct-calls') return kirim(res, 200, { calls: panggilan });

  // ---- pesan pribadi
  if ((m = k.match(/^direct-messages\/([^/]+)\/pins$/))) return kirim(res, 200, { messages: pesan.filter((x) => pins.has(x.id) && peer(x) === m[1]) });
  if ((m = k.match(/^direct-messages\/([^/]+)\/(receipts|reactions|pin)(?:\/([^/]+))?$/))) {
    if (m[2] === 'receipts') {
      pesan.filter((x) => peer(x) === m[1] && x.senderId !== aku.id).forEach((x) => (x.status = b.status || 'read'));
      return kirim(res, 200, { status: b.status || 'read', upToMessageId: m[1], updatedCount: 1 });
    }
    if (m[2] === 'pin') { M === 'DELETE' ? pins.delete(m[1]) : pins.add(m[1]); return kirim(res, 200, { pinned: M !== 'DELETE', messageId: m[1] }); }
    const p = pesan.find((x) => x.id === m[1]);
    if (p) { p.reactions = M === 'DELETE' ? [] : [{ emoji: b.emoji, count: 1, userIds: [aku.id], me: true }]; return kirim(res, 200, { messageId: p.id, reactions: p.reactions }); }
  }
  if ((m = k.match(/^direct-messages\/([^/]+)$/))) {
    if (M === 'GET') return kirim(res, 200, { messages: pesan.filter((x) => peer(x) === m[1]), nextCursor: null });
    if (M === 'POST') {
      const x = lampiranPesan(buat(aku.id, m[1], b.text || ''), b);
      if (b.replyToMessageId) x.replyTo = pesan.find((p) => p.id === b.replyToMessageId) || null;
      peristiwaDm('created', x);
      balasOtomatis(m[1]);
      return kirim(res, 201, { message: x });
    }
    const p = pesan.find((x) => x.id === m[1]);
    if (M === 'PATCH' && p) { p.text = b.text; p.editedAt = new Date().toISOString(); peristiwaDm('updated', p); return kirim(res, 200, { message: p }); }
    if (M === 'DELETE' && p) {
      if (u.searchParams.get('scope') === 'everyone') { p.deletedAt = new Date().toISOString(); p.text = ''; peristiwaDm('deleted', p); }
      else pesan.splice(pesan.indexOf(p), 1);
      return kirim(res, 204);
    }
  }
  return kirim(res, 200, {});
});

srv.on('upgrade', (req, s) => {
  const u = new URL(req.url, 'http://x');
  const m = u.pathname.match(/^\/ws\/(user|dm|channel|board)$/);
  const kunciKlien = req.headers['sec-websocket-key'];
  if (!m || !kunciKlien) { s.destroy(); return; }
  const accept = crypto.createHash('sha1').update(kunciKlien + GUID).digest('base64');
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  const c = { s, jenis: m[1], peerId: u.searchParams.get('peerId'), channelId: u.searchParams.get('channelId'), boardId: u.searchParams.get('boardId') };
  soket.add(c);
  console.log('WS', m[1], c.peerId || c.channelId || '');
  kirimWs(c, { type: 'connected' });
  if (c.jenis === 'board') simulasiLina(c);
  s.on('data', (buf) => {
    const f = bacaBingkai(buf);
    if (!f) return;
    if (c.jenis === 'board' && f.opcode === 1) { petaPapan(c, f.teks); return; }
    if (f.opcode === 8) { s.end(); return; }
    if (f.opcode === 9) { s.write(Buffer.from([0x8a, 0])); return; }
    if (f.opcode === 1 && f.teks.includes('"typing"') && c.jenis === 'dm') {
      // saat kamu mengetik, teman terlihat ikut mengetik sebentar
      setTimeout(() => kirimWs(c, { type: 'typing', scope: 'direct', userId: c.peerId }), 300);
    }
  });
  s.on('close', () => soket.delete(c));
  s.on('error', () => soket.delete(c));
});

// papan gambar lewat WebSocket: simpan goresan (k: op), lalu teruskan ke klien lain di papan yang sama.
function petaPapan(c, teks) {
  let d;
  try { d = JSON.parse(teks); } catch { return; }
  const p = papan.get(c.boardId);
  if (!p || d.papan !== c.boardId || !boleh(p.board, aku.id)) return;
  if (['op', 'live', 'live-batal'].includes(d.k) && !bolehGambar(p.board, aku.id)) return;
  if (d.k === 'op' && d.op && !p.ops.some((o) => o.id === d.op.id)) p.ops.push(d.op);
  siarkan((x) => x.jenis === 'board' && x.boardId === c.boardId && x !== c, d);
}
// Pembuktian waktu nyata tanpa dua orang: Lina muncul, lalu menggambar hati.
function simulasiLina(c) {
  const p = papan.get(c.boardId);
  if (!BALAS_OTOMATIS || !p || p.linaSudah || !p.board.peserta.includes('u-lina') || !bolehGambar(p.board, 'u-lina')) return;
  p.linaSudah = true;
  setTimeout(() => kirimWs(c, { k: 'hadir', papan: c.boardId, uid: 'u-lina' }), 1200);
  setTimeout(() => {
    const titik = [];
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * Math.PI * 2;
      titik.push([Math.round((800 + 16 * Math.sin(t) ** 3 * 14) * 10) / 10, Math.round((500 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 14) * 10) / 10]);
    }
    const op = { id: 'lina' + Math.random().toString(36).slice(2, 8), papan: c.boardId, uid: 'u-lina', ts: Date.now(), t: 's', c: '#ec4899', w: 6, h: false, e: false, p: titik };
    p.ops.push(op);
    kirimWs(c, { k: 'op', papan: c.boardId, op });
  }, 3000);
}

srv.listen(PORT, () => console.log('API tiruan jalan di http://localhost:' + PORT + '/api/  (Ctrl+C untuk berhenti)'));
