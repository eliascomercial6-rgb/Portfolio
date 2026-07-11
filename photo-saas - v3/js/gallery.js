// gallery.js
// Responsabilidade única: desenhar a grade de miniaturas e abrir o
// lightbox ao clicar. Não busca dados (isso é public-data.js) nem
// controla navegação do lightbox (isso é lightbox.js).

import { open as openLightbox } from './lightbox.js';

/**
 * @param {HTMLElement} container
 * @param {Array} photos - fotos já publicadas (ver public-data.js)
 */
export function renderGallery(container, photos) {
  if (!photos.length) {
    container.innerHTML = '<p class="gallery-empty">Nenhuma foto publicada nesta categoria ainda.</p>';
    return;
  }

  container.innerHTML = photos.map((photo, i) => `
    <button class="gallery-item" data-index="${i}" aria-label="Ampliar foto${photo.title ? ': ' + photo.title : ''}">
      <img src="${photo.thumbnail_url}" alt="${photo.title || ''}" loading="lazy">
    </button>
  `).join('');

  container.querySelectorAll('.gallery-item').forEach(btn => {
    btn.addEventListener('click', () => {
      openLightbox(photos, Number(btn.dataset.index));
    });
  });
}

/**
 * Desenha as abas de categoria e liga a troca de filtro.
 * @param {HTMLElement} container
 * @param {Array} categories
 * @param {(categoryId: string|null) => void} onSelect
 */
export function renderCategoryTabs(container, categories, onSelect) {
  const tabs = [{ id: null, name: 'Todas' }, ...categories];

  container.innerHTML = tabs.map((cat, i) => `
    <button class="gallery-tab ${i === 0 ? 'is-active' : ''}" data-id="${cat.id ?? ''}">
      ${cat.name}
    </button>
  `).join('');

  container.querySelectorAll('.gallery-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.gallery-tab').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      onSelect(btn.dataset.id || null);
    });
  });
}
