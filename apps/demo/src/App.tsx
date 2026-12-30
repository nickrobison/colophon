import { CphProvider, type CphDensity, type CphTheme } from "@nickrobison/colophon";
import { CphConfigProvider, CphLocalStorageAdapter } from "@nickrobison/colophon-config";
import { CphToaster } from "@nickrobison/colophon-notifications";
import { useEffect, useMemo, useState, type ReactElement } from "react";

import { domains } from "./domains";
import { DashboardPage } from "./pages/DashboardPage";
import { DocumentPage } from "./pages/DocumentPage";
import { FormsPage } from "./pages/FormsPage";
import { TablesPage } from "./pages/TablesPage";

const storage = new CphLocalStorageAdapter();

type Route = "dashboard" | "forms" | "tables" | "document";

function readSeed(): Readonly<{ theme: CphTheme; density: CphDensity }> {
  const q = new URLSearchParams(window.location.search);
  const theme = q.get("theme");
  const density = q.get("density");
  return {
    theme: theme === "dark" ? "dark" : "light",
    density: density === "compact" || density === "dense" ? density : "comfortable",
  };
}

function readRoute(current: Route): Route {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash === "" || hash === "dashboard") return "dashboard";
  if (hash === "forms" || hash === "tables" || hash === "document") return hash;
  return current;
}

function renderPage(route: Route): ReactElement {
  switch (route) {
    case "forms":
      return <FormsPage />;
    case "tables":
      return <TablesPage />;
    case "document":
      return <DocumentPage />;
    case "dashboard":
      return <DashboardPage />;
  }
}

export function App() {
  const [route, setRoute] = useState<Route>(() => readRoute("dashboard"));
  // URL params are a seed only: parsed once at startup and merged into the
  // app config input. Stored preferences still win over the seed.
  const [seed] = useState(() => readSeed());
  const seedConfig = useMemo(
    () => ({
      core: { theme: seed.theme, density: seed.density },
    }),
    [seed],
  );

  useEffect(() => {
    const handleHashChange = () => {
      setRoute((current) => readRoute(current));
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  return (
    <CphConfigProvider domains={domains} config={seedConfig} storage={storage}>
      <CphProvider>
        {renderPage(route)}
        <CphToaster />
      </CphProvider>
    </CphConfigProvider>
  );
}
