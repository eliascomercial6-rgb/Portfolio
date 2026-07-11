// auth.js
// Responsabilidade única: autenticação do fotógrafo no painel admin.
// Toda página protegida do /admin importa requireAuth() no topo.

import { supabase } from './config.js';

/**
 * Autentica com e-mail e senha.
 * @returns {Promise<{data, error}>}
 */
export async function signIn(email, password) {
  return supabase.auth.signInWithPassword({ email, password });
}

/**
 * Encerra a sessão atual e redireciona ao login.
 */
export async function signOut() {
  await supabase.auth.signOut();
  window.location.href = '/admin/login.html';
}

/**
 * Retorna a sessão ativa (ou null).
 */
export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

/**
 * Protege páginas do admin. Chamar no topo de todo arquivo em /admin
 * exceto login.html. Redireciona para login se não houver sessão.
 * Retorna a sessão para a página usar (ex: session.user.id).
 */
export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    window.location.href = '/admin/login.html';
    return null;
  }
  return session;
}

/**
 * Mantém a UI sincronizada caso o token expire/seja revogado
 * enquanto a página está aberta.
 */
export function onAuthChange(callback) {
  supabase.auth.onAuthStateChange((_event, session) => callback(session));
}
