(function () {
  let selectedMode = 'classic';

  const menuEl = document.getElementById('mainMenu');
  const gameEl = document.getElementById('gameScreen');

  function setActiveMode(mode) {
    selectedMode = mode;
    document.querySelectorAll('.mode-card').forEach(el => {
      el.classList.toggle('active', el.dataset.mode === mode);
    });
  }

  function setActiveLang(lang) {
    document.querySelectorAll('.lang-btn').forEach(el => {
      el.classList.toggle('active', el.dataset.lang === lang);
    });
  }

  function applyLanguage() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      el.textContent = i18n.t(key);
    });
  }

  function startGame() {
    menuEl.classList.add('hidden');
    gameEl.classList.remove('hidden');
    applyLanguage();
    if (typeof initGame === 'function') {
      initGame(selectedMode);
    }
  }

  document.querySelectorAll('.mode-card').forEach(el => {
    el.addEventListener('click', () => setActiveMode(el.dataset.mode));
  });

  document.querySelectorAll('.lang-btn').forEach(el => {
    el.addEventListener('click', () => {
      const lang = el.dataset.lang;
      i18n.setLang(lang);
      setActiveLang(lang);
      applyLanguage();
    });
  });

  document.getElementById('startBtn').addEventListener('click', startGame);

  setActiveMode('classic');
  setActiveLang('zh');
  applyLanguage();
})();
