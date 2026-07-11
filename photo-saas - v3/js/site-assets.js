// site-assets.js
// Upload de imagens institucionais do site público (logo e imagem de
// destaque/hero). Diferente de upload.js (fotos do acervo): aqui não
// existe registro em tabela própria nem miniatura — o resultado é só
// uma URL, salva direto em site_settings (ver site-settings.js).
//
// Convenção no bucket "photos": {photographer_id}/site/{logo|hero}.jpg
// — upsert:true, então reenviar substitui o arquivo anterior sem
// deixar órfão no Storage.

import { supabase } from './config.js';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const ASSET_CONFIG = {
  logo: { maxDimension: 700, quality: 0.9, folder: 'logo' },
  hero: { maxDimension: 2400, quality: 0.85, folder: 'hero' }
};

/**
 * @returns {string|null} mensagem de erro, ou null se válido
 */
export function validateAssetFile(file) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Formato não suportado. Envie apenas JPG, PNG ou WEBP.';
  }
  if (file.size > MAX_FILE_BYTES) {
    return 'Arquivo maior que 10 MB.';
  }
  return null;
}

/**
 * @param {string} photographerId
 * @param {'logo'|'hero'} type
 * @param {File} file
 */
export async function uploadSiteAsset(photographerId, type, file) {
  const config = ASSET_CONFIG[type];
  if (!config) return { error: { message: 'Tipo de imagem inválido.' } };

  const validationError = validateAssetFile(file);
  if (validationError) return { error: { message: validationError } };

  let img;
  try {
    img = await loadImage(file);
  } catch {
    return { error: { message: 'Não foi possível ler esta imagem. O arquivo pode estar corrompido.' } };
  }

  // PNG preserva transparência (comum em logos); os demais casos vão
  // para JPEG, que é bem mais leve para foto de hero.
  const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  const ext = outputType === 'image/png' ? 'png' : 'jpg';
  const blob = await canvasToBlob(drawToCanvas(img, config.maxDimension), outputType, config.quality);

  const path = `${photographerId}/site/${config.folder}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('photos')
    .upload(path, blob, { contentType: outputType, upsert: true });
  if (uploadError) return { error: uploadError };

  const { data: { publicUrl } } = supabase.storage.from('photos').getPublicUrl(path);

  // Cache-busting: como o upsert reaproveitra o mesmo caminho, sem
  // isso o navegador/CDN pode continuar servindo a imagem antiga.
  return { data: `${publicUrl}?v=${Date.now()}` };
}

// ---------- helpers internos (mesma lógica de upload.js) ----------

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

function canvasToBlob(canvas, type, quality) {
  return new Promise(resolve => canvas.toBlob(resolve, type, quality));
}
