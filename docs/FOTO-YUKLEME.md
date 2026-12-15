# Site üzerinden Drive’a fotoğraf yükleme (Cloudflare + Google)

Misafirler **Google hesabı olmadan** siteden fotoğraf yükler; dosyalar **sizin Google Drive klasörünüze** eklenir.

Teknik özet: Cloudflare **Pages Function** (`/api/upload`) → Google **Drive API** (servis hesabı).

## 1. Google Cloud (ücretsiz)

1. [Google Cloud Console](https://console.cloud.google.com/) → yeni proje (ör. `dugun-fotograf`).
2. **API’ler ve Hizmetler** → **Kitaplık** → **Google Drive API** → **Etkinleştir**.
3. **IAM ve Yönetici** → **Hizmet Hesapları** → **Hesap oluştur** (ör. `drive-uploader`).
4. O hesaba tıkla → **Anahtarlar** → **Anahtar ekle** → **JSON** indir.
5. JSON dosyasını repoya **koymayın**; sadece Cloudflare’e yapıştıracaksınız.

## 2. Drive klasörünü servis hesabıyla paylaş

1. İndirdiğiniz JSON içindeki `client_email` alanını kopyalayın (`...@...iam.gserviceaccount.com`).
2. Drive’da **Düğün** klasörünüze sağ tık → **Paylaş**.
3. Bu e-postayı **Düzenleyici** olarak ekleyin → **Gönder**.

Klasör kimliği (URL’deki kısım):

`https://drive.google.com/drive/folders/BURASI`

Sizde örnek: `17LQjoeVtZhgtTUG-sh0-sXznDqeFZrBB`

## 3. Cloudflare Pages ortam değişkenleri

Cloudflare → **Workers & Pages** → siteniz → **Settings** → **Environment variables** → **Production** (ve Preview isterseniz):

| Ad | Değer |
|----|--------|
| `DRIVE_FOLDER_ID` | Klasör kimliği (yukarıdaki) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | İndirdiğiniz JSON dosyasının **tam metni** (tek satır olarak yapıştırabilirsiniz) |

Değişkenleri kaydettikten sonra **yeni bir deploy** tetikleyin (Deployments → Retry deployment veya `git push`).

## 4. Kontrol

Tarayıcıda açın: `https://SITENIZ.com/api/upload`

Beklenen:

```json
{"configured":true,"maxFileBytes":99614720}
```

`configured: false` ise ortam değişkenleri eksik veya deploy güncel değil.

Sitede **Fotoğraf paylaşımı** bölümünden dosya seçip yükleyin; birkaç saniye sonra Drive klasöründe görünmeli.

## Sınırlar (gerçekçi)

| Katman | Sınır |
|--------|--------|
| Tek istek (Cloudflare) | ~**95 MB** / dosya |
| Google Drive | Hesabınızdaki **boş depolama alanı** |
| Ücret | Cloudflare Pages + Drive API kişisel kullanımda genelde **0 ₺** |

Çok büyük videolar Drive kotanız dahilinde yüklenebilir; tek dosya 95 MB üstündeyse Cloudflare isteği reddeder.

## Sorun giderme

- **403 / insufficient permissions**: Klasör servis hesabı e-postasıyla **Düzenleyici** paylaşılmamış.
- **Yükleme henüz yapılandırılmamış**: `GOOGLE_SERVICE_ACCOUNT_JSON` veya `DRIVE_FOLDER_ID` yok; deploy yenilenmedi.
- **Yerel `npm run dev`**: `/api/upload` yalnızca Cloudflare’de çalışır; test için `npm run build` sonrası `npx wrangler pages dev dist` kullanılabilir.