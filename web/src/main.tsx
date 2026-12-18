import "@mantine/core/styles.css";
import "./style.css";
import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  useLocation,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  MantineProvider,
  useMantineColorScheme,
  useComputedColorScheme,
} from "@mantine/core";
import { LayoutDashboard, Users, Sun, Moon, Waves } from "lucide-react";
import Directory from "./Directory";
import { Missing } from "./ui";
const RecordView = lazy(() => import("./RecordView"));
const Overview = lazy(() => import("./Overview"));
const cache = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});
function Shell() {
  const { toggleColorScheme } = useMantineColorScheme();
  const dark = useComputedColorScheme() === "dark";
  const { pathname } = useLocation();
  return (
    <div className="shell">
      <aside>
        <Link className="brand" to="/">
          <Waves />
          Harbor
        </Link>
        <nav>
          <NavLink to="/">
            <LayoutDashboard />
            Overview
          </NavLink>
          <NavLink to="/patients">
            <Users />
            Patients
          </NavLink>
        </nav>
        <div className="staff">
          <span className="avatar">AS</span>
          <div>
            Alex Scott<small>Practice admin</small>
          </div>
        </div>
      </aside>
      <main
        onClickCapture={(event) => {
          document.documentElement.toggleAttribute(
            "data-pointer",
            event.detail > 0,
          );
        }}
      >
        <header>
          <div>
            <Link to="/">Workspace</Link> <span>/</span>{" "}
            {pathname === "/" ? (
              "Overview"
            ) : (
              <Link to="/patients">Patients</Link>
            )}
          </div>
          <div className="inline">
            <small>Demo practice</small>
            <button
              aria-label={dark ? "Light theme" : "Dark theme"}
              className="icon"
              onClick={() => toggleColorScheme()}
            >
              {dark ? <Sun /> : <Moon />} {dark ? "Light" : "Dark"}
            </button>
          </div>
        </header>
        <article>
          <Suspense fallback={<p role="status">Loading…</p>}>
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/patients" element={<Directory />} />
              <Route path="/patients/:id" element={<RecordView />} />
              <Route path="*" element={<Missing />} />
            </Routes>
          </Suspense>
        </article>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <MantineProvider
    defaultColorScheme="light"
    theme={{
      respectReducedMotion: true,
      components: {
        Drawer: { defaultProps: { transitionProps: { duration: 0 } } },
        Modal: { defaultProps: { transitionProps: { duration: 0 } } },
      },
    }}
  >
    <QueryClientProvider client={cache}>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </QueryClientProvider>
  </MantineProvider>,
);
