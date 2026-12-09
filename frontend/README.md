# Kampüs Etkinlikleri (Frontend)

React + TypeScript + Vite arayüzü. Veriler backend API'sinden Axios ile gelir (Sprint 11).

## Çalıştırma

Backend açık olmalı (`backend` klasöründe `npm run dev`, adres http://localhost:3000). Sonra:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Adres: http://localhost:5173

## Ortam değişkeni

| Değişken | Açıklama | Örnek (.env.example) |
|---|---|---|
| `VITE_API_BASE_URL` | Backend API adresi; kodda sabit adres yoktur, yalnızca buradan okunur | http://localhost:3000 |

Backend'in `.env` dosyasında `CORS_ORIGIN=http://localhost:5173` olmalı.

## Yapı

- `src/api/client.ts`: tek ortak Axios istemcisi; token'ı `Authorization: Bearer …` başlığına ekleyen interceptor ve hata mesajı yardımcısı
- `src/api/event-service.ts`: getEvents, getUpcomingEvents, getEventById, createEvent, updateEvent, deleteEvent
- `src/api/auth-service.ts`: register, login, getCurrentUser (`/auth/me`)
- `src/context/AuthContext.tsx`: giriş yapan kullanıcı; token localStorage'da, açılışta `/auth/me` ile geri yüklenir
- `src/context/EventsContext.tsx`: etkinlik listesi, yükleniyor ve hata durumları
- `src/components/auth/ProtectedRoute.tsx`: yönetim, ekleme ve düzenleme sayfaları giriş ister
- `src/utils/format-date.ts`: API tarihi (GG-AA-YYYY) ↔ tarih kutusu (YYYY-AA-GG)

Arama ve kategori süzmesini backend yapar (`/events?search=…&category=…`). Ana sayfa yaklaşan etkinlikleri `/events/upcoming`'ten alır. Düzenle ve Sil düğmeleri yalnızca etkinliğin sahibine görünür; asıl kontrol backend'dedir (401, 403).

Not: Geliştirme sırasında yapay zekâ desteği alınmıştır.

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
