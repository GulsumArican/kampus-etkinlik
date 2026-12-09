import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import EventDetail from "../components/events/EventDetail";
import { Loading, ErrorMessage } from "../components/common/Status";
import { getEventById } from "../api/event-service";
import { getErrorMessage, getErrorStatus } from "../api/client";
import type { CampusEvent } from "../types/campus-event";

function EventDetailPage() {
  const { id = "" } = useParams();
  const [result, setResult] = useState<{ id: string; event: CampusEvent | null; error: string } | null>(null);

  // Detay listeden bulunmaz; id ile API'den istenir
  useEffect(() => {
    getEventById(id)
      .then((data) => setResult({ id, event: data, error: "" }))
      .catch((err) => setResult({
        id,
        event: null,
        error: getErrorStatus(err) === 404 ? "Etkinlik bulunamadı." : getErrorMessage(err),
      }));
  }, [id]);

  // Bu id için yanıt gelmediyse hâlâ yükleniyor
  const loading = result === null || result.id !== id;
  const event = loading ? null : result.event;
  const error = loading ? "" : result.error;

  if (loading) return <Loading />;
  if (error || !event) {
    return (
      <section>
        <ErrorMessage message={error || "Etkinlik bulunamadı."} />
        <Link to="/events" className="buton">← Listeye dön</Link>
      </section>
    );
  }
  return <EventDetail event={event} />;
}

export default EventDetailPage;
