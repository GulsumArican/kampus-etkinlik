// API → tarih kutusu: "15-10-2026" → "2026-10-15"
export function apiDateToInput(date: string): string {
  const [gun, ay, yil] = date.split("-");
  if (!gun || !ay || !yil) return "";
  return [yil, ay, gun].join("-");
}

// Tarih kutusu → API: "2026-10-15" → "15-10-2026"
export function inputDateToApi(date: string): string {
  const [yil, ay, gun] = date.split("-");
  if (!gun || !ay || !yil) return "";
  return [gun, ay, yil].join("-");
}

// Ekranda gösterim: "15-10-2026" → "15 Ekim 2026"
export function formatDate(date: string): string {
  const iso = apiDateToInput(date);
  const parsed = new Date(`${iso}T00:00:00`);
  if (!iso || Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
