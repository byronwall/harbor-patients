import { Button, NativeSelect, TextInput, Alert } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  type Patient,
  type Profile,
  today,
  write,
  patientQuery,
  sectionQuery,
} from "./data";
const empty: Profile = {
  name: "",
  dob: "",
  contact: "",
  address: "",
  conditions: "",
  allergies: "",
  blood: "",
  status: "Active",
  visit: null,
};
function validate(p: Profile) {
  const errors: Record<string, string> = {};
  if (!p.name.trim()) errors.name = "Enter a name.";
  if (!p.dob || p.dob > today())
    errors.dob = "Enter a birth date through today.";
  if (p.visit && (p.visit < p.dob || p.visit > today()))
    errors.visit = "Choose a date between birth and today.";
  if (p.contact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.contact))
    errors.contact = "Use a valid email address.";
  return errors;
}
const fields = [
  ["name", "Full name"],
  ["dob", "Date of birth"],
  ["contact", "Email"],
  ["address", "Address"],
  ["conditions", "Conditions"],
  ["allergies", "Allergies"],
  ["visit", "Last visit"],
] as const;
export default function PatientDrawer({
  patient,
  close,
}: {
  patient?: Patient;
  close: () => void;
}) {
  const form = useForm({
    initialValues: { ...empty, ...patient, visit: patient?.visit ?? "" },
    validate,
    transformValues: ({
      visit,
      name,
      dob,
      status,
      blood,
      contact,
      address,
      conditions,
      allergies,
    }) => ({
      name,
      dob,
      status,
      blood,
      contact,
      address,
      conditions,
      allergies,
      visit: visit || null,
    }),
  });
  const cache = useQueryClient();
  const navigate = useNavigate();
  const save = useMutation({
    mutationFn: (body: Profile) =>
      write<Patient>(
        patient ? "/patients/" + patient.id : "/patients",
        body,
        patient ? "PUT" : "POST",
      ),
    onSuccess: async (p) => {
      const { queryKey } = patientQuery(String(p.id));
      await cache.cancelQueries({ queryKey, exact: true });
      cache.setQueryData(queryKey, p);
      void cache.invalidateQueries({ queryKey: ["directory"] });
      void cache.invalidateQueries({
        queryKey: sectionQuery(p.id, "summary").queryKey,
      });
      close();
      if (!patient) navigate("/patients/" + p.id);
    },
  });
  return (
    <form noValidate onSubmit={form.onSubmit((values) => save.mutate(values))}>
      <div className="fields">
        {fields.map(([name, label]) => {
          const date = name === "dob" || name === "visit";
          return (
            <TextInput
              key={name}
              label={label}
              required={name === "name" || name === "dob"}
              data-autofocus={name === "name" || undefined}
              type={date ? "date" : name === "contact" ? "email" : "text"}
              max={date ? today() : undefined}
              maxLength={name === "name" ? 100 : 300}
              {...form.getInputProps(name)}
            />
          );
        })}
        <div className="pair">
          <NativeSelect
            label="Blood type"
            {...form.getInputProps("blood")}
            data={[
              { value: "", label: "Not recorded" },
              "A+",
              "A-",
              "B+",
              "B-",
              "AB+",
              "AB-",
              "O+",
              "O-",
            ]}
          />
          <NativeSelect
            label="Status"
            {...form.getInputProps("status")}
            data={["Active", "Inactive"]}
          />
        </div>
      </div>
      {save.error && <Alert color="red">{save.error.message}</Alert>}
      <div className="actions">
        <Button type="button" onClick={close}>
          Cancel
        </Button>
        <Button type="submit" loading={save.isPending} variant="filled">
          Save patient
        </Button>
      </div>
    </form>
  );
}
