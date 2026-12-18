import { useForm } from "@mantine/form";
import { Alert, Button, Textarea, TextInput } from "@mantine/core";
import { useMutation } from "@tanstack/react-query";
import { type Patient, write } from "./data";

export default function AddNote({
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
