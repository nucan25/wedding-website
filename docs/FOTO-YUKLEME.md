# Site üzerinden Drive’a fotoğraf yükleme (Cloudflare + Google)

Misafirler **Google hesabı olmadan** siteden fotoğraf yükler; dosyalar **sizin Google Drive klasörünüze** eklenir.

Teknik özet: Cloudflare **Pages Function** (`/api/upload`) → Google **Drive API**.

## Önemli: Kişisel Gmail (@gmail.com)

**Hizmet hesabı (service account)** kişisel Drive’da dosya yükleyemez:

> Service accounts do not have storage quota …

Bu yüzden **OAuth refresh token** (kendi Google hesabınız) kullanın. Aşağıdaki **Yöntem A** bunun içindir.

Workspace (kurumsal) hesapta isteğe bağlı hizmet hesabı da kullanılabilir (**Yöntem B**).

---

## 0. Drive API

[Google Cloud Console](https://console.cloud.google.com/) → projeniz (`dugun-fotograf`) → **Google Drive API** → **Etkinleştir**.

Klasör kimliği (URL’de `folders/` sonrası):

`17LQjoeVtZhgtTUG-sh0-sXznDqeFZrBB`

---

## Yöntem A — OAuth (kişisel Gmail, önerilen)

### A1. OAuth onay ekranı

1. **API’ler ve Hizmetler** → **OAuth onay ekranı**.
2. **Harici** (External) → uygulama adı girin → kendi Gmail’inizi **Test kullanıcısı** olarak ekleyin.
3. Kaydedin.

### A2. OAuth istemci kimliği

1. **API’ler ve Hizmetler** → **Kimlik bilgileri** → **Kimlik bilgisi oluştur** → **OAuth istemci kimliği**.
2. Tür: **Masaüstü uygulaması** (Desktop) veya **Web uygulaması**.
3. **İstemci kimliği** ve **İstemci parolası**nı not alın.

### A3. Refresh token al (OAuth Playground)

1. [OAuth 2.0 Playground](https://developers.google.com/oauthplayground/) açın.
2. Sağ üst **⚙** → **Use your own OAuth credentials** işaretleyin → Client ID ve Secret yapıştırın.
3. Sol listede **Drive API v3** → şu kapsamı seçin:  
   `https://www.googleapis.com/auth/drive.file`
4. **Authorize APIs** → kendi Google hesabınızla giriş → izin verin.
5. **Exchange authorization code for tokens** → çıkan **`refresh_token`** değerini kopyalayın (bir kez görünür; saklayın).

### A4. Cloudflare Pages değişkenleri (Production)

| Ad | Değer |
|----|--------|
| `DRIVE_FOLDER_ID` | `17LQjoeVtZhgtTUG-sh0-sXznDqeFZrBB` |
| `GOOGLE_CLIENT_ID` | OAuth istemci kimliği |
| `GOOGLE_CLIENT_SECRET` | OAuth istemci parolası |
| `GOOGLE_REFRESH_TOKEN` | Playground’dan aldığınız refresh token |

`GOOGLE_SERVICE_ACCOUNT_JSON` **artık gerekmez**; Cloudflare’den silebilirsiniz.

**Deployments** → **Retry deployment**.

### A5. Kontrol

`https://SITENIZ.pages.dev/api/upload`

```json
{"configured":true,"authMode":"oauth","maxFileBytes":99614720}
```

---

## Yöntem B — Hizmet hesabı (yalnızca Google Workspace / Shared Drive)

Kişisel Gmail için kullanmayın.

1. Hizmet hesabı + JSON anahtar.
2. Klasörü `client_email` ile **Düzenleyici** paylaşın **veya** Shared Drive kullanın.

Cloudflare:

| Ad | Değer |
|----|--------|
| `DRIVE_FOLDER_ID` | klasör kimliği |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | JSON tam metni |

`/api/upload` → `"authMode":"service_account"`

---

## Sorun giderme

| Hata | Çözüm |
|------|--------|
| Service accounts do not have storage quota | **Yöntem A (OAuth)** kullanın |
| `configured: false` | Değişken adları ve **Production** ortamı; ardından redeploy |
| Google OAuth token hatası | Refresh token yenileyin; Client ID/Secret doğru mu |
| 403 permission | Klasör sizin hesabınızda ve `DRIVE_FOLDER_ID` doğru mu |

Yerel test: `npm run build` → `npx wrangler pages dev dist --binding=...` (gelişmiş).