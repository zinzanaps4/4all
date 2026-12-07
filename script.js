let selectedHen = localStorage.getItem('jbFlavor') || 'GoldHEN';
let currentFw = '9.00';
let isPS4 = false;

function logConsole(msg) {
  const el = document.getElementById('console');
  if (!el) return;
  if (el.textContent === 'Waiting for user action...') el.textContent = '';
  el.textContent += `[Zinzana-Store] ${msg}
`;
  const box = document.getElementById('DebugConsole');
  if (box) box.scrollTop = box.scrollHeight;
}

function saveJbFlavor(val) {
  selectedHen = val;
  localStorage.setItem('jbFlavor', val);
  document.getElementById('goldhen-label-initial').classList.toggle('active', val === 'GoldHEN');
  document.getElementById('PS4HEN-label-initial').classList.toggle('active', val === 'PS4HEN');
  document.getElementById('exploitChainLabel').textContent = `Selected: ${selectedHen} | FW ${currentFw}`;
}

function manualFwChange(fw) {
  currentFw = fw;
  document.getElementById('fwBadge').textContent = `FW: ${fw}`;
  document.getElementById('exploitChainLabel').textContent = `Selected: ${selectedHen} | FW ${currentFw}`;
  logConsole(`Firmware manually set to ${fw}`);
}

async function runPayload(title, fileName) {
  logConsole(`Loading ${title} (${fileName}) for FW ${currentFw}...`);
  const paths = [`payloads/${currentFw}/${fileName}`, `payloads/${fileName}`];
  let found = null;
  for (const p of paths) {
    try {
      const r = await fetch(p, { cache: 'no-store' });
      if (r.ok) {
        const buf = await r.arrayBuffer();
        found = `${p} (${buf.byteLength} bytes)`;
        break;
      }
    } catch (_) {}
  }
  if (found) {
    logConsole(`Ready: ${found}`);
  } else {
    logConsole(`File ${fileName} not found in payloads/ folder.`);
  }
}

function startJailbreak() {
  const startLabel = document.getElementById('click-to-start-text');
  startLabel.textContent = 'Running...';
  const bin = selectedHen === 'PS4HEN' ? 'ps4hen.bin' : 'goldhen.bin';
  runPayload(selectedHen, bin).finally(() => {
    setTimeout(() => {
      startLabel.textContent = 'Click to start';
    }, 700);
  });
}

function switchTab(tabName, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  ['tools', 'homebrew', 'linux'].forEach(t => {
    document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== tabName);
  });
}

function togglePopup(id) {
  document.getElementById(id).classList.toggle('hidden');
}

const themes = [
  { accent: '#3b82f6', text: '#60a5fa' },
  { accent: '#10b981', text: '#34d399' },
  { accent: '#f59e0b', text: '#fbbf24' },
  { accent: '#8b5cf6', text: '#a78bfa' }
];
let themeIdx = 0;
function cycleThemeColor() {
  themeIdx = (themeIdx + 1) % themes.length;
  document.documentElement.style.setProperty('--accent', themes[themeIdx].accent);
  document.documentElement.style.setProperty('--accent-text', themes[themeIdx].text);
}

async function updateOfflineCache() {
  const btn = document.getElementById('updateCache');
  if (btn) btn.textContent = 'Updating...';
  logConsole('Updating offline cache...');

  if ('caches' in window) {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    } catch (_) {}
  }

  if ('serviceWorker' in navigator) {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const r of regs) {
        await r.update();
      }
    } catch (_) {}
  }

  const appCache = window.applicationCache;
  if (appCache) {
    try {
      if (appCache.status === appCache.UPDATEREADY) {
        appCache.swapCache();
      } else {
        appCache.update();
      }
    } catch (_) {}
  }

  setTimeout(() => {
    if (btn) btn.textContent = 'Update Cache';
    logConsole('Cache updated. Reloading...');
    location.reload();
  }, 650);
}

document.addEventListener('DOMContentLoaded', () => {
  const ua = navigator.userAgent || '';
  const ps4Match = ua.match(/PlayStation 4[\/\s]([0-9]+\.[0-9]+)/i);
  const fwEl = document.getElementById('PS4FW');
  const selectEl = document.getElementById('ps4FwSelect');

  if (ps4Match && ps4Match[1]) {
    isPS4 = true;
    currentFw = ps4Match[1];
    fwEl.textContent = `PS4 detected — Firmware ${currentFw}`;
    fwEl.classList.add('ok');
    selectEl.value = currentFw;
  } else {
    let plat = 'Windows';
    if (/Android/i.test(ua)) plat = 'Android';
    else if (/iPhone|iPad/i.test(ua)) plat = 'iOS';
    else if (/Mac/i.test(ua)) plat = 'macOS';
    else if (/Linux/i.test(ua)) plat = 'Linux';
    fwEl.textContent = `You are not on a PS4, platform: ${plat}`;
  }

  document.getElementById('fwBadge').textContent = `FW: ${currentFw}`;
  saveJbFlavor(selectedHen);

  const autoCheck = document.getElementById('autoJbCheck');
  autoCheck.checked = localStorage.getItem('autoJb') === 'true';
  if (isPS4 && autoCheck.checked) {
    setTimeout(startJailbreak, 1200);
  }
});


// Register Service Worker for offline caching
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then(() => {
      logConsole('Offline cache (Service Worker) active.');
    }).catch(() => {});
  });
}
