import { useId, useState, type ReactElement, type ReactNode } from "react";

import { useCphDensityValue } from "../../theme/cphContext";
import { CphButton } from "../Button/CphButton";
import { CphIcon } from "../Icon/CphIcon";

export interface CphInsightConnection {
  from: ReactNode;
  to: ReactNode;
}

export interface CphInsightPanelProps {
  eyebrow?: string;
  /** Accessible name for the complementary aside. Defaults to "Insight panel". */
  label?: string;
  title: string;
  children: ReactNode;
  actionLabel?: string;
  brief?: string;
  /** Label for the action while the evidence brief is open. Defaults to "Close evidence brief". */
  briefCloseLabel?: string;
  /** Heading for the evidence brief disclosure. Defaults to "Evidence brief". */
  briefHeading?: string;
  /** Optional connection row, e.g. Epistemology → Political economy. */
  connection?: CphInsightConnection;
}

export function CphInsightPanel({
  eyebrow = "FIELD NOTE · 017",
  label = "Insight panel",
  title,
  children,
  actionLabel = "Examine connections",
  brief,
  briefCloseLabel = "Close evidence brief",
  briefHeading = "Evidence brief",
  connection,
}: Readonly<CphInsightPanelProps>): ReactElement {
  const density = useCphDensityValue();
  const [open, setOpen] = useState(false);
  const briefId = useId();
  return (
    <aside aria-label={label} className="cph-insight">
      {density === "comfortable" && <div className="cph-insight__folio">{eyebrow}</div>}
      <span aria-hidden="true" className="cph-insight__icon">
        <CphIcon name="spark" size={22} />
      </span>
      <h2>{title}</h2>
      <div>{children}</div>
      {connection !== undefined && (
        <div className="cph-insight__connection">
          <span>{connection.from}</span>
          <i aria-hidden="true" />
          <span>{connection.to}</span>
        </div>
      )}
      {brief !== undefined && (
        <CphButton
          variant="row"
          aria-expanded={open}
          aria-controls={briefId}
          onPress={() => setOpen((value) => !value)}
        >
          <span>{open ? briefCloseLabel : actionLabel}</span>
          <CphIcon name={open ? "chevron" : "arrow"} size={15} />
        </CphButton>
      )}
      {open && brief !== undefined && (
        <div className="cph-insight__disclosure" id={briefId}>
          <strong>{briefHeading}</strong>
          <p>{brief}</p>
        </div>
      )}
    </aside>
  );
}
