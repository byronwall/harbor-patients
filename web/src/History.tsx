import { useState, type MouseEvent } from "react";
import { Plus, Trash2, FileText } from "lucide-react";
import { usePanel } from "./usePanel";
import { useForm } from "@mantine/form";
import {
  Drawer,
  Modal,
  Button,
  Textarea,
  TextInput,
  Alert,
} from "@mantine/core";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { type Patient, type Note, response, write, sectionQuery } from "./data";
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
  const form = useForm({ initialValues: { timestamp: local, text: "" } });
  const save = useMutation({
    mutationFn: ({ timestamp, text }: typeof form.values) =>
      write("/patients/" + patient.id + "/notes", {
        timestamp: new Date(timestamp).toISOString(),
        text,
      }),
    onSuccess: () => {
      refresh();
      close();
    },
  });
  const canSave = !!form.values.text.trim() && !save.isPending;
  return (
    <form
      onSubmit={form.onSubmit((values) => {
        if (canSave) save.mutate(values);
      })}
    >
      <div className="fields">
        <TextInput
          label="Recorded at"
          required
          withAsterisk={false}
          type="datetime-local"
          {...form.getInputProps("timestamp")}
        />
        <Textarea
          label="Note"
          required
          withAsterisk={false}
          {...form.getInputProps("text")}
          data-autofocus
          aria-keyshortcuts="Meta+Enter"
          onKeyDown={(e) => {
            if (e.key !== "Enter" || !e.metaKey || e.nativeEvent.isComposing)
              return;
            e.preventDefault();
            if (!e.repeat) e.currentTarget.form?.requestSubmit();
          }}
          maxLength={4000}
          rows={8}

          placeholder="Write a care note"
        />
      </div>
      {save.error && <Alert color="red">{save.error.message}</Alert>}
      <div className="actions">
        <Button type="button" onClick={close}>
          Cancel
        </Button>
        <Button
          disabled={!canSave}
          loading={save.isPending}
          type="submit"
          variant="filled"
        >
          Save note
        </Button>
      </div>
    </form>
  );
}
function Timeline({
  notes,
  remove,
}: {
  notes?: Note[];
  remove: (n: Note, event: MouseEvent<HTMLButtonElement>) => void;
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
          <Button
            variant="subtle"
            color="var(--danger)"
            size="compact-xs"
            onClick={(event) => remove(n, event)}
          >
            <Trash2 />
            Delete note
          </Button>
        </li>
      ))}
      {notes.length === 0 && <li>No notes recorded.</li>}
    </ol>
  );
}
export default function History({ patient }: { patient: Patient }) {
  const add = usePanel();
  const deletion = usePanel();
  const [removing, confirm] = useState<Note>();
  const [saved, setSaved] = useState(false);
  const cache = useQueryClient();
  const base = "/patients/" + patient.id;
  const notesQuery = sectionQuery(patient.id, "notes");
  const summaryQuery = sectionQuery(patient.id, "summary");
  const notes = useQuery(notesQuery);
  const summary = useQuery(summaryQuery);
  function refresh() {
    setSaved(true);
    void cache.invalidateQueries({ queryKey: notesQuery.queryKey });
    void cache.invalidateQueries({ queryKey: summaryQuery.queryKey });
  }
  const mutationKey = [...notesQuery.queryKey, "delete"];
  // A second event can arrive before React renders the pending state.
  function dismiss() {
    if (!cache.isMutating({ mutationKey })) deletion.close();
  }
  const remove = useMutation({
    mutationKey,
    networkMode: "always",
    mutationFn: (id: number) =>
      response(base + "/notes/" + id, { method: "DELETE" }),
    onSuccess: () => {
      refresh();
      deletion.close();
    },
  });
  return (
    <div className="history">
      <section>
        <div className="heading">
          <h2>Care notes</h2>
          <Button onClick={add.open}>
            <Plus />
            Add note
          </Button>
        </div>
        {saved && (notes.error || summary.error) && (
          <p role="status">Change saved. Retry the unavailable view.</p>
        )}
        {notes.error ? (
          <Failure error={notes.error} retry={notes.refetch} />
        ) : (
          <Timeline
            notes={notes.data}
            remove={(note, event) => {
              remove.reset();
              confirm(note);
              deletion.open(event);
            }}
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
      <Drawer {...add.props} title={"Add note · " + patient.name}>
        <AddNote patient={patient} close={add.close} refresh={refresh} />
      </Drawer>
      <Modal
        {...deletion.props}
        title={"Delete note · " + patient.name}
        onClose={dismiss}
        withCloseButton={!remove.isPending}
      >
        <p>{removing?.text}</p>
        {remove.error && <Alert color="red">{remove.error.message}</Alert>}
        <div className="actions">
          <Button disabled={remove.isPending} onClick={dismiss}>
            Cancel
          </Button>
          <Button
            variant="filled"
            color="red.9"
            loading={remove.isPending}
            onClick={() => {
              if (removing && !cache.isMutating({ mutationKey }))
                remove.mutate(removing.id);
            }}
          >
            Delete note
          </Button>
        </div>
      </Modal>
    </div>
  );
}
