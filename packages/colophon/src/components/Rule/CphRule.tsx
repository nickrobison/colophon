import type { HTMLAttributes } from "react";
export interface CphRuleProps extends HTMLAttributes<HTMLHRElement> {
  /**
   * Draws the rule with the darker `--cph-line-dark` token for emphasis.
   */
  strong?: boolean;
  /**
   * Indents the rule by the panel-body gutter so it aligns with wrapped content.
   */
  inset?: boolean;
}
export function CphRule({
  strong = false,
  inset = false,
  className = "",
  ...rest
}: Readonly<CphRuleProps>) {
  const classes = ["cph-rule"];
  if (strong) classes.push("cph-rule--strong");
  if (inset) classes.push("cph-rule--inset");
  if (className) classes.push(className);
  return <hr className={classes.join(" ")} {...rest} />;
}
