import { getGoogleAccessToken } from '../lib/googleAccessToken.js';
import { uploadToDriveFolder } from '../lib/driveUpload.js';

/** Cloudflare Workers istek gövdesi üst sınırına yakın (MB) */
const MAX_FILE_BYTES = 95 * 1024 * 1024;

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8' };

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function isUploadConfigured(env) {
  return Boolean(env.GOOGLE_SERVICE_ACCOUNT_JSON && env.DRIVE_FOLDER_ID);
}

function sanitizeFileName(name) {
  const base = (name || 'foto').replace(/[/\\?%*:|"<>]/g, '-').trim() || 'foto';
  return base.slice(0, 200);
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function onRequestGet(context) {
  return json({
    configured: isUploadConfigured(context.env),
    maxFileBytes: MAX_FILE_BYTES,
  });
}

export async function onRequestPost(context) {
  if (!isUploadConfigured(context.env)) {
    return json(
      { ok: false, error: 'Yükleme henüz yapılandırılmamış. Cloudflare ortam değişkenlerine bakın.' },
      503,
    );
  }

  let formData;
  try {
    formData = await context.request.formData();
  } catch {
    return json({ ok: false, error: 'Geçersiz form verisi.' }, 400);
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return json({ ok: false, error: 'Dosya bulunamadı.' }, 400);
  }

  if (file.size === 0) {
    return json({ ok: false, error: 'Boş dosya yüklenemez.' }, 400);
  }

  if (file.size > MAX_FILE_BYTES) {
    return json(
      {
        ok: false,
        error: `Dosya çok büyük (${Math.ceil(file.size / (1024 * 1024))} MB). Sunucu üst sınırı ${Math.floor(MAX_FILE_BYTES / (1024 * 1024))} MB.`,
      },
      413,
    );
  }

  const fileName = sanitizeFileName(file.name);
  const mimeType = file.type || 'application/octet-stream';
  const fileBytes = await file.arrayBuffer();

  try {
    const accessToken = await getGoogleAccessToken(context.env.GOOGLE_SERVICE_ACCOUNT_JSON);
    const created = await uploadToDriveFolder({
      accessToken,
      folderId: context.env.DRIVE_FOLDER_ID,
      fileName,
      mimeType,
      fileBytes,
    });

    return json({ ok: true, id: created.id, name: created.name });
  } catch (error) {
    return json({ ok: false, error: error instanceof Error ? error.message : 'Yükleme başarısız.' }, 502);
  }
}