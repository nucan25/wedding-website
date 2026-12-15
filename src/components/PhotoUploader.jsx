import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, ImagePlus, Loader2, Upload } from 'lucide-react';

const UPLOAD_API = '/api/upload';

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function PhotoUploader() {
  const inputRef = useRef(null);
  const [configured, setConfigured] = useState(null);
  const [maxFileBytes, setMaxFileBytes] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [queue, setQueue] = useState([]);
  const [progressLabel, setProgressLabel] = useState('');

  useEffect(() => {
    let cancelled = false;

    fetch(UPLOAD_API)
      .then((response) => (response.ok ? response.json() : { configured: false }))
      .then((data) => {
        if (cancelled) return;
        setConfigured(Boolean(data.configured));
        setMaxFileBytes(typeof data.maxFileBytes === 'number' ? data.maxFileBytes : null);
      })
      .catch(() => {
        if (!cancelled) setConfigured(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const uploadFiles = useCallback(async (fileList) => {
    const files = Array.from(fileList).filter((file) => file.size > 0);
    if (files.length === 0) return;

    setStatus('uploading');
    setMessage('');
    setQueue(files.map((file) => ({ name: file.name, ok: null })));

    let successCount = 0;

    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      setProgressLabel(`${index + 1} / ${files.length}: ${file.name}`);

      const formData = new FormData();
      formData.append('file', file, file.name);

      try {
        const response = await fetch(UPLOAD_API, { method: 'POST', body: formData });
        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.ok) {
          throw new Error(data.error || 'Yükleme başarısız.');
        }

        successCount += 1;
        setQueue((current) =>
          current.map((item, itemIndex) => (itemIndex === index ? { ...item, ok: true } : item)),
        );
      } catch (error) {
        const errorText = error instanceof Error ? error.message : 'Yükleme başarısız.';
        setQueue((current) =>
          current.map((item, itemIndex) => (itemIndex === index ? { ...item, ok: false, error: errorText } : item)),
        );
        setStatus('error');
        setMessage(
          successCount > 0
            ? `${successCount} dosya yüklendi; "${file.name}" atlanamadı: ${errorText}`
            : errorText,
        );
        setProgressLabel('');
        return;
      }
    }

    setStatus('success');
    setMessage(`${successCount} dosya Drive albümünüze eklendi. Teşekkürler!`);
    setProgressLabel('');
    if (inputRef.current) inputRef.current.value = '';
  }, []);

  const onPickFiles = (event) => {
    if (event.target.files?.length) uploadFiles(event.target.files);
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragOver(false);
    if (event.dataTransfer.files?.length) uploadFiles(event.dataTransfer.files);
  };

  if (configured === null) {
    return (
      <span className="mt-6 flex items-center gap-2 text-sm text-[#635b58]" aria-live="polite">
        <Loader2 size={16} className="animate-spin" />
        Yükleme alanı hazırlanıyor…
      </span>
    );
  }

  if (!configured) {
    return (
      <p className="mt-6 rounded-[1.25rem] border border-dashed border-[#dcc9b8] bg-[#fffaf5] px-4 py-3 text-sm leading-6 text-[#5c524e]">
        Doğrudan yükleme henüz aktif değil. Aşağıdaki Drive linkini veya QR kodu kullanabilirsiniz. (Sahip: Cloudflare
        ortam değişkenlerini ayarlayın —{' '}
        <code className="rounded bg-[#f3ebe3] px-1.5 py-0.5 text-xs">docs/FOTO-YUKLEME.md</code>)
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click();
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-[1.5rem] border-2 border-dashed px-5 py-8 text-center transition ${
          dragOver
            ? 'border-[#7a9280] bg-[#f2f7f3]'
            : 'border-[#d8c4b0] bg-[#fffaf5] hover:border-[#b8cfc0] hover:bg-[#f7faf8]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="sr-only"
          onChange={onPickFiles}
          disabled={status === 'uploading'}
        />
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ebe4dc] text-[#5a6d5f]">
          {status === 'uploading' ? <Loader2 size={22} className="animate-spin" /> : <ImagePlus size={22} />}
        </div>
        <p className="mt-4 font-medium text-[#2d2420]">Fotoğraf veya video seçin</p>
        <p className="mt-2 text-sm text-[#5c524e]">Birden fazla dosya seçebilirsiniz; Google hesabı gerekmez.</p>
        {maxFileBytes ? (
          <p className="mt-1 text-xs text-[#7a706c]">Dosya başına en fazla ~{formatBytes(maxFileBytes)} (sunucu limiti).</p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={status === 'uploading'}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#5a6d5f] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#4a5c50] disabled:opacity-60 sm:w-auto"
      >
        <Upload size={18} />
        {status === 'uploading' ? 'Yükleniyor…' : 'Dosya yükle'}
      </button>

      {progressLabel ? (
        <p className="text-sm text-[#463f3d]" aria-live="polite">
          {progressLabel}
        </p>
      ) : null}

      {message ? (
        <p
          className={`flex items-start gap-2 rounded-[1rem] px-4 py-3 text-sm leading-6 ${
            status === 'success'
              ? 'border border-[#c8ddd0] bg-[#f2f8f4] text-[#2f4a38]'
              : status === 'error'
                ? 'border border-[#e8c4bc] bg-[#fff5f3] text-[#6b3d36]'
                : 'text-[#463f3d]'
          }`}
          aria-live="polite"
        >
          {status === 'success' ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : null}
          {message}
        </p>
      ) : null}

      {queue.length > 1 && status !== 'idle' ? (
        <ul className="space-y-1 text-xs text-[#635b58]">
          {queue.map((item) => (
            <li key={item.name}>
              {item.ok === true ? '✓ ' : item.ok === false ? '✗ ' : '… '}
              {item.name}
              {item.error ? ` — ${item.error}` : ''}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default PhotoUploader;