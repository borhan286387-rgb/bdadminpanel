const ADMIN_PIN = '@borhan302900@.?';
const STORAGE_KEY = 'bd_admin_panel_pro_v2';
let currentFilter = 'all';

let keys = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || [
  {
    id: crypto.randomUUID(),
    key: '5S-LVKD-WXSC-MFHY-WDER',
    note: 'VIP Master License',
    plan: 'Lifetime',
    status: 'active',
    devices: 0,
    maxDevices: 1,
    createdAt: 'Today'
  }
];

// Auth Check on Page Load
if (sessionStorage.getItem('bd_admin_unlocked') === '1') {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
}

function handleLogin(e) {
  e.preventDefault();
  const val = document.getElementById('pinInput').value.trim();
  if (val === ADMIN_PIN) {
    sessionStorage.setItem('bd_admin_unlocked', '1');
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    renderKeys();
  } else {
    document.getElementById('loginError').classList.remove('hidden');
  }
}

function logout() {
  sessionStorage.removeItem('bd_admin_unlocked');
  location.reload();
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
  renderKeys();
}

function showToast(msg) {
  const el = document.getElementById('toast');
  document.getElementById('toastText').textContent = msg;
  el.classList.remove('hidden');
  el.classList.add('flex');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    el.classList.add('hidden');
    el.classList.remove('flex');
  }, 2400);
}

function randomBlock(len = 4) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function makeKeyString() {
  return `${randomBlock(2)}-${randomBlock(4)}-${randomBlock(4)}-${randomBlock(4)}-${randomBlock(4)}`;
}

function openModal() {
  const m = document.getElementById('keyModal');
  m.classList.remove('hidden');
  m.classList.add('flex');
}

function closeModal() {
  const m = document.getElementById('keyModal');
  m.classList.add('hidden');
  m.classList.remove('flex');
}

function generateKeys() {
  const count = Math.min(25, Math.max(1, parseInt(document.getElementById('keyCount').value || '1', 10)));
  const maxDevices = parseInt(document.getElementById('maxDevices').value || '1', 10);
  const plan = document.getElementById('keyPlan').value;
  const note = document.getElementById('keyNote').value.trim() || 'Standard User';
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

  for (let i = 0; i < count; i++) {
    keys.unshift({
      id: crypto.randomUUID(),
      key: makeKeyString(),
      note,
      plan,
      status: 'active',
      devices: 0,
      maxDevices,
      createdAt: dateStr
    });
  }
  document.getElementById('keyNote').value = '';
  saveAndRender();
  closeModal();
  showToast(`${count} key(s) generated successfully!`);
}

function copyKey(k) {
  navigator.clipboard.writeText(k);
  showToast(`Copied: ${k}`);
}

function copyAllKeys() {
  if (!keys.length) return showToast('No keys available');
  navigator.clipboard.writeText(keys.map(x => x.key).join('\n'));
  showToast(`Copied all ${keys.length} license keys`);
}

function resetDevice(id) {
  keys = keys.map(x => x.id === id ? { ...x, devices: 0 } : x);
  saveAndRender();
  showToast('Device slot reset to 0');
}

function deleteKey(id) {
  keys = keys.filter(x => x.id !== id);
  saveAndRender();
  showToast('License key permanently deleted');
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(keys, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'bdadminpanel-keys.json';
  a.click();
  showToast('Backup JSON downloaded');
}

function setFilter(f) {
  currentFilter = f;
  ['all', 'active', 'used'].forEach(tab => {
    const el = document.getElementById(`tab-${tab}`);
    if (tab === f) {
      el.className = 'px-3.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 text-white transition';
    } else {
      el.className = 'px-3.5 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-white transition';
    }
  });
  renderKeys();
}

function renderKeys() {
  const q = (document.getElementById('searchInput').value || '').trim().toLowerCase();
  const filtered = keys.filter(x => {
    const matchText = x.key.toLowerCase().includes(q) || (x.note || '').toLowerCase().includes(q);
    if (!matchText) return false;
    if (currentFilter === 'active') return x.status === 'active';
    if (currentFilter === 'used') return x.devices > 0;
    return true;
  });

  const totalDevices = keys.reduce((acc, x) => acc + x.devices, 0);
  const totalCapacity = keys.reduce((acc, x) => acc + x.maxDevices, 0);

  document.getElementById('statTotal').textContent = keys.length;
  document.getElementById('navBadge').textContent = keys.length;
  document.getElementById('statActive').textContent = keys.filter(x => x.status === 'active').length;
  document.getElementById('statDevices').textContent = totalDevices;
  document.getElementById('statFree').textContent = Math.max(0, totalCapacity - totalDevices);

  const container = document.getElementById('keysList');
  if (!filtered.length) {
    container.innerHTML = `<div class="glass rounded-2xl p-10 text-center text-xs text-zinc-400">No license keys found. Click "+ New Key" to generate one.</div>`;
    return;
  }

  container.innerHTML = filtered.map(item => `
    <div class="glass glass-hover rounded-2xl p-4 sm:px-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 animate-fade-up">
      <div class="space-y-1.5">
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="font-mono text-sm font-bold tracking-wider text-white">${item.key}</span>
          <button onclick="copyKey('${item.key}')" class="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-zinc-800/90 hover:bg-emerald-500/20 hover:text-emerald-300 text-zinc-300 border border-zinc-700/60 transition">Copy</button>
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 flex items-center gap-1.5">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>${item.status}
          </span>
        </div>
        <div class="flex items-center gap-3 text-[11px] text-zinc-400">
          <span>👤 ${item.note || 'User'}</span>
          <span>•</span>
          <span class="text-zinc-300">${item.plan || 'Lifetime'}</span>
          <span>•</span>
          <span>Added ${item.createdAt || 'Today'}</span>
        </div>
      </div>

      <div class="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-zinc-800/70">
        <div class="px-3 py-1.5 rounded-xl bg-zinc-900/90 border border-zinc-800 text-xs font-mono text-zinc-400">
          Devices <strong class="text-white">${item.devices}/${item.maxDevices}</strong>
        </div>
        <button onclick="resetDevice('${item.id}')" class="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 transition">Reset</button>
        <button onclick="deleteKey('${item.id}')" class="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition">Delete</button>
      </div>
    </div>
  `).join('');
}

renderKeys();
