import { useState, type ReactNode } from "react";

import { CphButton } from "../Button/CphButton";

export function CphInsightPanel({
  eyebrow = "FIELD NOTE · 017",
  title,
  children,
  actionLabel = "Examine connections",
  brief,
}: Readonly<{
  eyebrow?: string;
  title: string;
  children: ReactNode;
  actionLabel?: string;
  brief?: string;
}>) {
  const [open, setOpen] = useState(false);
  return (
    <aside aria-label="Insight panel" className="cph-insight">
      <div className="cph-insight__folio">{eyebrow}</div>
      <h2>{title}</h2>
      <div>{children}</div>
      <CphButton variant="row" onPress={() => setOpen((v) => !v)}>
        {open ? "Close evidence brief" : actionLabel}
      </CphButton>
      {open && brief && (
        <div className="cph-insight__disclosure">
          <strong>Evidence brief</strong>
          <p>{brief}</p>
        </div>
      )}
    </aside>
  );
}
