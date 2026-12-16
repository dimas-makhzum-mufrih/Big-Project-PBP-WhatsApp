const defaultChats = [
  { id: 'chat-1', nama: 'Kelompok PBP', pesanTerakhir: 'Jangan lupa push ke GitHub!', waktu: '10:15', archived: false },
  { id: 'chat-2', nama: 'Dimas Makhrus', pesanTerakhir: 'Endpoint API sudah update.', waktu: '09:40', archived: false },
  { id: 'chat-3', nama: 'Grup Info Kuliah', pesanTerakhir: 'Jadwal presentasi minggu depan.', waktu: 'Kemarin', archived: true }
];

function getChats() {
  const saved = localStorage.getItem('wa_chats_data');
  return saved ? JSON.parse(saved) : defaultChats;
}

function saveChats(chats) {
  localStorage.setItem('wa_chats_data', JSON.stringify(chats));
  renderArsipUI();
}

function toggleArchiveChat(chatId) {
  const chats = getChats();
  const target = chats.find(c => c.id === chatId);
  if (target) {
    target.archived = !target.archived;
    saveChats(chats);
  }
}

function openArchivePanel() {
  document.getElementById('panel-arsip')?.classList.add('active');
  renderArsipUI();
}

function closeArchivePanel() {
  document.getElementById('panel-arsip')?.classList.remove('active');
}

function renderArsipUI() {
  const chats = getChats();
  const archivedChats = chats.filter(c => c.archived);

  const countBadge = document.getElementById('archive-count-badge');
  if (countBadge) {
    countBadge.textContent = archivedChats.length > 0 ? archivedChats.length : '';
  }

  const archiveListEl = document.getElementById('list-chat-arsip');
  if (!archiveListEl) return;

  if (archivedChats.length === 0) {
    archiveListEl.innerHTML = `<div class="wa-archive-empty">Tidak ada obrolan yang diarsipkan.</div>`;
    return;
  }

  archiveListEl.innerHTML = archivedChats.map(chat => `
    <div class="wa-archived-item">
      <div class="wa-chat-info">
        <h4>${chat.nama}</h4>
        <p>${chat.pesanTerakhir}</p>
      </div>
      <button class="wa-btn-unarchive" onclick="toggleArchiveChat('${chat.id}')">Keluarkan</button>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', renderArsipUI);