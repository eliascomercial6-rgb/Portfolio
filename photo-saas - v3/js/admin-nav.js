// admin-nav.js
// Monta a sidebar, aplica requireAuth() e liga o botão de logout.
// Toda página em /admin (exceto login.html) chama initAdminShell().
// Também centraliza dois utilitários de UI reusados por várias
// páginas: showToast() (feedback rápido) e confirmDialog() (modal de
// confirmação temático, no lugar do confirm() nativo do navegador).

import { requireAuth, signOut } from './auth.js';

const NAV_ITEMS = [
  { href: '/admin/dashboard.html', label: 'Dashboard', key: 'dashboard' },
  { href: '/admin/fotos.html', label: 'Fotos', key: 'fotos' },
  { href: '/admin/categorias.html', label: 'Categorias', key: 'categorias' },
  { href: '/admin/perfil.html', label: 'Perfil', key: 'perfil' },
  { href: '/admin/configuracoes.html', label: 'Configurações', key: 'configuracoes' }
];

/**
 * @param {string} activeKey - chave da página atual (ver NAV_ITEMS)
 * @returns {Promise<import('@supabase/supabase-js').Session>}
 */
export async function initAdminShell(activeKey) {
  const session = await requireAuth();
  if (!session) return null; // requireAuth já redirecionou

  const sidebar = document.getElementById('admin-sidebar');
  if (sidebar) {
    sidebar.innerHTML = `
      <p class="sidebar__brand">Painel</p>
      <nav class="sidebar__nav">
        ${NAV_ITEMS.map(item => `
          <a class="sidebar__link ${item.key === activeKey ? 'is-active' : ''}" href="${item.href}">
            ${item.label}
          </a>
        `).join('')}
      </nav>
      <button class="sidebar__logout" id="logout-btn" type="button">
        <span>Sair</span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M5 1H2.5C1.67 1 1 1.67 1 2.5v9c0 .83.67 1.5 1.5 1.5H5M9.5 10L13 7M13 7L9.5 4M13 7H4.5"
                stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    `;
    document.getElementById('logout-btn').addEventListener('click', signOut);
  }

  return session;
}

/**
 * Toast simples de feedback (sucesso ou erro), reutilizado em toda página.
 */
export function showToast(message, isError = false) {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.toggle('is-error', isError);
  toast.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.hidden = true; }, 3200);
}

// ---------- Modal de confirmação (substitui confirm() nativo) ----------

let confirmBackdrop, confirmTitleEl, confirmMsgEl, confirmOkBtn, confirmCancelBtn, confirmResolve;

function ensureConfirmDialog() {
  if (confirmBackdrop) return;

  confirmBackdrop = document.createElement('div');
  confirmBackdrop.className = 'modal-backdrop';
  confirmBackdrop.hidden = true;
  confirmBackdrop.innerHTML = `
    <div class="modal">
      <h2 class="modal__title" id="confirm-dialog-title">Confirmar ação</h2>
      <p class="field-hint" id="confirm-dialog-message" style="margin:-14px 0 22px; font-size:13.5px; line-height:1.5;"></p>
      <div class="modal__actions">
        <button type="button" class="btn btn-ghost" id="confirm-dialog-cancel">Cancelar</button>
        <button type="button" class="btn btn-danger" id="confirm-dialog-ok">Confirmar</button>
      </div>
    </div>
  `;
  document.body.appendChild(confirmBackdrop);

  confirmTitleEl = confirmBackdrop.querySelector('#confirm-dialog-title');
  confirmMsgEl = confirmBackdrop.querySelector('#confirm-dialog-message');
  confirmOkBtn = confirmBackdrop.querySelector('#confirm-dialog-ok');
  confirmCancelBtn = confirmBackdrop.querySelector('#confirm-dialog-cancel');

  const close = (result) => {
    confirmBackdrop.hidden = true;
    if (confirmResolve) { confirmResolve(result); confirmResolve = null; }
  };

  confirmOkBtn.addEventListener('click', () => close(true));
  confirmCancelBtn.addEventListener('click', () => close(false));
  confirmBackdrop.addEventListener('click', (e) => { if (e.target === confirmBackdrop) close(false); });
  document.addEventListener('keydown', (e) => {
    if (!confirmBackdrop.hidden && e.key === 'Escape') close(false);
  });
}

/**
 * Modal de confirmação temático. Retorna true se o usuário confirmou.
 * @param {string} message
 * @param {{title?: string, confirmLabel?: string, danger?: boolean}} [options]
 */
export function confirmDialog(message, options = {}) {
  const { title = 'Confirmar ação', confirmLabel = 'Confirmar', danger = true } = options;
  ensureConfirmDialog();

  confirmTitleEl.textContent = title;
  confirmMsgEl.textContent = message;
  confirmOkBtn.textContent = confirmLabel;
  confirmOkBtn.className = danger ? 'btn btn-danger' : 'btn btn-primary';
  confirmBackdrop.hidden = false;
  confirmCancelBtn.focus();

  return new Promise((resolve) => { confirmResolve = resolve; });
}
