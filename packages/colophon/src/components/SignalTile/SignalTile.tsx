import { useCphDensityValue } from "../../theme/cphContext";
import { composeClassName } from "../../utils/composeClassName";
import { CphBadge } from "../Badge/Badge";

export interface CphSignal {
  label: string;
  value: string;
  delta: string;
  mark: string;
  urgent?: boolean;
  /**
   * Remove the tile border. Use when tiles sit inside a hairline grid whose
   * gaps draw the separators, so the tile's own border does not double them.
   * Defaults to false.
   */
  bare?: boolean;
}
export function CphSignalTile({
  label,
  value,
  delta,
  mark,
  urgent = false,
  bare = false,
}: Readonly<CphSignal>) {
  const density = useCphDensityValue();
  return (
    <article className={composeClassName("cph-signal", bare ? "cph-signal--bare" : undefined)}>
      <div className="cph-signal__top">
        {density === "comfortable" && (
          <span aria-hidden="true" className="cph-signal__mark">
            {mark}
          </span>
        )}
        <CphBadge tone={urgent ? "orange" : "sage"}>{delta}</CphBadge>
      </div>
      <strong>{value}</strong>
      <span>{label}</span>
    </article>
  );
}
