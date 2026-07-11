// lightbox.js
// Componente de UI puro (sem acesso a banco). Injeta-se uma vez no
// DOM e é reaberto com open(photos, index) por qualquer página que
// importe este módulo.

let rootEl = null;
let state = { photos: [], index: 0 };
let lastFocusedEl = null;

function ensureRoot() {
  if (rootEl) return rootEl;

  rootEl = document.createElement('div');
  rootEl.className = 'lightbox';
  rootEl.hidden = true;
  rootEl.innerHTML = `
    <button class="lightbox__close" aria-label="Fechar">&times;</button>
    <button class="lightbox__prev" aria-label="Foto anterior">&larr;</button>
    <img class="lightbox__image" alt="">
    <button class="lightbox__next" aria-label="Próxima foto">&rarr;</button>
    <div class="lightbox__caption">
      <span class="lightbox__title"></span>
      <span class="lightbox__counter"></span>
    </div>
  `;
  document.body.appendChild(rootEl);

  rootEl.querySelector('.lightbox__close').addEventListener('click', close);
  rootEl.querySelector('.lightbox__prev').addEventListener('click', () => navigate(-1));
  rootEl.querySelector('.lightbox__next').addEventListener('click', () => navigate(1));
  rootEl.addEventListener('click', (e) => { if (e.target === rootEl) close(); });
  document.addEventListener('keydown', onKeydown);

  return rootEl;
}

function onKeydown(e) {
  if (!rootEl || rootEl.hidden) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowLeft') navigate(-1);
  if (e.key === 'ArrowRight') navigate(1);
}

/**
 * @param {Array<{image_url:string, title?:string}>} photos
 * @param {number} index - foto inicial
 */
export function open(photos, index = 0) {
  ensureRoot();
  state.photos = photos;
  state.index = index;
  lastFocusedEl = document.activeElement;
  render();
  rootEl.hidden = false;
  document.body.style.overflow = 'hidden';
  rootEl.querySelector('.lightbox__close').focus();
}

export function close() {
  if (!rootEl) return;
  rootEl.hidden = true;
  document.body.style.overflow = '';
  if (lastFocusedEl) lastFocusedEl.focus();
}

function navigate(delta) {
  state.index = (state.index + delta + state.photos.length) % state.photos.length;
  render();
}

function render() {
  const photo = state.photos[state.index];
  const img = rootEl.querySelector('.lightbox__image');
  img.src = photo.image_url;
  img.alt = photo.title || '';
  rootEl.querySelector('.lightbox__title').textContent = photo.title || '';
  rootEl.querySelector('.lightbox__counter').textContent = `${state.index + 1} / ${state.photos.length}`;
}
