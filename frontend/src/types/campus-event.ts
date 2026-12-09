// Kategorileri sınırlandırıyoruz
export type Category = "Seminer" | "Atölye" | "Söyleşi" | "Yarışma";

export const CATEGORIES: Category[] = ["Seminer", "Atölye", "Söyleşi", "Yarışma"];

// API'den gelen etkinlik (MongoDB kimliği _id, sahibi owner)
export interface CampusEvent {
  _id: string;
  title: string;
  category: Category;
  capacity: number;
  date: string; // API biçimi: GG-AA-YYYY
  time: string;
  location: string;
  description: string;
  owner: string; // etkinliği oluşturan kullanıcının _id'si
  image?: string; // Soru işareti (?) bu alanın zorunlu olmadığını belirtir
}

// Formdaki alanlar (tarih kutusu YYYY-AA-GG, kontenjan metin)
export interface EventFormData {
  title: string;
  category: Category | "";
  date: string;
  time: string;
  location: string;
  capacity: string;
  description: string;
}

// API'ye gönderilen gövde (owner yok: backend token'dan belirler)
export interface EventInput {
  title: string;
  category: Category;
  date: string; // GG-AA-YYYY
  time: string;
  location: string;
  capacity: number;
  description: string;
}

export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;
