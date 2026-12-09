# Kampüs Etkinlikleri API (Backend)

Node.js + Express + MongoDB (Mongoose) ile yazılmış REST API. Etkinlikler ve kullanıcılar MongoDB'deki `kampus` veritabanında tutulur. Kullanıcı kaydolur, giriş yapar, JWT token alır; etkinliği yalnızca sahibi değiştirebilir.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # MONGODB_URI ve JWT_SECRET'ı kendi değerlerinle değiştir
npm run seed           # seed kullanıcısını ve 6 örnek etkinliği yükler
npm run dev
```

Adres: http://localhost:3000

## Ortam değişkenleri

| Değişken | Açıklama | Örnek (.env.example) |
|---|---|---|
| `PORT` | Sunucunun dinlediği port | 3000 |
| `MONGODB_URI` | MongoDB bağlantı adresi (gerçek adres sadece `.env` içinde) | mongodb://127.0.0.1:27017/kampus |
| `JWT_SECRET` | Token'ları imzalayan gizli anahtar; uzun ve rastgele olmalı. Yoksa sunucu açılmaz. | buraya-uzun-rastgele-bir-deger-yazin |
| `JWT_EXPIRES_IN` | Token'ın geçerlilik süresi | 1h |
| `CORS_ORIGIN` | API'yi tarayıcıdan kullanabilecek tek adres (frontend). Sonunda `/` olmaz. | http://localhost:5173 |

Rastgele secret üretmek için:

```bash
node -p "require('crypto').randomBytes(48).toString('hex')"
```

## Klasör yapısı

- `src/config/database.js`: `MONGODB_URI` ile MongoDB bağlantısı
- `src/models/user-model.js`: User (name, email, passwordHash); yanıtlarda passwordHash ve __v gizlenir
- `src/models/event-model.js`: Event schema ve modeli (owner alanı dahil)
- `src/middleware/auth.js`: `Authorization: Bearer <token>` başlığını doğrular, `req.user = { id }`
- `src/controllers/auth-controller.js`: register, login, me
- `src/controllers/event-controller.js`: etkinlik işlemleri ve sahiplik kontrolü
- `src/routes/`: `/auth` ve `/events` rotaları
- `src/utils/date.js`: "GG-AA-YYYY" ↔ Date dönüşümü, bugünün başı
- `src/data/seed-events.js`: 6 örnek etkinlik (2'si geçmiş tarihli)
- `src/seed.js`: etkinlikleri ve kullanıcıları siler, seed kullanıcısını (rastgele parola, hash'li) ve 6 etkinliği ekler

## Schema kuralları

**User**

| Alan | Kural |
|---|---|
| name | zorunlu, trim |
| email | zorunlu, benzersiz, küçük harfe çevrilir, trim |
| passwordHash | zorunlu; bcrypt hash (düz parola asla saklanmaz, yanıtta görünmez) |
| timestamps | createdAt ve updatedAt otomatik |

**Event**

| Alan | Kural |
|---|---|
| title | zorunlu, trim, 3–100 karakter |
| category | zorunlu; Seminer, Atölye, Söyleşi, Yarışma |
| capacity | sayı, en az 0, varsayılan 0 |
| date | zorunlu; API'de "GG-AA-YYYY" (örn. "15-10-2026"), veritabanında gerçek Date |
| time, location, description | isteğe bağlı; description en fazla 500 karakter |
| owner | zorunlu; User `_id`'si. Token'dan gelir, body'deki değer yok sayılır, değiştirilemez |
| timestamps | createdAt ve updatedAt otomatik |

## REST Sözleşmesi

🔒 = `Authorization: Bearer <token>` gerekir.

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
|---|---|---|---|---|---|
| GET | /health | Sunucu ayakta mı | 200 | — | Sprint 7 |
| POST | /auth/register | Kayıt (`name`, `email`, `password` en az 6 karakter) | 201 | 400, 409 | Sprint 10 |
| POST | /auth/login | Giriş, `{ token, user }` döner | 200 | 400, 401 | Sprint 10 |
| GET | /auth/me 🔒 | Token sahibini döndürür | 200 | 401 | Sprint 10 |
| GET | /events | Listeyi getir (`?search=` başlıkta arar, `?category=` filtreler) | 200 | 500 | Sprint 8–9 |
| GET | /events/upcoming | Bugün ve sonrası, tarihe göre sıralı | 200 | 500 | Sprint 9 |
| GET | /events/:id | Tek etkinlik (MongoDB `_id`) | 200 | 404 | Sprint 8 |
| POST | /events 🔒 | Yeni etkinlik; owner token'dan | 201 | 400, 401 | Sprint 10 |
| PATCH | /events/:id 🔒 | Sadece sahibi, gönderilen alanları günceller | 200 | 400, 401, 403, 404 | Sprint 10 |
| DELETE | /events/:id 🔒 | Sadece sahibi siler (yanıt gövdesi yok) | 204 | 401, 403, 404 | Sprint 10 |

**Status code'lar:** 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 doğrulama hatası · 401 token yok, bozuk, Bearer öneki yok, başka secret'la imzalanmış ya da süresi dolmuş · 403 etkinlik başkasının · 404 bulunamadı (geçersiz id dahil) · 409 e-posta zaten kayıtlı · 500 sunucu hatası

**Giriş hatası:** Yanlış parola ve kayıtsız e-posta aynı yanıtı alır: 401, "Invalid email or password".

**PATCH için 400 durumları:** boş body, geçersiz alan değeri, `_id` / `createdAt` / `updatedAt` / `__v` / `owner` değiştirilmeye çalışılması.

**Hata biçimi (tüm hatalar):**

```json
{ "error": { "message": "Event not found" } }
```

## Örnek istekler

```http
POST /auth/register
{ "name": "Ayşe", "email": "ayse@ornek.com", "password": "gizli123" }
→ 201 { "_id": "…", "name": "Ayşe", "email": "ayse@ornek.com" }

POST /auth/login
{ "email": "ayse@ornek.com", "password": "gizli123" }
→ 200 { "token": "eyJ…", "user": { "_id": "…", "name": "Ayşe", "email": "…" } }

GET /auth/me
Authorization: Bearer eyJ…
→ 200 { "_id": "…", "name": "Ayşe", "email": "…" }
```

## Güvenlik

- Parolalar bcryptjs ile hash'lenir; girişte `bcrypt.compare` kullanılır.
- Token `jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn })` ile üretilir, middleware'de `jwt.verify` ile doğrulanır (decode değil).
- `JWT_SECRET` yalnızca `.env` içindedir; kodda yedek secret yoktur. `.env` repoya girmez.

## Test

Sprint 9 Postman collection'ı ve son çalıştırma sonucu `requests/` klasöründedir. Sprint 10 için senaryo: A ve B kullanıcıları kaydolur ve giriş yapar; A etkinlik oluşturur; B'nin PATCH/DELETE isteği 403 alır; A'nın PATCH isteği 200, DELETE isteği 204 alır; bozuk token ile `/auth/me` 401 döner.

Not: Geliştirme sırasında yapay zekâ desteği alınmıştır.