import { useQuery } from "@tanstack/react-query";
import { Button, Drawer } from "@mantine/core";
import { usePanel } from "./usePanel";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import { type Patient, dateLabel, RequestError, patientQuery } from "./data";
import { Missing, Status, Failure } from "./ui";
import PatientDrawer from "./PatientDrawer";
import History from "./History";
function Chart({ p }: { p: Patient }) {
  const edit = usePanel();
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
          <Button onClick={edit.open}>
            <Pencil />
            Edit profile
          </Button>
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
      <Drawer {...edit.props} title={"Edit " + p.name} size="md">
        <PatientDrawer patient={p} close={edit.close} />
      </Drawer>
    </>
  );
}
export default function RecordView() {
  const { id } = useParams();
  const { data, error, refetch } = useQuery(patientQuery(id || ""));
  if (error instanceof RequestError && [404, 422].includes(error.status))
    return <Missing record />;
  if (error) return <Failure error={error} retry={refetch} />;
  return data ? (
    <Chart key={data.id} p={data} />
  ) : (
    <p role="status">Loading record…</p>
  );
}
