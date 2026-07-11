// photos.js
// Acesso à tabela photos e ao ciclo de vida (ativo → lixeira →
// exclusão definitiva). Upload de arquivo em si (compressão,
// envio ao Storage) fica em upload.js; este módulo cuida do banco.

import { supabase } from './config.js';

/** Fotos ativas do dono (não deletadas), mais recentes primeiro. */
export async function listActive(photographerId) {
  return supabase
    .from('photos')
    .select('*, categories(name)')
    .eq('photographer_id', photographerId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });
}

/** Fotos na lixeira do dono. */
export async function listTrash(photographerId) {
  return supabase
    .from('photos')
    .select('*, categories(name)')
    .eq('photographer_id', photographerId)
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false });
}

/** Cria o registro no banco após o upload já ter ido ao Storage. */
export async function createPhotoRecord(record) {
  // record: { photographer_id, category_id, title, description,
  //           image_url, thumbnail_url, storage_path, file_size_bytes }
  return supabase.from('photos').insert(record).select().single();
}

export async function updateMeta(id, fields) {
  // fields: { title, description, category_id, is_published }
  return supabase.from('photos').update(fields).eq('id', id);
}

/** Move para a lixeira (soft delete). */
export async function moveToTrash(id) {
  return supabase.from('photos').update({ deleted_at: new Date().toISOString() }).eq('id', id);
}

/** Restaura da lixeira. */
export async function restore(id) {
  return supabase.from('photos').update({ deleted_at: null }).eq('id', id);
}

/**
 * Exclusão definitiva: remove o arquivo original e a miniatura do
 * Storage e depois a linha do banco. storage_path aponta pro
 * original; a miniatura é derivada trocando o prefixo (ver upload.js).
 */
export async function hardDelete(photo) {
  const thumbPath = photo.storage_path.replace(/^([^/]+)\//, '$1/thumb_');
  await supabase.storage.from('photos').remove([photo.storage_path, thumbPath]);
  return supabase.from('photos').delete().eq('id', photo.id);
}

/** Total de fotos ativas (para o Dashboard). */
export async function countActive(photographerId) {
  const { count, error } = await supabase
    .from('photos')
    .select('id', { count: 'exact', head: true })
    .eq('photographer_id', photographerId)
    .is('deleted_at', null);
  return { count, error };
}

/** Soma de bytes usados no bucket "photos" (para o medidor de espaço). */
export async function sumStorageBytes(photographerId) {
  const { data, error } = await supabase
    .from('photos')
    .select('file_size_bytes')
    .eq('photographer_id', photographerId)
    .is('deleted_at', null);
  if (error) return { total: 0, error };
  const total = data.reduce((acc, row) => acc + (row.file_size_bytes || 0), 0);
  return { total, error: null };
}
