import { memo, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ChevronRight } from "lucide-react";
import { dateLabel, type Patient } from "./data";
import { Identity, Status } from "./ui";

const Row = memo(function Row({ p, from }: { p: Patient; from: string }) {
  return (
    <Link className="row" to={"/patients/" + p.id} state={{ from }}>
      <Identity p={p} />
      <span className="condition">{p.conditions || "Not recorded"}</span>
      <Status value={p.status} />
      <span className="visit">{dateLabel(p.visit)}</span>
      <ChevronRight />
    </Link>
  );
});
function Windowed({ rows, from }: { rows: Patient[]; from: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const v = useVirtualizer({
    count: rows.length,
    getScrollElement: () => ref.current,
    estimateSize: () => 70,
    overscan: 6,
  });
  return (
    <div
      ref={ref}
      className="window"
      role="region"
      tabIndex={0}
      aria-label="Scrollable patients"
    >
      <div style={{ height: v.getTotalSize(), position: "relative" }}>
        {v.getVirtualItems().map((item) => (
          <div
            key={item.key}
            data-index={item.index}
            ref={v.measureElement}
            style={{
              position: "absolute",
              width: "100%",
              top: 0,
              transform: "translateY(" + item.start + "px)",
            }}
          >
            <Row p={rows[item.index]} from={from} />
          </div>
        ))}
      </div>
    </div>
  );
}
export default function PatientList({
  rows,
  large = false,
}: {
  rows: Patient[];
  large?: boolean;
}) {
  const loc = useLocation();
  const from = loc.pathname + loc.search;
  return (
    <div className="results">
      <div className="row labels">
        <span>Patient</span>
        <span>Conditions</span>
        <span>Status</span>
        <span>Last visit</span>
      </div>
      {large ? (
        <Windowed key={from} rows={rows} from={from} />
      ) : (
        rows.map((p) => <Row key={p.id} p={p} from={from} />)
      )}
    </div>
  );
}
