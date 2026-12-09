import axios from "axios";

// Bütün istekler bu tek istemciden geçer. Adres yalnızca .env'den gelir.
export const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

export const TOKEN_KEY = "token";

// Her istekten önce: token varsa Authorization başlığına ekle
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Hatanın durum kodu (yanıt yoksa undefined)
export function getErrorStatus(err: unknown): number | undefined {
  return axios.isAxiosError(err) ? err.response?.status : undefined;
}

// Yakalanan hatayı kullanıcıya gösterilecek tek cümleye çevirir
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return "Sunucuya ulaşılamadı.";
    const status = err.response.status;
    if (status === 401) return "Giriş yapmalısınız.";
    if (status === 403) return "Bu etkinlik size ait değil.";
    if (status === 404) return "Kayıt bulunamadı.";
    const message = err.response.data?.error?.message;
    if (typeof message === "string" && message) return message;
  }
  return "Beklenmeyen bir hata oluştu.";
}
