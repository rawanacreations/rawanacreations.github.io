// Sinhala / English. The page is written in Sinhala; every element that changes
// carries its English text in data-en (or data-en-alt / data-en-aria).
// Runs before site.js, which splits the headings into animated words.
(() => {
  const root = document.documentElement, button = document.getElementById('lang');
  const texts = [...document.querySelectorAll('[data-en]')].map(el => ({ el, si: el.innerHTML, en: el.dataset.en }));
  const attrs = [['data-en-alt', 'alt'], ['data-en-aria', 'aria-label']].flatMap(([key, name]) =>
    [...document.querySelectorAll(`[${key}]`)].map(el => ({ el, name, si: el.getAttribute(name), en: el.getAttribute(key) })));
  const description = document.querySelector('meta[name=description]');
  attrs.push({ el: description, name: 'content', si: description.content, en: 'Posters, timetables, reels and Facebook boosting for classes, institutes and businesses. Rawana Creations.' });

  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch {}
  const asked = new URLSearchParams(location.search).get('lang');
  window.lang = [asked, saved].find(x => x === 'en' || x === 'si') || 'si';

  function apply() {
    const lang = window.lang;
    root.lang = lang;
    texts.forEach(t => {
      t.el.innerHTML = t[lang];
      if (window.splitWords && /^H[12]$/.test(t.el.tagName)) window.splitWords(t.el);
    });
    attrs.forEach(a => a.el.setAttribute(a.name, a[lang]));
    button.textContent = lang === 'si' ? 'English' : 'සිංහල';
    button.lang = lang === 'si' ? 'en' : 'si';
    button.setAttribute('aria-label', lang === 'si' ? 'Switch to English' : 'සිංහලට මාරු කරන්න');
  }
  button.onclick = () => {
    window.lang = window.lang === 'si' ? 'en' : 'si';
    try { localStorage.setItem('lang', window.lang); } catch {}
    // Text length differs, so keep the visitor on the part of the page they were reading.
    const parts = [...document.querySelectorAll('main > *')];
    const at = parts.filter(p => p.offsetTop <= scrollY + 1).pop() || parts[0];
    const share = (scrollY - at.offsetTop) / at.offsetHeight;
    apply();
    scrollTo({ top: at.offsetTop + share * at.offsetHeight, behavior: 'instant' });
    dispatchEvent(new Event('langchange'));
  };
  apply();
})();
