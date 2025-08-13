'use strict';

(function () {
  const gridEl = document.getElementById('news-grid');
  const emptyEl = document.getElementById('empty-state');
  const categoryFiltersEl = document.getElementById('category-filters');
  const yearEl = document.getElementById('year');

  const manifestUrl = 'news/index.json';
  let allArticles = [];
  let currentCategory = 'all';

  yearEl && (yearEl.textContent = String(new Date().getFullYear()));

  init();

  async function init() {
    const files = await loadManifest();
    const items = await loadAllArticles(files);
    allArticles = items
      .filter(Boolean)
      .map(article => ({ ...article, __id: article.__id || slugify(article.title) }))
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    renderCategoryChips(allArticles);
    renderGrid();
    attachFilterHandlers();
  }

  async function loadManifest() {
    try {
      const res = await fetch(manifestUrl, { cache: 'no-store' });
      if (!res.ok) throw new Error('Не удалось загрузить список материалов');
      const list = await res.json();
      if (!Array.isArray(list)) throw new Error('Неверный формат manifest');
      return list;
    } catch (e) {
      console.error(e);
      return [];
    }
  }

  async function loadAllArticles(files) {
    const promises = files.map(async (file) => {
      try {
        const res = await fetch(`news/${file}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`Ошибка загрузки ${file}`);
        const json = await res.json();
        return { ...json, __file: file, __id: file.replace(/\.json$/,'') };
      } catch (e) {
        console.warn('Пропущен файл', file, e);
        return null;
      }
    });
    return Promise.all(promises);
  }

  function renderCategoryChips(items) {
    const categories = Array.from(new Set(items.map(i => i.category).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'ru'));
    categoryFiltersEl.innerHTML = '';
    for (const cat of categories) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.dataset.category = cat;
      btn.textContent = cat;
      categoryFiltersEl.appendChild(btn);
    }
  }

  function renderGrid() {
    const items = currentCategory === 'all' ? allArticles : allArticles.filter(i => i.category === currentCategory);

    gridEl.innerHTML = '';

    items.forEach((article, index) => {
      if (index === 4) {
        gridEl.appendChild(createInlineBanner());
      }
      gridEl.appendChild(createCard(article));
    });

    emptyEl.hidden = items.length > 0;
  }

  function createCard(article) {
    const card = document.createElement('article');
    card.className = 'card';

    const link = document.createElement('a');
    link.href = `article.html?id=${encodeURIComponent(article.__id)}`;
    link.className = 'card__link';

    const category = document.createElement('div');
    category.className = 'card__category';
    category.textContent = article.category || 'Без категории';

    const title = document.createElement('h2');
    title.className = 'card__title';
    title.textContent = article.title;

    const subtitle = document.createElement('p');
    subtitle.className = 'card__subtitle';
    subtitle.textContent = article.subtitle || '';

    const meta = document.createElement('div');
    meta.className = 'card__meta';
    meta.textContent = formatDate(article.date);

    link.appendChild(category);
    link.appendChild(title);
    link.appendChild(subtitle);
    link.appendChild(meta);

    card.appendChild(link);
    return card;
  }

  function createInlineBanner() {
    const a = document.createElement('a');
    a.className = 'banner banner--inline';
    a.href = 'https://alfabank.ru/?utm_source=ref&utm_medium=banner&utm_campaign=ip-biz&banner=inline';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', 'Реклама: Альфа-Банк');
    const span = document.createElement('span');
    span.className = 'banner__label';
    span.textContent = 'Реклама — Альфа-Банк';
    a.appendChild(span);
    return a;
  }

  function attachFilterHandlers() {
    const nav = document.querySelector('.categories');
    nav.addEventListener('click', (e) => {
      const target = e.target;
      if (target && target.matches('.chip')) {
        const cat = target.dataset.category || 'all';
        currentCategory = cat;
        for (const btn of nav.querySelectorAll('.chip')) btn.classList.remove('chip--active');
        target.classList.add('chip--active');
        renderGrid();
      }
    });
  }

  function formatDate(dateStr) {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return dateStr;
    }
  }

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-');
  }
})();