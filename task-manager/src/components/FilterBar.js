import { store } from '../store.js';

export function renderFilterBar(container, filter, onFilterChange) {
  const { categories, tags } = store.getState();
  container.innerHTML = '';

  // Category pills
  const catWrap = document.createElement('div');
  catWrap.className = 'filter-group';

  const allCatBtn = document.createElement('button');
  allCatBtn.className = `filter-pill ${!filter.categoryId ? 'active' : ''}`;
  allCatBtn.textContent = 'すべて';
  allCatBtn.addEventListener('click', () => onFilterChange({ ...filter, categoryId: null }));
  catWrap.appendChild(allCatBtn);

  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = `filter-pill ${filter.categoryId === cat.id ? 'active' : ''}`;
    btn.style.setProperty('--cat-color', cat.color);
    btn.textContent = cat.name;
    btn.addEventListener('click', () => onFilterChange({ ...filter, categoryId: cat.id }));
    catWrap.appendChild(btn);
  });

  container.appendChild(catWrap);

  // Tag pills
  if (tags.length > 0) {
    const tagWrap = document.createElement('div');
    tagWrap.className = 'filter-group';

    const allTagBtn = document.createElement('button');
    allTagBtn.className = `filter-pill tag-pill ${!filter.tag ? 'active' : ''}`;
    allTagBtn.textContent = 'タグ: すべて';
    allTagBtn.addEventListener('click', () => onFilterChange({ ...filter, tag: null }));
    tagWrap.appendChild(allTagBtn);

    tags.forEach(tag => {
      const btn = document.createElement('button');
      btn.className = `filter-pill tag-pill ${filter.tag === tag ? 'active' : ''}`;
      btn.textContent = `#${tag}`;
      btn.addEventListener('click', () => onFilterChange({ ...filter, tag }));
      tagWrap.appendChild(btn);
    });

    container.appendChild(tagWrap);
  }
}
