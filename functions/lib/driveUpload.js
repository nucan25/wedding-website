const MULTIPART_LIMIT = 5 * 1024 * 1024;

function buildMultipartBody(boundary, metadataJson, mimeType, fileBytes) {
  const encoder = new TextEncoder();
  const preamble = encoder.encode(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadataJson}\r\n--${boundary}\r\nContent-Type: ${mimeType}\r\n\r\n`,
  );
  const epilogue = encoder.encode(`\r\n--${boundary}--`);
  const fileArray = fileBytes instanceof ArrayBuffer ? new Uint8Array(fileBytes) : fileBytes;
  const combined = new Uint8Array(preamble.length + fileArray.length + epilogue.length);
  combined.set(preamble, 0);
  combined.set(fileArray, preamble.length);
  combined.set(epilogue, preamble.length + fileArray.length);
  return combined;
}

async function parseDriveError(response) {
  try {
    const data = await response.json();
    return data.error?.message ?? response.statusText;
  } catch {
    return response.statusText;
  }
}

async function uploadMultipart(accessToken, folderId, fileName, mimeType, fileBytes) {
  const boundary = `upload_${crypto.randomUUID().replace(/-/g, '')}`;
  const metadata = JSON.stringify({ name: fileName, parents: [folderId] });
  const body = buildMultipartBody(boundary, metadata, mimeType, fileBytes);

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
  });

  if (!response.ok) {
    throw new Error(await parseDriveError(response));
  }

  return response.json();
}

async function uploadResumable(accessToken, folderId, fileName, mimeType, fileBytes) {
  const init = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': mimeType,
      'X-Upload-Content-Length': String(fileBytes.byteLength),
    },
    body: JSON.stringify({ name: fileName, parents: [folderId] }),
  });

  if (!init.ok) {
    throw new Error(await parseDriveError(init));
  }

  const uploadUrl = init.headers.get('Location');
  if (!uploadUrl) {
    throw new Error('Drive yükleme oturumu başlatılamadı.');
  }

  const upload = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': mimeType,
      'Content-Length': String(fileBytes.byteLength),
    },
    body: fileBytes,
  });

  if (!upload.ok) {
    throw new Error(await parseDriveError(upload));
  }

  return upload.json();
}

export async function uploadToDriveFolder({ accessToken, folderId, fileName, mimeType, fileBytes }) {
  if (fileBytes.byteLength <= MULTIPART_LIMIT) {
    return uploadMultipart(accessToken, folderId, fileName, mimeType, fileBytes);
  }
  return uploadResumable(accessToken, folderId, fileName, mimeType, fileBytes);
}