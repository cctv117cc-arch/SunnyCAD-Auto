(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#primary-nav');
  const year = document.querySelector('#current-year');
  const languageButton = document.querySelector('.language-toggle');

  const savedTheme = (() => {
    try { return localStorage.getItem('sunny-tools-theme'); } catch { return null; }
  })();
  const initialTheme = savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  function setTheme(theme) {
    root.dataset.theme = theme;
    if (themeButton) {
      const nextTheme = theme === 'dark' ? 'light' : 'dark';
      const label = root.lang === 'en' ? `Switch to ${nextTheme} mode` : `Chuyển sang giao diện ${nextTheme === 'dark' ? 'tối' : 'sáng'}`;
      themeButton.setAttribute('aria-label', label);
      themeButton.title = label;
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = theme === 'dark' ? '#111b23' : '#f2f5f7';
  }

  setTheme(initialTheme);
  themeButton?.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(theme);
    try { localStorage.setItem('sunny-tools-theme', theme); } catch { /* Preference still applies for this visit. */ }
  });

  function setLanguage(language) {
    root.lang = language;
    document.querySelectorAll('[data-en][data-vi]').forEach((element) => {
      element.textContent = element.dataset[language];
    });
    if (languageButton) {
      const nextLanguage = language === 'vi' ? 'en' : 'vi';
      languageButton.setAttribute('aria-label', nextLanguage === 'en' ? 'Switch language to English' : 'Chuyển ngôn ngữ sang tiếng Việt');
      languageButton.title = nextLanguage === 'en' ? 'Switch language' : 'Đổi ngôn ngữ';
    }
    try { localStorage.setItem('sunny-tools-language', language); } catch { /* Language still applies for this visit. */ }
  }

  let initialLanguage = root.lang || 'vi';
  try { initialLanguage = localStorage.getItem('sunny-tools-language') || initialLanguage; } catch { /* Use Vietnamese when storage is unavailable. */ }
  if (!['vi', 'en'].includes(initialLanguage)) initialLanguage = 'vi';
  setLanguage(initialLanguage);
  languageButton?.addEventListener('click', () => setLanguage(root.lang === 'vi' ? 'en' : 'vi'));

  menuButton?.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', root.lang === 'en' ? (isOpen ? 'Open menu' : 'Close menu') : (isOpen ? 'Mở menu' : 'Đóng menu'));
    nav?.classList.toggle('is-open', !isOpen);
  });

  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', root.lang === 'en' ? 'Open menu' : 'Mở menu');
  }));
  if (year) year.textContent = String(new Date().getFullYear());
})();
