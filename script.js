document.addEventListener('DOMContentLoaded', () => {
  const fwButtons = document.querySelectorAll('.fw-btn');
  const selectedFwLabel = document.getElementById('selectedFwLabel');
  const deviceDetectInfo = document.getElementById('deviceDetectInfo');
  const uaBadge = document.getElementById('uaBadge');
  const autoRunCheck = document.getElementById('autoRunCheck');
  const activateBtn = document.getElementById('activateBtn');
  const statusText = document.getElementById('statusText');
  const progressContainer = document.getElementById('progressContainer');
  const progressBar = document.getElementById('progressBar');
  const payloadCards = document.querySelectorAll('.payload-card');

  const supportedFws = ['5.05', '6.72', '7.02', '7.55', '9.00', '11.00'];
  let currentFw = '9.00';
  let isPs4Device = false;

  const savedAuto = localStorage.getItem('zinzana_autorun');
  if (savedAuto !== null) {
    autoRunCheck.checked = savedAuto === 'true';
  }
  autoRunCheck.addEventListener('change', () => {
    localStorage.setItem('zinzana_autorun', autoRunCheck.checked);
  });

  function selectFirmwareUI(fwValue, isAuto) {
    fwButtons.forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.fw === fwValue) {
        btn.classList.add('active');
      }
    });
    currentFw = fwValue;
    selectedFwLabel.textContent = isAuto
      ? `تم التعرف تلقائياً: PS4 ${fwValue}`
      : `الإصدار المحدد يدوياً: PS4 ${fwValue}`;
  }

  function detectPlayStationFirmware() {
    const ua = navigator.userAgent || '';
    uaBadge.textContent = `UA: ${ua.slice(0, 48)}${ua.length > 48 ? '...' : ''}`;

    const ps4Match = ua.match(/PlayStation 4\/([0-9]+\.[0-9]+)/i);

    if (ps4Match && ps4Match[1]) {
      isPs4Device = true;
      const detectedVersion = ps4Match[1];
      const matchedFw = supportedFws.includes(detectedVersion)
        ? detectedVersion
        : (parseFloat(detectedVersion) >= 12.0 ? '12.00+' : detectedVersion);

      selectFirmwareUI(matchedFw, true);
      deviceDetectInfo.textContent = `✅ تم التعرف على جهاز PlayStation 4 بنظام تشغيل ${detectedVersion}`;
      statusText.textContent = `تم ضبط الهوست تلقائياً على PS4 ${detectedVersion}`;

      if (autoRunCheck.checked) {
        statusText.textContent = `جاري التفعيل التلقائي لإصدار ${detectedVersion}...`;
        setTimeout(() => {
          runExploitLoader(`GoldHEN (${detectedVersion})`, `exploits/${detectedVersion}/goldhen.bin`);
        }, 1500);
      }
    } else {
      isPs4Device = false;
      selectFirmwareUI('9.00', false);
      deviceDetectInfo.textContent = '💻 تتصفح من كمبيوتر أو هاتف — الكشف التلقائي يعمل عند الفتح من متصفح PS4';
      statusText.textContent = 'وضع المعاينة — اختر الإصدار يدوياً أو افتح الرابط من PS4';
    }
  }

  fwButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      selectFirmwareUI(btn.dataset.fw, false);
      statusText.textContent = `تم تحديد PS4 ${currentFw} يدوياً — جاهز للتفعيل`;
    });
  });

  async function runExploitLoader(taskName, filePath) {
    progressContainer.style.display = 'block';
    progressBar.style.width = '10%';
    statusText.textContent = `جاري تحضير ${taskName} على إصدار ${currentFw}...`;

    try {
      const response = await fetch(filePath, { method: 'HEAD' });
      if (response.ok) {
        statusText.textContent = `تم العثور على ملف البايلود ${filePath} — جاري الحقن...`;
      }
    } catch (_) {}

    let progress = 15;
    const interval = setInterval(() => {
      progress += 17;
      progressBar.style.width = `${Math.min(progress, 100)}%`;

      if (progress >= 100) {
        clearInterval(interval);
        if (isPs4Device) {
          statusText.textContent = `✅ اكتمل تحضير ${taskName} لـ PS4 ${currentFw} (Zinzana-Store)`;
        } else {
          statusText.textContent = `✅ جاهز: ${taskName} (${currentFw}) — افتح الرابط من متصفح PS4 للتنفيذ الفعلي`;
        }
      }
    }, 160);
  }

  activateBtn.addEventListener('click', () => {
    runExploitLoader(`GoldHEN v2.4b18.3 (${currentFw})`, `exploits/${currentFw}/goldhen.bin`);
  });

  payloadCards.forEach(card => {
    card.addEventListener('click', () => {
      const name = card.dataset.name;
      const file = card.dataset.file;
      runExploitLoader(name, file);
    });
  });

  detectPlayStationFirmware();
});
