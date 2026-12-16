const defaultStarred = [
  { id: 'msg-1', pengirim: 'Dimas Makhrus', isi: 'Link repo: ://github.com', waktu: '09:38' }
];

function getStarredMessages() {
  const saved = localStorage.getItem('wa_starred_data');
  return saved ? JSON.parse(saved) : defaultStarred;
}

function saveStarredMessages(messages) {
  localStorage.setItem('wa_starred_data', JSON.stringify(messages));
  renderStarredUI();
}

function addStarredMessage(id, pengirim, isi, waktu) {
  const messages = getStarredMessages();
  const exists = messages.some(m => m.id === id);
  if (!exists) {
    messages.unshift({ id, pengirim, isi, waktu });
    saveStarredMessages(messages);
  }
}

function removeStarredMessage(msgId) {
  const messages = getStarredMessages().filter(m => m.id !== msgId);
  saveStarredMessages(messages);
}

function openStarredPanel() {
  document.getElementById('panel-berbintang')?.classList.add('active');
  renderStarredUI();
}

function closeStarredPanel() {
  document.getElementById('panel-berbintang')?.classList.remove('active');
}

function renderStarredUI() {
  const messages = getStarredMessages();
  const starredListEl = document.getElementById('list-pesan-berbintang');
  if (!starredListEl) return;

  if (messages.length === 0) {
    starredListEl.innerHTML = `<div class="wa-starred-empty">Belum ada pesan berbintang.<br>Tandai pesan penting dengan ikon bintang (★).</div>`;
    return;
  }

  starredListEl.innerHTML = messages.map(msg => `
    <div class="wa-starred-item">
      <div class="wa-starred-meta">
        <span><strong>${msg.pengirim}</strong></span>
        <span>${msg.waktu}</span>
      </div>
      <div class="wa-starred-bubble">${msg.isi}</div>
      <div class="wa-starred-footer">
        <span>★ Berbintang</span>
        <button class="wa-btn-star" onclick="removeStarredMessage('${msg.id}')">Hapus Bintang</button>
      </div>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', renderStarredUI);