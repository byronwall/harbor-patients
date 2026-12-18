import { Button, Avatar, Badge, Alert } from "@mantine/core";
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
    <Alert color="red">
      {error.message}{" "}
      <Button onClick={retry}>
        <RefreshCw /> Retry
      </Button>
    </Alert>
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
      <Avatar
        aria-hidden
        className="avatar"
        color={["grape", "teal", "blue", "yellow", "orange"][p.id % 5]}
      >
        {initials}
      </Avatar>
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
  return (
    <Badge
      className="status"
      bg={value === "Active" ? "var(--mint)" : "var(--shade)"}
      c={value === "Active" ? "var(--green)" : "var(--muted)"}
    >
      {value}
    </Badge>
  );
}
