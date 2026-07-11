// photographers.js
// CRUD da tabela photographers, restrito ao dono via RLS.

import { supabase } from './config.js';

export async function getProfile(photographerId) {
  return supabase
    .from('photographers')
    .select('*')
    .eq('id', photographerId)
    .single();
}

export async function updateProfile(photographerId, fields) {
  return supabase
    .from('photographers')
    .update(fields)
    .eq('id', photographerId);
}
