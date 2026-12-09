import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useEvents } from "../context/EventsContext";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format-date";
import { getErrorMessage } from "../api/client";
import { Loading, ErrorMessage } from "../components/common/Status";

function AdminPage() {
  const { events, loading, error, loadEvents, deleteEvent } = useEvents();
  const { user } = useAuth();
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  // Yönetim sayfası açılınca tüm liste (arama/kategori olmadan)
  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`"${title}" silinsin mi?`)) return;
    setDeleteError("");
    setDeletingId(id);
    try {
      // Önce API, başarılıysa state'ten çıkar
      await deleteEvent(id);
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeletingId("");
    }
  }

  return (
    <section>
      <Link to="/admin/new" className="buton">+ Yeni etkinlik</Link>
      {deleteError && <ErrorMessage message={deleteError} />}

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : events.length === 0 ? (
        <p className="sonuc">Henüz etkinlik yok.</p>
      ) : (
        <table className="tablo">
          <thead>
            <tr>
              <th>Etkinlik</th>
              <th>Tarih</th>
              <th>Kategori</th>
              <th>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => {
              // Düzenle ve Sil yalnızca etkinliğin sahibine
              const sahibiMi = user !== null && event.owner === user._id;
              return (
                <tr key={event._id}>
                  <td data-baslik="Etkinlik">{event.title}</td>
                  <td data-baslik="Tarih">{formatDate(event.date)}</td>
                  <td data-baslik="Kategori">{event.category}</td>
                  <td className="islemler">
                    {sahibiMi && (
                      <>
                        <Link to={`/admin/${event._id}/edit`} className="buton">Düzenle</Link>
                        <button
                          type="button"
                          className="buton buton-sil"
                          disabled={deletingId === event._id}
                          onClick={() => handleDelete(event._id, event.title)}
                        >
                          {deletingId === event._id ? "Siliniyor…" : "Sil"}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default AdminPage;
