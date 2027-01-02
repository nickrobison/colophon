import type { ReactElement } from "react";
import { DateInput, DateSegment, type DateInputProps } from "react-aria-components";

export function DateSegmentInput(props: Readonly<{ inputId?: string }>): ReactElement {
  const { inputId } = props;
  return (
    <DateInput
      {...(inputId !== undefined ? { id: inputId } : {})}
      className="cph-field__date-input"
    >
      {(segment) => <DateSegment segment={segment} className="cph-field__date-segment" />}
    </DateInput>
  );
}

export type SharedDateInputProps = DateInputProps;
