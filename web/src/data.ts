import { queryOptions } from "@tanstack/react-query";
export interface Profile {
  name: string;
  dob: string;
  status: string;
  contact: string;
  address: string;
  conditions: string;
  allergies: string;
  blood: string;
  visit: string | null;
}
export interface Patient extends Profile {
  id: number;
  age: number;
}
export type Page = {
  items: Patient[];
  total: number;
  page: number;
  size: number;
};
export type Note = { id: number; text: string; timestamp: string };
export class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}
type Problem = { loc: string[]; msg: string };
export async function response(path: string, init?: RequestInit) {
  const res = await fetch("/api" + path, init).catch(() => {
    throw new RequestError(
      "Connection lost. Check the record before trying again.",
      0,
    );
  });
  if (!res.ok) {
    const { detail } = await res.json().catch(() => ({}));
    const message = Array.isArray(detail)
      ? detail
          .map((p: Problem) => p.loc.slice(1).join(" ") + " " + p.msg)
          .join(". ")
      : detail;
    throw new RequestError(
      message || "The service is unavailable. Try again.",
      res.status,
    );
  }
  return res;
}
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  return (await response(path, init)).json();
}
export function write<T>(path: string, body: unknown, method = "POST") {
  return request<T>(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
export function directoryQuery(params: string) {
  return queryOptions({
    queryKey: ["directory", params],
    queryFn: ({ signal }) => request<Page>("/patients?" + params, { signal }),
  });
}
export function patientQuery(id: string) {
  return queryOptions({
    queryKey: ["patient", id],
    queryFn: ({ signal }) =>
      request<Patient>("/patients/" + encodeURIComponent(id), { signal }),
  });
}
type Sections = { notes: Note[]; summary: { summary: string } };
export function sectionQuery<K extends keyof Sections>(id: number, section: K) {
  return queryOptions({
    queryKey: [...patientQuery(String(id)).queryKey, section],
    queryFn: ({ signal }) =>
      request<Sections[K]>("/patients/" + id + "/" + section, { signal }),
  });
}
export const dateLabel = (iso: string | null) =>
  iso
    ? new Date(iso + "T12:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "No visit";
export const today = () => new Date().toISOString().slice(0, 10);
