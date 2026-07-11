// upload.js
// Fluxo definitivo: validar → comprimir → gerar miniatura → enviar ao
// Storage → salvar URL no banco. Tudo client-side (plano Free, sem
// Image Transformations do Supabase).
//
// Convenção de nomes no bucket "photos": {photographer_id}/{uuid}.jpg
// (original) e {photographer_id}/thumb_{uuid}.jpg (miniatura). Essa
// convenção é a mesma assumida por hardDelete() em photos.js — se
// mudar aqui, tem que mudar lá também.

import { supabase } from './config.js';
import { createPhotoRecord } from './photos.js';

const MAX_FILE_BYTES = 30 * 1024 * 1024; // 30 MB — decisão do projeto
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ORIGINAL_MAX_DIMENSION = 2000; // px, lado maior
const THUMB_MAX_DIMENSION = 800;     // px, lado maior — antes 400px, ficava
                                      // borrado em telas retina/grids maiores
const ORIGINAL_QUALITY = 0.82;
const THUMB_QUALITY = 0.85;          // antes 0.7 — miniatura era o gargalo
                                      // de qualidade, não o storage

/**
 * Valida tipo e tamanho antes de qualquer processamento.
 * @returns {string|null} mensagem de erro, ou null se válido
 */
export function validateFile(file) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Formato não suportado. Envie apenas JPG, PNG ou WEBP.';
  }
  if (file.size > MAX_FILE_BYTES) {
    return 'Arquivo maior que 30 MB.';
  }
  return null;
}

/**
 * Envia uma foto: valida, comprime, gera miniatura, envia ao Storage
 * e cria o registro no banco.
 */
export async function uploadPhoto({ file, photographerId, categoryId, title }) {
  const validationError = validateFile(file);
  if (validationError) return { error: { message: validationError } };

  let img;
  try {
    img = await loadImage(file);
  } catch {
    return { error: { message: 'Não foi possível ler esta imagem. O arquivo pode estar corrompido.' } };
  }

  const originalBlob = await canvasToBlob(drawToCanvas(img, ORIGINAL_MAX_DIMENSION), ORIGINAL_QUALITY);
  const thumbBlob = await canvasToBlob(drawToCanvas(img, THUMB_MAX_DIMENSION), THUMB_QUALITY);

  const filename = `${crypto.randomUUID()}.jpg`;
  const originalPath = `${photographerId}/${filename}`;
  const thumbPath = `${photographerId}/thumb_${filename}`;

  const { error: uploadError } = await supabase.storage
    .from('photos')
    .upload(originalPath, originalBlob, { contentType: 'image/jpeg', upsert: false });
  if (uploadError) return { error: uploadError };

  const { error: thumbError } = await supabase.storage
    .from('photos')
    .upload(thumbPath, thumbBlob, { contentType: 'image/jpeg', upsert: false });
  if (thumbError) {
    // Evita órfão no Storage: se a miniatura falhar, desfaz o original.
    await supabase.storage.from('photos').remove([originalPath]);
    return { error: thumbError };
  }

  const { data: { publicUrl: imageUrl } } = supabase.storage.from('photos').getPublicUrl(originalPath);
  const { data: { publicUrl: thumbnailUrl } } = supabase.storage.from('photos').getPublicUrl(thumbPath);

  const { data, error } = await createPhotoRecord({
    photographer_id: photographerId,
    category_id: categoryId || null,
    title: title || file.name.replace(/\.[^.]+$/, ''),
    description: '',
    image_url: imageUrl,
    thumbnail_url: thumbnailUrl,
    storage_path: originalPath,
    file_size_bytes: originalBlob.size
  });

  if (error) {
    // Registro no banco falhou (ex: RLS, rede) — não deixa arquivo órfão.
    await supabase.storage.from('photos').remove([originalPath, thumbPath]);
    return { error };
  }

  return { data };
}

/**
 * Envia várias fotos em sequência (não em paralelo, para não saturar
 * a conexão do usuário nem o rate limit do Storage no plano Free).
 * @param {(file: File, result: {data?, error?}) => void} onEach - chamado após cada arquivo
 */
export async function uploadMultiple({ files, photographerId, categoryId, onEach }) {
  const results = [];
  for (const file of files) {
    const result = await uploadPhoto({ file, photographerId, categoryId });
    results.push(result);
    if (onEach) onEach(file, result);
  }
  return results;
}

// ---------- helpers internos ----------

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('load failed')); };
    img.src = url;
  });
}

function drawToCanvas(img, maxDimension) {
  let { width, height } = img;

  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round(height * (maxDimension / width));
      width = maxDimension;
    } else {
      width = Math.round(width * (maxDimension / height));
      height = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);
  return canvas;
}

function canvasToBlob(canvas, quality) {
  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
}
