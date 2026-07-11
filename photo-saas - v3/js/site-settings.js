// site-settings.js
// CRUD da tabela site_settings (1 linha por fotógrafo).

import { supabase } from './config.js';

export async function getSettings(photographerId) {
  return supabase
    .from('site_settings')
    .select('*')
    .eq('photographer_id', photographerId)
    .maybeSingle();
}

/** Cria a linha se ainda não existir, ou atualiza se já existir. */
export async function upsertSettings(photographerId, fields) {
  return supabase
    .from('site_settings')
    .upsert({ photographer_id: photographerId, ...fields }, { onConflict: 'photographer_id' });
}
