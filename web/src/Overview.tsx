import { useQuery } from "@tanstack/react-query";
import { Button } from "@mantine/core";
import { Link } from "react-router-dom";
import { ArrowRight, Users, UserCheck, UserMinus } from "lucide-react";
import { directoryQuery } from "./data";
import PatientList from "./PatientList";
import { Failure } from "./ui";
export default function Overview() {
  const active = useQuery(directoryQuery("status=Active&size=1"));
  const inactive = useQuery(directoryQuery("status=Inactive&size=1"));
  const recent = useQuery(directoryQuery("size=7"));
  const failed = [active, inactive, recent].find((r) => r.error);
  if (failed?.error)
    return <Failure error={failed.error} retry={failed.refetch} />;
  if (!recent.data || !active.data || !inactive.data)
    return <p role="status">Loading practice…</p>;
  const total = recent.data.total;
  const groups = [
    { label: "All patients", icon: Users, n: total, to: "" },
    {
      label: "Active",
      icon: UserCheck,
      n: active.data.total,
      to: "?status=Active",
    },
    {
      label: "Inactive",
      icon: UserMinus,
      n: inactive.data.total,
      to: "?status=Inactive",
    },
  ];
  return (
    <>
      <div className="heading">
        <h1>Practice overview</h1>
        <Button component={Link} variant="filled" to="/patients">
          View patients <ArrowRight />
        </Button>
      </div>
      <section className="panel overview" aria-label="Patient status">
        <div className="stats">
          {groups.map(({ label, n, icon: Icon, to }) => (
            <Link key={label} to={"/patients" + to}>
              <span className="statIcon">
                <Icon />
              </span>
              <strong>{n}</strong>
              {label}
            </Link>
          ))}
        </div>
        {total > 0 && (
          <div className="chart">
            {groups
              .slice(1)
              .filter((g) => g.n > 0)
              .map((g) => (
                <Link
                  key={g.label}
                  to={"/patients" + g.to}
                  aria-label={g.label + " patients: " + g.n}
                  title={g.label + " · " + g.n}
                  style={{ width: (g.n / total) * 100 + "%" }}
                  className={g.label}
                />
              ))}
          </div>
        )}
      </section>
      <section className="panel">
        <h2 className="inset">Recent visits</h2>
        <PatientList rows={recent.data.items.filter((p) => p.visit)} />
        {!recent.data.items[0]?.visit && (
          <p className="empty">No visits recorded.</p>
        )}
      </section>
    </>
  );
}
