import { Link } from "react-router-dom";
import { type Patient, dateLabel } from "./data";
import { ArrowLeft, RefreshCw } from "lucide-react";
export function Failure({
  error,
  retry,
}: {
  error: Error;
  retry: () => unknown;
}) {
  return (
    <div role="alert" className="empty">
      {error.message}{" "}
      <button onClick={retry}>
        <RefreshCw /> Retry
      </button>
    </div>
  );
}
export function Missing({ record = false }) {
  return (
    <section className="empty">
      <h1>{record ? "Patient not found" : "Page not found"}</h1>
      <Link to="/patients">
        <ArrowLeft /> Patient directory
      </Link>
    </section>
  );
}
export function Identity({ p }: { p: Patient }) {
  const initials = p.name
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0])
    .join("");
  return (
    <span className="identity">
      <span aria-hidden className={"avatar tone" + (p.id % 5)}>
        {initials}
      </span>
      <span>
        <strong>{p.name}</strong>
        <small>
          {dateLabel(p.dob)} · {p.age} yrs · #{p.id}
        </small>
      </span>
    </span>
  );
}
export function Status({ value }: { value: string }) {
  return <span className={"status " + value}>{value}</span>;
}
