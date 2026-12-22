import type { ReactNode } from "react";

export type CphContentMaxWidth = "default" | "wide" | "full";
export interface CphContentProps {
  children: ReactNode;
  maxWidth?: CphContentMaxWidth;
}
/** Content column inside the shell. Nothing may exceed the viewport width. */
export function CphContent({ children, maxWidth = "default" }: Readonly<CphContentProps>) {
  return <div className={`cph-content cph-content--${maxWidth}`}>{children}</div>;
}
