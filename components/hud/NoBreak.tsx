import { Fragment, type ReactNode } from "react";

/** Keep hyphenated words ("CO-OP") from breaking at the hyphen. */
export function keepHyphenated(text: string): ReactNode {
  return text.split(/(\S+-\S+)/).map((part, i) =>
    /\S-\S/.test(part) ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** Keep each " · "-separated segment on one line ("CS @ McMaster" never splits). */
export function keepSegments(text: string): ReactNode {
  return text.split(" · ").map((part, i) => (
    <Fragment key={i}>
      {i > 0 ? " · " : null}
      <span className="whitespace-nowrap">{part}</span>
    </Fragment>
  ));
}
