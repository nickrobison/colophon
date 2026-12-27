import type { ReactElement } from "react";
import { Button, Cell, Column, Row, Table, TableBody, TableHeader } from "react-aria-components";

import { useControllableState } from "../../hooks/useControllableState";
import { CphBadge } from "../Badge/Badge";
import { CphButton } from "../Button/CphButton";
import { CphIcon } from "../Icon/CphIcon";
import { CphMetroProgress, type CphMetroProgressStage } from "../MetroProgress/CphMetroProgress";

export interface CphInquiryRow {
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

export interface CphInquiryRegisterProps {
  rows: readonly CphInquiryRow[];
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
  onOpenInquiry?: (row: CphInquiryRow) => void;
  /**
   * Accessible word for the sr-only expand column header and for row toggles
   * of collapsed rows. Defaults to "Expand".
   */
  expandLabel?: string;
  /**
   * Accessible word for row toggles of expanded rows. Defaults to "Collapse".
   */
  collapseLabel?: string;
  /** Column header for the inquiry column. Defaults to "Inquiry". */
  inquiryColumnLabel?: string;
  /** Column header for the researcher column. Defaults to "Researcher". */
  researcherColumnLabel?: string;
  /** Column header for the sources column. Defaults to "Sources". */
  sourcesColumnLabel?: string;
  /** Column header for the stage column. Defaults to "Stage". */
  stageColumnLabel?: string;
  /** Column header for the updated column. Defaults to "Updated". */
  updatedColumnLabel?: string;
  /** Eyebrow for the expanded note in a detail row. Defaults to "Research note". */
  noteEyebrow?: string;
  /** Eyebrow for the linked concepts list in a detail row. Defaults to "Linked concepts". */
  conceptsEyebrow?: string;
  /** Label for the "Open inquiry" action in a detail row. Defaults to "Open inquiry". */
  openInquiryLabel?: string;
}

export function CphInquiryRegister({
  rows,
  expandedIds,
  onExpandedIdsChange,
  onOpenInquiry,
  expandLabel = "Expand",
  collapseLabel = "Collapse",
  inquiryColumnLabel = "Inquiry",
  researcherColumnLabel = "Researcher",
  sourcesColumnLabel = "Sources",
  stageColumnLabel = "Stage",
  updatedColumnLabel = "Updated",
  noteEyebrow = "Research note",
  conceptsEyebrow = "Linked concepts",
  openInquiryLabel = "Open inquiry",
}: Readonly<CphInquiryRegisterProps>): ReactElement {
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
    <div className="cph-inquiry-table-wrap">
      <Table aria-label="Inquiries" className="cph-inquiry-table">
        <TableHeader>
          <Column id="expand" className="cph-inquiry-table__col-expand">
            <span className="cph-sr-only">{expandLabel}</span>
          </Column>
          <Column id="inquiry" isRowHeader>
            {inquiryColumnLabel}
          </Column>
          <Column id="researcher">{researcherColumnLabel}</Column>
          <Column id="sources">{sourcesColumnLabel}</Column>
          <Column id="stage">{stageColumnLabel}</Column>
          <Column id="updated">{updatedColumnLabel}</Column>
        </TableHeader>
        <TableBody
          items={rows}
          dependencies={[expanded, expandedIds, onOpenInquiry, onExpandedIdsChange]}
        >
          {(row) => {
            const open = expanded.includes(row.id);
            return (
              <>
                <Row
                  id={row.id}
                  {...(open ? { className: "cph-inquiry-table__row--expanded" } : {})}
                >
                  <Cell>
                    <Button
                      aria-expanded={open}
                      aria-label={`${open ? collapseLabel : expandLabel} ${row.inquiry}`}
                      className="cph-inquiry-table__row-toggle"
                      onPress={() => toggle(row.id)}
                    >
                      <CphIcon name="chevron" size={16} />
                    </Button>
                  </Cell>
                  <Cell>
                    <div className="cph-inquiry-table__inquiry-title">
                      <strong>{row.inquiry}</strong>
                      <span>{row.id}</span>
                    </div>
                  </Cell>
                  <Cell>{row.owner}</Cell>
                  <Cell>
                    <span className="cph-inquiry-table__source-count">{row.sources}</span>
                  </Cell>
                  <Cell>
                    {row.stages !== undefined ? (
                      <CphMetroProgress stages={row.stages} label={row.stageLabel} />
                    ) : (
                      row.stageLabel
                    )}
                  </Cell>
                  <Cell className="cph-inquiry-table__updated">{row.updated}</Cell>
                </Row>
                {open ? (
                  <Row id={`${row.id}-detail`} className="cph-inquiry-table__detail-row">
                    <Cell />
                    <Cell colSpan={5}>
                      <div className="cph-inquiry-table__detail">
                        <div>
                          <span className="cph-eyebrow">{noteEyebrow}</span>
                          <p>{row.note}</p>
                        </div>
                        {row.concepts.length > 0 && (
                          <div className="cph-inquiry-table__detail-concepts">
                            <span className="cph-eyebrow">{conceptsEyebrow}</span>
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
                            className="cph-inquiry-table__detail-action"
                            onPress={() => onOpenInquiry(row)}
                          >
                            <span>{openInquiryLabel}</span>
                            <CphIcon name="arrow" size={15} />
                          </CphButton>
                        )}
                      </div>
                    </Cell>
                  </Row>
                ) : null}
              </>
            );
          }}
        </TableBody>
      </Table>
    </div>
  );
}
