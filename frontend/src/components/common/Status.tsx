// Yükleniyor ve hata yazıları her sayfada aynı görünsün
export function Loading() {
  return <p className="sonuc" role="status">Yükleniyor…</p>;
}

export function ErrorMessage({ message }: { message: string }) {
  return <p className="mesaj mesaj-hata" role="alert">{message}</p>;
}
