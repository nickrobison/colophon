import type { ReactElement, ReactNode } from "react";
import {
  Collection,
  CollectionBuilder,
  DefaultCollectionRenderer,
  createLeafComponent,
} from "react-aria-components";

import { useCphDensityValue } from "../../theme/cphContext";
import { composeClassName } from "../../utils/composeClassName";

export interface CphTopicListItem {
  /** Stable id, used as the React key. */
  id: string;
  name: ReactNode;
  /** Secondary count/summary text, e.g. "842 sources". */
  count?: ReactNode;
  /** Topic value on the list's 0..max scale. Displayed as a percentage. */
  value: number;
}

export interface CphTopicListProps {
  items: readonly CphTopicListItem[];
  /**
   * Shared scale maximum for every bar in the list so bars stay comparable.
   * Defaults to 100.
   */
  max?: number;
  /** Accessible name for the topic list. */
  ariaLabel?: string;
  className?: string;
}

function clampPercent(value: number, max: number): number {
  if (max <= 0) {
    return 0;
  }
  return Math.max(0, Math.min(100, (value / max) * 100));
}

interface TopicRowProps {
  id: string;
  className: string;
  children?: ReactNode;
}

/**
 * Static item for the topic collection. A plain `<li>` keeps this display list
 * out of the tab order and leaves arrow keys to page scrolling, unlike an
 * interactive `GridList`.
 */
const TopicRow = createLeafComponent("item", (props: TopicRowProps) => (
  <li className={props.className}>{props.children}</li>
));

/** Ranked topic list with decorative meter bars and percentage values. */
export function CphTopicList({
  items,
  max = 100,
  ariaLabel,
  className = "",
}: Readonly<CphTopicListProps>): ReactElement {
  const density = useCphDensityValue();
  return (
    <CollectionBuilder
      content={
        <Collection items={items} dependencies={[items, max, density]}>
          {(item) => {
            const index = items.findIndex((candidate) => candidate.id === item.id);
            const width = clampPercent(item.value, max);
            const percent = Math.round(width);
            return (
              <TopicRow id={item.id} className="cph-topic-list__row">
                {density !== "dense" && (
                  <span aria-hidden="true" className="cph-topic-list__rank">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                )}
                <span className="cph-topic-list__body">
                  <span className="cph-topic-list__meta">
                    <strong>{item.name}</strong>
                    {item.count !== undefined && density !== "dense" && <small>{item.count}</small>}
                  </span>
                  <span aria-hidden="true" className="cph-topic-list__track">
                    <i className="cph-topic-list__fill" style={{ width: `${width}%` }} />
                  </span>
                </span>
                <span className="cph-topic-list__value">{percent}%</span>
              </TopicRow>
            );
          }}
        </Collection>
      }
    >
      {(collection) => (
        <ol
          className={composeClassName("cph-topic-list", className)}
          {...(ariaLabel !== undefined ? { "aria-label": ariaLabel } : {})}
        >
          <DefaultCollectionRenderer.CollectionRoot collection={collection} />
        </ol>
      )}
    </CollectionBuilder>
  );
}
