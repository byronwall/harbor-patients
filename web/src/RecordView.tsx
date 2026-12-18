import { useState, type FormEvent } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Plus, Trash2, FileText } from "lucide-react";
import { Drawer, Modal } from "@mantine/core";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  type Patient,
  type Note,
  dateLabel,
  RequestError,
  response,
  write,
  useRead,
} from "./data";
import { Missing, Status, Failure } from "./ui";
import PatientDrawer from "./PatientDrawer";
function AddNote({
  patient,
  close,
  refresh,
}: {
  patient: Patient;
  close: () => void;
  refresh: () => void;
}) {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
  const [text, set] = useState("");
  const save = useMutation({
    mutationFn: (timestamp: string) =>
      write("/patients/" + patient.id + "/notes", { timestamp, text }),
    onSuccess: () => {
      refresh();
      close();
    },
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const when = new FormData(e.currentTarget).get("when");
    save.mutate(new Date(String(when)).toISOString());
  }
  return (
    <Drawer
      position="right"
      opened
      onClose={close}
      title={"Add note · " + patient.name}
    >
      <form onSubmit={submit}>
        <div className="fields">
          <label>
            Recorded at
            <input
              required
              name="when"
              type="datetime-local"
              defaultValue={local}
            />
          </label>
          <label>
            Note
            <textarea
              required
              maxLength={4000}
              rows={8}
              value={text}
              onChange={(e) => set(e.target.value)}
              placeholder="Write a care note"
            />
          </label>
        </div>
        {save.error && <p role="alert">{save.error.message}</p>}
        <div className="actions">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button disabled={!text.trim() || save.isPending} className="primary">
            Save note
          </button>
        </div>
      </form>
    </Drawer>
  );
}
function Timeline({
  notes,
  remove,
}: {
  notes?: Note[];
  remove: (n: Note) => void;
}) {
  if (!notes) return <p role="status">Loading notes…</p>;
  return (
    <ol>
      {notes.map((n) => (
        <li key={n.id}>
          <small>
            {new Date(n.timestamp).toLocaleString("en-US", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </small>
          <p>{n.text}</p>
          <button className="plain danger" onClick={() => remove(n)}>
            <Trash2 />
            Delete note
          </button>
        </li>
      ))}
      {notes.length === 0 && <li>No notes recorded.</li>}
    </ol>
  );
}
function History({ patient }: { patient: Patient }) {
  const [adding, open] = useState(false);
  const [removing, confirm] = useState<Note>();
  const [saved, setSaved] = useState(false);
  const cache = useQueryClient();
  const base = "/patients/" + patient.id;
  const notes = useRead<Note[]>(base + "/notes");
  const summary = useRead<{ summary: string }>(base + "/summary");
  function refresh() {
    setSaved(true);
    for (const url of ["/notes", "/summary"])
      void cache.invalidateQueries({ queryKey: [base + url] });
  }
  const remove = useMutation({
    mutationFn: (id: number) =>
      response(base + "/notes/" + id, { method: "DELETE" }),
    onSuccess: () => {
      refresh();
      confirm(undefined);
    },
  });
  return (
    <div className="history">
      <section>
        <div className="heading">
          <h2>Care notes</h2>
          <button onClick={() => open(true)}>
            <Plus />
            Add note
          </button>
        </div>
        {saved && (notes.error || summary.error) && (
          <p role="status">Change saved. Retry the unavailable view.</p>
        )}
        {notes.error ? (
          <Failure error={notes.error} retry={notes.refetch} />
        ) : (
          <Timeline notes={notes.data} remove={confirm} />
        )}
      </section>
      <section className="summary">
        <h2>
          <FileText />
          Patient summary
        </h2>
        {summary.error ? (
          <Failure error={summary.error} retry={summary.refetch} />
        ) : (
          <p>
            {summary.isFetching ? "Refreshing summary…" : summary.data?.summary}
          </p>
        )}
      </section>
      {adding && (
        <AddNote
          patient={patient}
          close={() => open(false)}
          refresh={refresh}
        />
      )}
      <Modal
        opened={!!removing}
        onClose={() => confirm(undefined)}
        title={"Delete note · " + patient.name}
      >
        <p>{removing?.text}</p>
        {remove.error && <p role="alert">{remove.error.message}</p>}
        <div className="actions">
          <button onClick={() => confirm(undefined)}>Cancel</button>
          <button
            className="remove"
            disabled={remove.isPending}
            onClick={() => removing && remove.mutate(removing.id)}
          >
            Delete note
          </button>
        </div>
      </Modal>
    </div>
  );
}
function Chart({ p }: { p: Patient }) {
  const [editing, open] = useState(false);
  const { state } = useLocation();
  const details = {
    "Date of birth": dateLabel(p.dob) + " · " + p.age + " years",
    "Blood type": p.blood,
    "Last visit": dateLabel(p.visit),
    Conditions: p.conditions,
    Allergies: p.allergies,
    Email: p.contact,
    Address: p.address,
  };
  return (
    <>
      <Link className="back" to={state?.from || "/patients"}>
        <ArrowLeft />
        {state?.from === "/" ? "Overview" : "All patients"}
      </Link>
      <div className="panel profile">
        <div className="heading">
          <div>
            <h1>{p.name}</h1>
            <small>
              Patient #{p.id} · <Status value={p.status} />
            </small>
          </div>
          <button onClick={() => open(true)}>
            <Pencil />
            Edit profile
          </button>
        </div>
        <dl>
          {Object.entries(details).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v || "Not recorded"}</dd>
            </div>
          ))}
        </dl>
        <History patient={p} />
      </div>
      {editing && <PatientDrawer patient={p} close={() => open(false)} />}
    </>
  );
}
export default function RecordView() {
  const { id } = useParams();
  const { data, error, refetch } = useRead<Patient>(
    "/patients/" + encodeURIComponent(id || ""),
  );
  if (error instanceof RequestError && [404, 422].includes(error.status))
    return <Missing record />;
  if (error) return <Failure error={error} retry={refetch} />;
  return data ? (
    <Chart key={data.id} p={data} />
  ) : (
    <p role="status">Loading record…</p>
  );
}
