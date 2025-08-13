'use strict';

(function () {
  const params = new URLSearchParams(location.search);
  const id = params.get('id');

  const yearEl = document.getElementById('year');
  yearEl && (yearEl.textContent = String(new Date().getFullYear()));

  if (!id) {
    showNotFound();
    return;
  }

  init();

  async function init() {
    try {
      const res = await fetch(`news/${id}.json`, { cache: 'no-store' });
      if (!res.ok) throw new Error('not ok');
      const article = await res.json();
      renderArticle(article);
      document.title = `${article.title} — ИП.Бизнес`;
    } catch (e) {
      console.error(e);
      showNotFound();
    }
  }

  function renderArticle(article) {
    const titleEl = document.getElementById('article-title');
    const subtitleEl = document.getElementById('article-subtitle');
    const dateEl = document.getElementById('article-date');
    const categoryEl = document.getElementById('article-category');
    const contentEl = document.getElementById('article-content');

    titleEl.textContent = article.title;
    subtitleEl.textContent = article.subtitle || '';
    dateEl.textContent = formatDate(article.date);
    categoryEl.textContent = article.category || 'Без категории';

    contentEl.innerHTML = '';
    if (Array.isArray(article.content)) {
      for (const paragraph of article.content) {
        const p = document.createElement('p');
        p.textContent = paragraph;
        contentEl.appendChild(p);
      }
    }
  }

  function showNotFound() {
    document.getElementById('article').hidden = true;
    document.getElementById('not-found').hidden = false;
  }

  function formatDate(dateStr) {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return dateStr;
    }
  }
})();