document.addEventListener('DOMContentLoaded', () => {
  const fwButtons = document.querySelectorAll('.fw-btn');
  const selectedFwLabel = document.getElementById('selectedFwLabel');
  const activateBtn = document.getElementById('activateBtn');
  const statusText = document.getElementById('statusText');
  const progressContainer = document.getElementById('progressContainer');
  const progressBar = document.getElementById('progressBar');
  const payloadCards = document.querySelectorAll('.payload-card');

  let currentFw = '9.00';

  // اختيار إصدار السوفت وير
  fwButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      fwButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFw = btn.dataset.fw;
      selectedFwLabel.textContent = `الإصدار المحدد: PS4 ${currentFw}`;
      statusText.textContent = `تم تحديد PS4 ${currentFw} — جاهز للتفعيل`;
    });
  });

  // محاكاة عملية التحميل والتفعيل
  function runLoader(taskName) {
    progressContainer.style.display = 'block';
    progressBar.style.width = '0%';
    statusText.textContent = `جاري تحميل ${taskName} على إصدار ${currentFw}...`;

    let progress = 0;
    const interval = setInterval(() => {
      progress += 15;
      progressBar.style.width = `${Math.min(progress, 100)}%`;

      if (progress >= 100) {
        clearInterval(interval);
        statusText.textContent = `✅ تم تفعيل ${taskName} بنجاح! (Zinzana-Store)`;
      }
    }, 180);
  }

  activateBtn.addEventListener('click', () => {
    runLoader('GoldHEN v2.4b18.3');
  });

  payloadCards.forEach(card => {
    card.addEventListener('click', () => {
      const name = card.dataset.name;
      runLoader(name);
    });
  });
});
