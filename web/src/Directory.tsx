import { useQuery } from "@tanstack/react-query";
import {
  Button,
  ActionIcon,
  NativeSelect,
  TextInput,
  UnstyledButton,
  Drawer,
} from "@mantine/core";
import { usePanel } from "./usePanel";
import { useState, useEffect, type FormEvent } from "react";
import { useSearchParams, Navigate } from "react-router-dom";
import { useDebouncedCallback } from "@mantine/hooks";
import {
  Search,
  Plus,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { type Page, directoryQuery } from "./data";
import PatientList from "./PatientList";
import { Failure } from "./ui";
import PatientDrawer from "./PatientDrawer";
type Change = (fields: Record<string, string>) => void;
const advanced = ["condition", "min_age", "max_age", "since", "until"];
function SearchBox({ query, change }: { query: string; change: Change }) {
  const [text, set] = useState(query);
  const search = useDebouncedCallback((q: string) => change({ q }), 220);
  useEffect(() => {
    set(query);
  }, [query]);
  return (
    <TextInput
      className="search"
      leftSection={<Search />}
      aria-label="Search patients"
      type="search"
      placeholder="Search by name or ID"
      maxLength={100}
      value={text}
      onChange={(e) => {
        set(e.target.value);
        search(e.target.value);
      }}
    />
  );
}
function Filters({
  params,
  change,
}: {
  params: URLSearchParams;
  change: Change;
}) {
  const [open, toggle] = useState(false);
  const count = advanced.filter((k) => params.has(k)).length;
  function apply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    change(
      Object.fromEntries(new FormData(e.currentTarget)) as Record<
        string,
        string
      >,
    );
    toggle(false);
  }
  return (
    <>
      <div className="tabs">
        {["", "Active", "Inactive"].map((s) => (
          <UnstyledButton
            key={s}
            aria-pressed={(params.get("status") || "") === s}
            onClick={() => change({ status: s })}
          >
            {s || "All patients"}
          </UnstyledButton>
        ))}
      </div>
      <div className="toolbar">
        <SearchBox query={params.get("q") || ""} change={change} />
        <Button aria-expanded={open} onClick={() => toggle(!open)}>
          <SlidersHorizontal />
          Filters {count || ""}
        </Button>
        <NativeSelect
          className="sort"
          aria-label="Sort by"
          value={
            (params.get("sort") || "visit") +
            "-" +
            (params.get("order") || "desc")
          }
          onChange={(e) => {
            const [sort, order] = e.target.value.split("-");
            change({ sort, order });
          }}
        >
          <option value="visit-desc">Last visit · newest</option>
          <option value="visit-asc">Last visit · oldest</option>
          <option value="name-asc">Name · A–Z</option>
          <option value="name-desc">Name · Z–A</option>
          <option value="age-desc">Age · oldest</option>
          <option value="age-asc">Age · youngest</option>
        </NativeSelect>
        {params.size > 0 && (
          <Button variant="subtle" onClick={() => change({ reset: "1" })}>
            Reset
          </Button>
        )}
      </div>
      {open && (
        <form key={params.toString()} className="filters" onSubmit={apply}>
          {[
            "Condition",
            "Min age",
            "Max age",
            "Visit from",
            "Visit through",
          ].map((label, i) => (
            <TextInput
              key={label}
              label={label}
              type={["text", "number", "number", "date", "date"][i]}
              name={advanced[i]}
              min={i === 1 || i === 2 ? 0 : undefined}
              defaultValue={params.get(advanced[i]) || ""}
            />
          ))}
          <Button variant="filled" type="submit">
            Apply
          </Button>
        </form>
      )}
    </>
  );
}
function Results({ data, change }: { data: Page; change: Change }) {
  const { total, page, size, items } = data;
  const pages = Math.ceil(total / size);
  const [windowed, set] = useState(true);
  if (page > Math.max(1, pages)) return <LastPage page={Math.max(1, pages)} />;
  if (!total)
    return (
      <div className="empty">
        No patients found.{" "}
        <Button onClick={() => change({ reset: "1" })}>Clear filters</Button>
      </div>
    );
  return (
    <>
      <PatientList rows={items} large={size === 100 && windowed} />
      <footer>
        <span>
          {(page - 1) * size + 1}–{(page - 1) * size + items.length} of {total}
        </span>
        <div className="inline">
          {size === 100 && (
            <Button onClick={() => set(!windowed)}>
              {windowed ? "Show full page" : "Use windowing"}
            </Button>
          )}
          <NativeSelect
            aria-label="Page size"
            value={size}
            onChange={(e) => change({ size: e.target.value })}
          >
            {[20, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n} per page
              </option>
            ))}
          </NativeSelect>
          <ActionIcon
            disabled={page === 1}
            aria-label="Previous page"
            onClick={() => change({ page: String(page - 1) })}
          >
            <ChevronLeft />
          </ActionIcon>
          {page} / {pages}
          <ActionIcon
            aria-label="Next page"
            disabled={page >= pages}
            onClick={() => change({ page: String(page + 1) })}
          >
            <ChevronRight />
          </ActionIcon>
        </div>
      </footer>
    </>
  );
}
function LastPage({ page }: { page: number }) {
  const [params] = useSearchParams();
  const next = new URLSearchParams(params);
  next.set("page", String(page));
  return <Navigate replace to={"?" + next} />;
}
export default function Directory() {
  const [params, set] = useSearchParams();
  const add = usePanel();
  const list = useQuery(directoryQuery(params.toString()));
  const change: Change = (fields) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [k, v] of Object.entries(fields)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    set(fields.reset ? {} : next, { replace: true });
  };
  return (
    <>
      <div className="heading">
        <h1>Patients</h1>
        <Button variant="filled" onClick={add.open}>
          <Plus />
          Add patient
        </Button>
      </div>
      <section className="panel">
        <Filters params={params} change={change} />
        {list.error ? (
          <Failure error={list.error} retry={list.refetch} />
        ) : list.data ? (
          <Results data={list.data} change={change} />
        ) : (
          <p role="status" className="empty">
            Loading patients…
          </p>
        )}
      </section>
      <Drawer {...add.props} title="Add patient" size="md">
        <PatientDrawer close={add.close} />
      </Drawer>
    </>
  );
}
