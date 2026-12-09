import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEvents } from "../context/EventsContext";
import { useAuth } from "../context/AuthContext";
import EventForm from "../components/forms/EventForm";
import { Loading, ErrorMessage } from "../components/common/Status";
import { getEventById } from "../api/event-service";
import { getErrorMessage, getErrorStatus } from "../api/client";
import { apiDateToInput } from "../utils/format-date";
import type { CampusEvent, EventFormData } from "../types/campus-event";

function EditEventPage() {
  const { id = "" } = useParams();
  const { updateEvent } = useEvents();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [result, setResult] = useState<{ id: string; event: CampusEvent | null; error: string } | null>(null);

  // Adres elle yazılarak da açılabilir: etkinliği API'den iste
  useEffect(() => {
    getEventById(id)
      .then((data) => setResult({ id, event: data, error: "" }))
      .catch((err) => setResult({
        id,
        event: null,
        error: getErrorStatus(err) === 404 ? "Etkinlik bulunamadı." : getErrorMessage(err),
      }));
  }, [id]);

  const loading = result === null || result.id !== id;
  const event = loading ? null : result.event;
  const error = loading ? "" : result.error;

  if (loading) return <Loading />;
  if (error || !event) return <ErrorMessage message={error || "Etkinlik bulunamadı."} />;

  // Sahibi değilse form yerine mesaj
  if (!user || user._id !== event.owner) {
    return (
      <section>
        <ErrorMessage message="Bu etkinlik size ait değil." />
        <Link to="/admin" className="buton">← Yönetime dön</Link>
      </section>
    );
  }

  const initialData: EventFormData = {
    title: event.title,
    category: event.category,
    date: apiDateToInput(event.date), // tarih kutusu YYYY-AA-GG ister
    time: event.time,
    location: event.location,
    capacity: String(event.capacity),
    description: event.description,
  };

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
      <EventForm
        key={event._id}
        initialData={initialData}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data);
          navigate("/admin");
        }}
      />
    </>
  );
}

export default EditEventPage;
