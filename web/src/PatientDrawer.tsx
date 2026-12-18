import { Drawer } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { type Patient, type Profile, today, write } from "./data";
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
function editable(p?: Patient): Profile {
  const {
    name,
    dob,
    contact,
    address,
    status,
    blood,
    conditions,
    allergies,
    visit,
  } = p || empty;
  return {
    name,
    dob,
    contact,
    address,
    status,
    blood,
    conditions,
    allergies,
    visit,
  };
}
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
  const form = useForm<Profile>({ initialValues: editable(patient), validate });
  const cache = useQueryClient();
  const navigate = useNavigate();
  const save = useMutation({
    mutationFn: (body: Profile) =>
      write<Patient>(
        patient ? "/patients/" + patient.id : "/patients",
        body,
        patient ? "PUT" : "POST",
      ),
    onSuccess: (p) => {
      cache.setQueryData(["/patients/" + p.id], p);
      void cache.invalidateQueries();
      close();
      if (!patient) navigate("/patients/" + p.id);
    },
  });
  return (
    <Drawer
      position="right"
      opened
      onClose={close}
      title={patient ? "Edit " + patient.name : "Add patient"}
      size="md"
    >
      <form
        noValidate
        onSubmit={form.onSubmit((values) => save.mutate(values))}
      >
        <div className="fields">
          {fields.map(([name, label]) => {
            const date = name === "dob" || name === "visit";
            return (
              <label key={name}>
                {label}
                {["name", "dob"].includes(name) && " *"}
                <input
                  type={date ? "date" : "text"}
                  max={date ? today() : undefined}
                  maxLength={name === "name" ? 100 : 300}
                  value={form.values[name] || ""}
                  aria-invalid={!!form.errors[name]}
                  onChange={(e) =>
                    form.setFieldValue(
                      name,
                      name === "visit" && !e.target.value
                        ? null
                        : e.target.value,
                    )
                  }
                />
                {form.errors[name] && (
                  <span role="alert">{form.errors[name]}</span>
                )}
              </label>
            );
          })}
          <div className="pair">
            <label>
              Blood type
              <select {...form.getInputProps("blood")}>
                <option value="">Not recorded</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select {...form.getInputProps("status")}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </label>
          </div>
        </div>
        {save.error && <p role="alert">{save.error.message}</p>}
        <div className="actions">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button disabled={save.isPending} className="primary">
            Save patient
          </button>
        </div>
      </form>
    </Drawer>
  );
}
