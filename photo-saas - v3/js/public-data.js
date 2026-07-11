// public-data.js
// Única camada de leitura pública do banco. Usado pelas páginas do
// site público (Fase 1: galeria; próximo passo: home, sobre, contato).
// Depende exclusivamente das policies "*_public_read" do RLS —
// funciona sem sessão de autenticação.

import { supabase } from './config.js';

export async function getPhotographerBySlug(slug) {
  return supabase
    .from('photographers')
    .select('*')
    .eq('slug', slug)
    .single();
}

export async function getSiteSettings(photographerId) {
  return supabase
    .from('site_settings')
    .select('*')
    .eq('photographer_id', photographerId)
    .maybeSingle();
}

export async function getPublishedCategories(photographerId) {
  return supabase
    .from('categories')
    .select('*')
    .eq('photographer_id', photographerId)
    .order('sort_order', { ascending: true });
}

/**
 * Envia mensagem do formulário de contato do site público.
 * Permitido por RLS mesmo sem login (policy contacts_public_insert).
 */
export async function submitContactMessage({ photographerId, name, phone, email, message }) {
  return supabase
    .from('contacts')
    .insert({ photographer_id: photographerId, name, phone, email, message });
}

/**
 * @param {string} photographerId
 * @param {string|null} categoryId - null retorna todas as categorias
 */
export async function getPublishedPhotos(photographerId, categoryId = null) {
  let query = supabase
    .from('photos')
    .select('*')
    .eq('photographer_id', photographerId)
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (categoryId) query = query.eq('category_id', categoryId);

  return query;
}
