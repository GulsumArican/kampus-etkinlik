import { useEffect, useState } from "react";
import { useEvents } from "../context/EventsContext";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import { Loading, ErrorMessage } from "../components/common/Status";
import { CATEGORIES } from "../types/campus-event";
import type { Category } from "../types/campus-event";

function EventsPage() {
  const { events, loading, error, loadEvents } = useEvents();
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");

  // Arama ya da kategori değişince API'ye parametreli istek (süzmeyi backend yapar)
  useEffect(() => {
    const zamanlayici = setTimeout(() => {
      loadEvents({ search: searchText, category });
    }, 300);
    return () => clearTimeout(zamanlayici);
  }, [searchText, category, loadEvents]);

  const filtreVar = searchText.trim() !== "" || category !== "";

  return (
    <section>
      <EventFilter
        searchText={searchText}
        category={category}
        categories={CATEGORIES}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <>
          {events.length > 0 && (
            <p style={{ fontWeight: "bold", color: "var(--renk-ana)" }}>{events.length} etkinlik listeleniyor.</p>
          )}
          <div className="kartlar">
            <EventList
              events={events}
              emptyText={filtreVar ? "Aradığınız kriterlere uygun etkinlik bulunamadı." : "Henüz etkinlik yok."}
            />
          </div>
        </>
      )}
    </section>
  );
}

export default EventsPage;
