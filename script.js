let currentHen = localStorage.getItem('znzHen') || 'GoldHEN';
let currentFw = '9.00';
let detectedPs4 = false;

function writeLog(text) {
  const pre = document.getElementById('console');
  if (!pre) return;
  if (pre.textContent === 'Waiting for user action...') {
    pre.textContent = '';
  }
  pre.textContent += `[Zinzana-Store] ${text}\n`;
  const box = document.getElementById('DebugConsole');
  if (box) box.scrollTop = box.scrollHeight;
}

function updateSummary() {
  const lbl = document.getElementById('exploitChainLabel');
  if (lbl) lbl.textContent = `Selected: ${currentHen} | FW ${currentFw}`;
  const badge = document.getElementById('fwBadge');
  if (badge) badge.textContent = `FW: ${currentFw}`;
}

function setHen(flavor) {
  currentHen = flavor;
  localStorage.setItem('znzHen', flavor);
  document.getElementById('goldhen-option').classList.toggle('active', flavor === 'GoldHEN');
  document.getElementById('ps4hen-option').classList.toggle('active', flavor === 'PS4HEN');
  updateSummary();
}

function setFirmware(fw) {
  currentFw = fw;
  updateSummary();
  writeLog(`Firmware set to ${fw}`);
}

async function loadPayload(label, fileName) {
  writeLog(`Fetching ${label} (${fileName}) for FW ${currentFw}...`);
  const candidates = [`payloads/${currentFw}/${fileName}`, `payloads/${fileName}`];
  for (const url of candidates) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        writeLog(`Loaded ${url} (${buf.byteLength} bytes)`);
        return;
      }
    } catch (_) {}
  }
  writeLog(`Payload ${fileName} not found.`);
}

function runSelectedHen() {
  const startText = document.getElementById('click-to-start-text');
  if (startText) startText.textContent = 'Loading...';
  const fileName = currentHen === 'PS4HEN' ? 'ps4hen.bin' : 'goldhen.bin';
  loadPayload(currentHen, fileName).finally(() => {
    setTimeout(() => {
      if (startText) startText.textContent = 'Click to start';
    }, 600);
  });
}

function switchTab(tabId, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  ['tools', 'homebrew', 'linux'].forEach(name => {
    const el = document.getElementById(`tab-${name}`);
    if (el) el.classList.toggle('hidden', name !== tabId);
  });
}

function toggleModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('hidden');
}

const palettes = [
  { accent: '#3b82f6', soft: '#60a5fa' },
  { accent: '#10b981', soft: '#34d399' },
  { accent: '#f59e0b', soft: '#fbbf24' },
  { accent: '#a855f7', soft: '#c084fc' }
];
let paletteIndex = 0;

function cycleAccent() {
  paletteIndex = (paletteIndex + 1) % palettes.length;
  document.documentElement.style.setProperty('--accent', palettes[paletteIndex].accent);
  document.documentElement.style.setProperty('--accent-soft', palettes[paletteIndex].soft);
}

async function updateCache() {
  const btn = document.getElementById('updateCacheBtn');
  if (btn) btn.textContent = 'Updating...';
  writeLog('Refreshing offline cache...');

  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
      const cache = await caches.open('zinzana-store-scratch-v1');
      await cache.addAll(['./', './index.html', './style.css', './script.js', './icon0.png']);
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const reg of regs) {
        await reg.update();
      }
    }
    if (window.applicationCache) {
      try {
        if (window.applicationCache.status === window.applicationCache.UPDATEREADY) {
          window.applicationCache.swapCache();
        } else {
          window.applicationCache.update();
        }
      } catch (_) {}
    }
    writeLog('Cache updated. Reloading...');
  } catch (err) {
    writeLog(`Cache update notice: ${err.message}`);
  }

  setTimeout(() => {
    if (btn) btn.textContent = 'Update Cache';
    location.reload();
  }, 700);
}

document.addEventListener('DOMContentLoaded', () => {
  const ua = navigator.userAgent || '';
  const match = ua.match(/PlayStation 4[\/\s]([0-9]+\.[0-9]+)/i);
  const fwEl = document.getElementById('PS4FW');
  const selectEl = document.getElementById('fwSelect');

  if (match && match[1]) {
    detectedPs4 = true;
    currentFw = match[1];
    if (fwEl) {
      fwEl.textContent = `PS4 detected — Firmware ${currentFw}`;
      fwEl.classList.add('detected');
    }
    if (selectEl) selectEl.value = currentFw;
  } else if (fwEl) {
    let platform = 'Windows';
    if (/Android/i.test(ua)) platform = 'Android';
    else if (/iPhone|iPad/i.test(ua)) platform = 'iOS';
    else if (/Mac/i.test(ua)) platform = 'macOS';
    else if (/Linux/i.test(ua)) platform = 'Linux';
    fwEl.textContent = `You are not on a PS4, platform: ${platform}`;
  }

  const radio = document.querySelector(`input[name="hen"][value="${currentHen}"]`);
  if (radio) radio.checked = true;
  setHen(currentHen);
  updateSummary();

  const toggle = document.getElementById('autoJbToggle');
  if (toggle) {
    toggle.checked = localStorage.getItem('znzAutoJb') === 'true';
    if (detectedPs4 && toggle.checked) {
      setTimeout(runSelectedHen, 1000);
    }
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
