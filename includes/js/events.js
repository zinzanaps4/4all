document.addEventListener('DOMContentLoaded', function() {
  var fwEl = document.getElementById('PS4FW');
  var ua = navigator.userAgent || '';
  var m = ua.match(/PlayStation 4[\/\s]([0-9]+\.[0-9]+)/i);
  if (fwEl) {
    if (m && m[1]) {
      fwEl.textContent = 'PS4 Firmware ' + m[1];
      fwEl.style.color = '#34d399';
    } else {
      fwEl.textContent = 'You are not on a PS4, platform: ' + (navigator.platform || 'Browser');
      fwEl.style.color = '#f87171';
    }
  }
  var upd = document.getElementById('updateCache');
  if (upd) {
    upd.addEventListener('click', function() {
      var c = document.getElementById('console');
      if (c) c.textContent = '[Zinzana-Store] Cache update triggered...';
    });
  }
});
function settingsPopup() { var o = document.getElementById('settings-popup-overlay'); if (o) o.classList.toggle('hidden'); }
function aboutPopup() { var o = document.getElementById('about-popup-overlay'); if (o) o.classList.toggle('hidden'); }
function themePopup() { var o = document.getElementById('theme-popup-overlay'); if (o) o.classList.toggle('hidden'); }
function chooseFanThreshold() { var o = document.getElementById('choose-fanThreshold-overlay'); if (o) o.classList.toggle('hidden'); }
