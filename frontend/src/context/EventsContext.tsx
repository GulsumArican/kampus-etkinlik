import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import * as eventService from "../api/event-service";
import type { EventQuery } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { inputDateToApi } from "../utils/format-date";
import type { CampusEvent, Category, EventFormData, EventInput } from "../types/campus-event";

interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean;
  error: string;
  loadEvents: (query?: EventQuery) => Promise<void>;
  addEvent: (data: EventFormData) => Promise<CampusEvent>;
  updateEvent: (id: string, data: EventFormData) => Promise<CampusEvent>;
  deleteEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

// Form verisini API'nin beklediği gövdeye çevirir (kontenjan sayı, tarih GG-AA-YYYY)
function toApiBody(data: EventFormData): EventInput {
  return {
    title: data.title.trim(),
    category: data.category as Category,
    date: inputDateToApi(data.date),
    time: data.time,
    location: data.location.trim(),
    capacity: Number(data.capacity),
    description: data.description.trim(),
  };
}

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const sonIstek = useRef(0); // eski isteğin yanıtı yenisinin üstüne yazmasın

  const loadEvents = useCallback(async (query: EventQuery = {}) => {
    const istekNo = ++sonIstek.current;
    setLoading(true);
    setError("");
    try {
      const data = await eventService.getEvents(query);
      if (istekNo === sonIstek.current) setEvents(data);
    } catch (err) {
      if (istekNo === sonIstek.current) setError(getErrorMessage(err));
    } finally {
      if (istekNo === sonIstek.current) setLoading(false);
    }
  }, []);

  // Uygulama açılınca listeyi API'den iste
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- veri çekmeyi başlatır
    loadEvents();
  }, [loadEvents]);

  async function addEvent(data: EventFormData) {
    const created = await eventService.createEvent(toApiBody(data));
    // Listeye form verisini değil, backend'in yanıtını ekle (_id ve owner var)
    setEvents((prev) => [...prev, created]);
    return created;
  }

  async function updateEvent(id: string, data: EventFormData) {
    const updated = await eventService.updateEvent(id, toApiBody(data));
    setEvents((prev) => prev.map((e) => (e._id === id ? updated : e)));
    return updated;
  }

  async function deleteEvent(id: string) {
    // Önce API, sonra state
    await eventService.deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e._id !== id));
  }

  return (
    <EventsContext.Provider value={{ events, loading, error, loadEvents, addEvent, updateEvent, deleteEvent }}>
      {children}
    </EventsContext.Provider>
  );
}

export function useEvents() {
  const value = useContext(EventsContext);
  if (value === null) throw new Error("EventsProvider bulunamadı");
  return value;
}
