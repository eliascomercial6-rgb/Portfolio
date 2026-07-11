// categories.js
// CRUD da tabela categories, restrito ao dono via RLS.

import { supabase } from './config.js';

export async function listCategories(photographerId) {
  return supabase
    .from('categories')
    .select('*')
    .eq('photographer_id', photographerId)
    .order('sort_order', { ascending: true });
}

export async function createCategory(photographerId, name) {
  const slug = slugify(name);
  return supabase
    .from('categories')
    .insert({ photographer_id: photographerId, name, slug })
    .select()
    .single();
}

export async function updateCategory(id, name) {
  const slug = slugify(name);
  return supabase
    .from('categories')
    .update({ name, slug })
    .eq('id', id);
}

export async function deleteCategory(id) {
  return supabase.from('categories').delete().eq('id', id);
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // remove acentos
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
