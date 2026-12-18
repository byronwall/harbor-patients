import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import { type Patient, dateLabel, RequestError, useRead } from "./data";
import { Missing, Status, Failure } from "./ui";
import PatientDrawer from "./PatientDrawer";
import History from "./History";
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
