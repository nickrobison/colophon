import { Loader } from "lucide-react";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "react-aria-components";
export interface CphButtonProps extends ButtonProps {
  children: ReactNode;
  variant?: "primary" | "secondary" | "row" | "text" | "icon" | "nav" | "destructive";
  className?: string;
  isLoading?: boolean;
  loadingText?: string;
}
export function CphButton({
  children,
  variant = "primary",
  className = "",
  isLoading = false,
  loadingText,
  ...rest
}: Readonly<CphButtonProps>) {
  const classNames = ["cph-btn", `cph-btn--${variant}`];
  if (isLoading) {
    classNames.push("cph-btn--loading");
  }
  if (className) {
    classNames.push(className);
  }
  const baseProps: Record<string, unknown> = {
    ...rest,
    className: classNames.join(" "),
  };
  if (rest.isDisabled || isLoading) {
    baseProps.isDisabled = true;
  } else if (rest.isDisabled === false) {
    baseProps.isDisabled = false;
  }
  return (
    <Button {...baseProps}>
      {isLoading ? (
        <span aria-busy="true">
          <Loader size={16} aria-hidden={true} className="cph-spin" />
          {loadingText ?? children}
        </span>
      ) : (
        children
      )}
    </Button>
  );
}
