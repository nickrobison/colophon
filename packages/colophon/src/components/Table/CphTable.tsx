import { Fragment, type ReactElement } from "react";
import { Button } from "react-aria-components";

import { useControllableState } from "../../hooks/useControllableState";
import { CphBadge } from "../Badge/Badge";
import { CphButton } from "../Button/CphButton";
import { CphIcon } from "../Icon/CphIcon";
import { CphMetroProgress, type CphMetroProgressStage } from "../MetroProgress/CphMetroProgress";

export interface CphRow {
  id: string;
  inquiry: string;
  owner: string;
  sources: number;
  stageLabel: string;
  /** Optional research stage stops rendered with CphMetroProgress in the Stage column. */
  stages?: readonly CphMetroProgressStage[];
  updated: string;
  note: string;
  concepts: string[];
}

export interface CphTableProps {
  rows: readonly CphRow[];
  /**
   * Controlled expanded row ids; pair with onExpandedIdsChange. Omit (or
   * pass `undefined`) to manage expansion internally.
   */
  expandedIds?: readonly string[];
  /**
   * Called with the next expanded row ids on every row toggle, in controlled
   * and uncontrolled usage.
   */
  onExpandedIdsChange?: (ids: string[]) => void;
  /** Renders an "Open inquiry" action in the expanded detail row. */
  onOpenInquiry?: (row: CphRow) => void;
}

export function CphTable({
  rows,
  expandedIds,
  onExpandedIdsChange,
  onOpenInquiry,
}: Readonly<CphTableProps>): ReactElement {
  const { value: expanded, setValue: setExpandedIds } = useControllableState<readonly string[]>({
    ...(expandedIds !== undefined ? { value: expandedIds } : { defaultValue: [] }),
    // The hook reports ids as `readonly string[]`; the table's change
    // callback has always received the mutable `string[]` it computes.
    ...(onExpandedIdsChange !== undefined
      ? { onChange: (ids) => onExpandedIdsChange(ids as string[]) }
      : {}),
  });
  const toggle = (id: string) => {
    const next = expanded.includes(id)
      ? expanded.filter((expandedId) => expandedId !== id)
      : [...expanded, id];
    setExpandedIds(next);
  };

  return (
    <div className="cph-table-wrap">
      <table className="cph-table">
        <colgroup>
          <col className="cph-table__col-expand" />
          <col />
          <col />
          <col />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th>
              <span className="cph-sr-only">Expand</span>
            </th>
            <th>Inquiry</th>
            <th>Researcher</th>
            <th>Sources</th>
            <th>Stage</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const open = expanded.includes(row.id);
            return (
              <Fragment key={row.id}>
                <tr className={open ? "cph-table__row--expanded" : ""}>
                  <td>
                    <Button
                      aria-expanded={open}
                      aria-label={`${open ? "Collapse" : "Expand"} ${row.inquiry}`}
                      className="cph-table__row-toggle"
                      onPress={() => toggle(row.id)}
                    >
                      <CphIcon name="chevron" size={16} />
                    </Button>
                  </td>
                  <td>
                    <div className="cph-table__inquiry-title">
                      <strong>{row.inquiry}</strong>
                      <span>{row.id}</span>
                    </div>
                  </td>
                  <td>{row.owner}</td>
                  <td>
                    <span className="cph-table__source-count">{row.sources}</span>
                  </td>
                  <td>
                    {row.stages !== undefined ? (
                      <CphMetroProgress stages={row.stages} label={row.stageLabel} />
                    ) : (
                      row.stageLabel
                    )}
                  </td>
                  <td className="cph-table__updated">{row.updated}</td>
                </tr>
                {open && (
                  <tr className="cph-table__detail-row">
                    <td />
                    <td colSpan={5}>
                      <div className="cph-table__detail">
                        <div>
                          <span className="cph-eyebrow">Research note</span>
                          <p>{row.note}</p>
                        </div>
                        {row.concepts.length > 0 && (
                          <div className="cph-table__detail-concepts">
                            <span className="cph-eyebrow">Linked concepts</span>
                            <div>
                              {row.concepts.map((concept) => (
                                <CphBadge key={concept}>{concept}</CphBadge>
                              ))}
                            </div>
                          </div>
                        )}
                        {onOpenInquiry !== undefined && (
                          <CphButton
                            variant="text"
                            className="cph-table__detail-action"
                            onPress={() => onOpenInquiry(row)}
                          >
                            <span>Open inquiry</span>
                            <CphIcon name="arrow" size={15} />
                          </CphButton>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
