import { CphProvider } from "@nickrobison/colophon";
import { CphToaster } from "@nickrobison/colophon-notifications";
import { type ReactElement, useEffect, useState } from "react";

import { readAppearance } from "./appearance";
import { DashboardPage } from "./pages/DashboardPage";
import { DocumentPage } from "./pages/DocumentPage";
import { FormsPage } from "./pages/FormsPage";
import { TablesPage } from "./pages/TablesPage";

type Route = "dashboard" | "forms" | "tables" | "document";

/**
 * Resolves the route for a hash. Known routes win; an empty hash returns to the
 * dashboard; any other hash (an in-page anchor such as `#field-anatomy`) keeps
 * the current route so table-of-contents links stay on their page.
 */
function readRoute(current: Route): Route {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash === "" || hash === "dashboard") {
    return "dashboard";
  }
  if (hash === "forms" || hash === "tables" || hash === "document") {
    return hash;
  }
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
  const appearance = readAppearance();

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
    <CphProvider defaultTheme={appearance.theme} defaultDensity={appearance.density}>
      {renderPage(route)}
      <CphToaster />
    </CphProvider>
  );
}
