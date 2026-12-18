import { useState, type FormEvent } from "react";
import { Plus, Trash2, FileText } from "lucide-react";
import { Drawer, Modal } from "@mantine/core";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type Patient, type Note, response, write, useRead } from "./data";
import { Failure } from "./ui";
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
  const canSave = !!text.trim() && !save.isPending;
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSave) return;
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
              data-autofocus
              aria-keyshortcuts="Meta+Enter"
              onKeyDown={(e) => {
                if (
                  e.key !== "Enter" ||
                  !e.metaKey ||
                  e.nativeEvent.isComposing
                )
                  return;
                e.preventDefault();
                if (!e.repeat) e.currentTarget.form?.requestSubmit();
              }}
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
          <button disabled={!canSave} className="primary">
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
  remove: (n: Note, trigger: HTMLButtonElement) => void;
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
          <button
            className="plain danger"
            onClick={(event) => remove(n, event.currentTarget)}
          >
            <Trash2 />
            Delete note
          </button>
        </li>
      ))}
      {notes.length === 0 && <li>No notes recorded.</li>}
    </ol>
  );
}
export default function History({ patient }: { patient: Patient }) {
  const [adding, open] = useState(false);
  const [removing, confirm] = useState<{
    note: Note;
    trigger: HTMLButtonElement;
  }>();
  function cancelRemoval() {
    confirm(undefined);
    removing?.trigger.focus({ preventScroll: true });
  }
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
          <Timeline
            notes={notes.data}
            remove={(note, trigger) => confirm({ note, trigger })}
          />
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
        returnFocus={false}
        onClose={cancelRemoval}
        title={"Delete note · " + patient.name}
      >
        <p>{removing?.note.text}</p>
        {remove.error && <p role="alert">{remove.error.message}</p>}
        <div className="actions">
          <button onClick={cancelRemoval}>Cancel</button>
          <button
            className="remove"
            disabled={remove.isPending}
            onClick={() => removing && remove.mutate(removing.note.id)}
          >
            Delete note
          </button>
        </div>
      </Modal>
    </div>
  );
}
