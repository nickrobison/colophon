import { useEffect, useState } from "react";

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

export function App() {
  const [route, setRoute] = useState<Route>(() => readRoute("dashboard"));

  useEffect(() => {
    const handleHashChange = () => {
      setRoute((current) => readRoute(current));
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  if (route === "forms") {
    return <FormsPage />;
  }
  if (route === "tables") {
    return <TablesPage />;
  }
  if (route === "document") {
    return <DocumentPage />;
  }
  return <DashboardPage />;
}
