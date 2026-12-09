import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EventList from "../components/events/EventList";
import { Loading, ErrorMessage } from "../components/common/Status";
import { getUpcomingEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import type { CampusEvent } from "../types/campus-event";

function HomePage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Yaklaşan etkinlikler /events/upcoming'ten gelir (sıralamayı backend yapar)
  useEffect(() => {
    getUpcomingEvents()
      .then((data) => setEvents(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <h2 className="bolum-baslik">Yaklaşan Etkinlikler</h2>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <div className="kartlar">
          <EventList events={events} emptyText="Henüz etkinlik yok." />
        </div>
      )}
      <Link to="/events" className="buton" style={{ marginTop: "20px" }}>Tüm etkinlikleri gör</Link>
    </section>
  );
}

export default HomePage;
