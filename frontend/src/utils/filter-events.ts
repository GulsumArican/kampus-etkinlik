import type { CampusEvent } from "../types/campus-event";

// _id'ye göre tek bir etkinlik bulma (süzme backend'de yapılır)
export function findEventById(list: CampusEvent[], id: string): CampusEvent | undefined {
  return list.find((e) => e._id === id);
}
