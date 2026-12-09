import { client } from "./client";
import type { CampusEvent, EventInput } from "../types/campus-event";

export interface EventQuery {
  search?: string;
  category?: string;
}

export async function getEvents(query: EventQuery = {}): Promise<CampusEvent[]> {
  const params: EventQuery = {};
  if (query.search?.trim()) params.search = query.search.trim();
  if (query.category) params.category = query.category;
  const res = await client.get<CampusEvent[]>("/events", { params });
  return res.data;
}

export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const res = await client.get<CampusEvent[]>("/events/upcoming");
  return res.data;
}

export async function getEventById(id: string): Promise<CampusEvent> {
  const res = await client.get<CampusEvent>(`/events/${id}`);
  return res.data;
}

export async function createEvent(body: EventInput): Promise<CampusEvent> {
  const res = await client.post<CampusEvent>("/events", body);
  return res.data;
}

export async function updateEvent(id: string, body: EventInput): Promise<CampusEvent> {
  const res = await client.patch<CampusEvent>(`/events/${id}`, body);
  return res.data;
}

export async function deleteEvent(id: string): Promise<void> {
  await client.delete(`/events/${id}`);
}
