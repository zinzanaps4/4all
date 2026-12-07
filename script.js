document.addEventListener('DOMContentLoaded', () => {
  const platformStatus = document.getElementById('platformStatus');
  const subStatus = document.getElementById('subStatus');
  const startBtn = document.getElementById('startBtn');
  const emblemTrigger = document.getElementById('emblemTrigger');
  const updateCacheBtn = document.getElementById('updateCacheBtn');
  const optGoldHen = document.getElementById('optGoldHen');
  const optPs4Hen = document.getElementById('optPs4Hen');
  const drawerArrowBtn = document.getElementById('drawerArrowBtn');
  const extraDrawer = document.getElementById('extraDrawer');
  const fwPills = document.querySelectorAll('.fw-pill');
  const miniPayloadBtns = document.querySelectorAll('.mini-p-btn');

  const settingsBtn = document.getElementById('settingsBtn');
  const infoBtn = document.getElementById('infoBtn');
  const themeBtn = document.getElementById('themeBtn');
  const infoModal = document.getElementById('infoModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const closeModalBtn = document.getElementById('closeModalBtn');

  let selectedHen = 'GoldHEN';
  let selectedFw = '9.00';
  let isPs4 = false;
  let platformName = 'Windows';

  const ua = navigator.userAgent || '';
  const ps4Match = ua.match(/PlayStation 4[\/\s]([0-9]+\.[0-9]+)/i);

  if (ps4Match && ps4Match[1]) {
    isPs4 = true;
    selectedFw = ps4Match[1];
    platformStatus.textContent = `PS4 detected — Firmware ${selectedFw}`;
    platformStatus.classList.add('ps4-detected');
    subStatus.textContent = `Auto-selected FW ${selectedFw} • ${selectedHen}`;

    fwPills.forEach(p => {
      p.classList.toggle('active', p.dataset.fw === selectedFw);
    });
  } else {
    if (/Android/i.test(ua)) platformName = 'Android';
    else if (/iPhone|iPad|iPod/i.test(ua)) platformName = 'iOS';
    else if (/Mac/i.test(ua)) platformName = 'macOS';
    else if (/Linux/i.test(ua)) platformName = 'Linux';
    else platformName = 'Windows';

    platformStatus.textContent = `You are not on a PS4, platform: ${platformName}`;
    platformStatus.classList.remove('ps4-detected');
    subStatus.textContent = `Default FW: ${selectedFw} • ${selectedHen}`;
  }

  const payloadFileMap = {
    'GoldHEN': 'goldhen.bin',
    'PS4HEN': 'ps4hen.bin',
    'FTP Server': 'ftp.bin',
    'App2USB': 'app2usb.bin',
    'Disable Updates': 'disable-updates.bin',
    'Orbis Toolbox': 'orbis-toolbox.bin',
    'BinLoader': 'binloader.bin',
    'WebRTE': 'webrte.bin'
  };

  async function loadPayloadFile(labelText, payloadKey) {
    const fileName = payloadFileMap[payloadKey] || 'goldhen.bin';
    const candidatePaths = [
      `payloads/${selectedFw}/${fileName}`,
      `payloads/${fileName}`,
      `${fileName}`
    ];

    startBtn.textContent = 'Loading...';
    subStatus.textContent = `Fetching ${labelText} (${fileName}) for FW ${selectedFw}...`;

    let loadedBuffer = null;
    let foundUrl = null;

    for (const url of candidatePaths) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          loadedBuffer = await res.arrayBuffer();
          foundUrl = url;
          break;
        }
      } catch (_) {}
    }

    setTimeout(() => {
      startBtn.textContent = 'Click to start';
      if (foundUrl && loadedBuffer) {
        const kb = (loadedBuffer.byteLength / 1024).toFixed(1);
        subStatus.textContent = `Loaded ${foundUrl} (${kb} KB) • FW ${selectedFw} Ready`;
      } else {
        subStatus.textContent = `Payload ${fileName} not found for FW ${selectedFw}`;
      }
    }, 550);
  }

  function setHenFlavor(flavor) {
    selectedHen = flavor;
    optGoldHen.classList.toggle('active', flavor === 'GoldHEN');
    optPs4Hen.classList.toggle('active', flavor === 'PS4HEN');
    subStatus.textContent = isPs4
      ? `PS4 FW ${selectedFw} • ${selectedHen}`
      : `Platform: ${platformName} • ${selectedHen} (FW ${selectedFw})`;
  }

  optGoldHen.addEventListener('click', () => setHenFlavor('GoldHEN'));
  optPs4Hen.addEventListener('click', () => setHenFlavor('PS4HEN'));

  function handleStart() {
    loadPayloadFile(selectedHen, selectedHen);
  }

  startBtn.addEventListener('click', handleStart);
  emblemTrigger.addEventListener('click', handleStart);

  updateCacheBtn.addEventListener('click', () => {
    updateCacheBtn.textContent = 'Updating...';
    subStatus.textContent = 'Checking payloads & cache status...';
    setTimeout(() => {
      updateCacheBtn.textContent = 'Update Cache';
      subStatus.textContent = `Cache refreshed • ${selectedHen} (FW ${selectedFw})`;
    }, 650);
  });

  drawerArrowBtn.addEventListener('click', () => {
    const opened = extraDrawer.classList.toggle('open');
    drawerArrowBtn.classList.toggle('open', opened);
  });

  fwPills.forEach(pill => {
    pill.addEventListener('click', () => {
      fwPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      selectedFw = pill.dataset.fw;
      subStatus.textContent = `Selected FW ${selectedFw} • ${selectedHen}`;
    });
  });

  miniPayloadBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const payload = btn.dataset.payload;
      loadPayloadFile(payload, payload);
    });
  });

  function openModal(title, body) {
    modalTitle.textContent = title;
    modalBody.textContent = body;
    infoModal.classList.add('open');
  }

  infoBtn.addEventListener('click', () => {
    openModal(
      'Zinzana-Store — زنزانة ستور',
      'صيانة فورية وتنزيل وتحميل ألعاب بلايستيشن 4 — العنوان: شبرا الخيمة، ش عطية ذكري بجوار مدرسة هدى شعراوي، مدينة عمر بن الخطاب.'
    );
  });

  settingsBtn.addEventListener('click', () => {
    openModal(
      'إعدادات الكشف التلقائي',
      `المنصة المكتشفة: ${platformName} | السوفت وير المحدد: ${selectedFw} | الهين المختار: ${selectedHen}.`
    );
  });

  const accents = ['#2589ff', '#10b981', '#f59e0b', '#a855f7'];
  let accentIdx = 0;
  themeBtn.addEventListener('click', () => {
    accentIdx = (accentIdx + 1) % accents.length;
    document.documentElement.style.setProperty('--accent', accents[accentIdx]);
  });

  closeModalBtn.addEventListener('click', () => infoModal.classList.remove('open'));
  infoModal.addEventListener('click', (e) => {
    if (e.target === infoModal) infoModal.classList.remove('open');
  });
});
