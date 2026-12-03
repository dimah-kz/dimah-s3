import { Fragment } from "react";
import {
  catalogEntries,
  paramNames,
  WHEN,
  type ErrorCodeTableProps,
} from "@/lib/error-code-catalog";

/** Renders `` `code` `` spans of a plain string as inline code. */
function InlineCode({ text }: { text: string }) {
  return text.split("`").map((part, index) =>
    // The parts of one string, which never move.
    index % 2 === 1 ? (
      // eslint-disable-next-line @eslint-react/no-array-index-key
      <code key={index}>{part}</code>
    ) : (
      // eslint-disable-next-line @eslint-react/no-array-index-key
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

/**
 * The error catalog as a table: each code from `S3_ERROR_CODES` with its
 * HTTP status, its `params`, and when it is raised.
 */
export function ErrorCodeTable({ raisedBy }: ErrorCodeTableProps) {
  const entries = catalogEntries(raisedBy);

  return (
    <table>
      <thead>
        <tr>
          <th>
            <code>code</code>
          </th>
          <th>HTTP</th>
          <th>
            <code>params</code>
          </th>
          <th>When</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const params = paramNames(entry.code);
          return (
            <tr key={entry.code}>
              <td>
                <code>{entry.code}</code>
              </td>
              <td>{entry.status}</td>
              <td>
                {params.length === 0
                  ? "—"
                  : params.map((param, index) => (
                      <Fragment key={param}>
                        {index > 0 && ", "}
                        <code>{param}</code>
                      </Fragment>
                    ))}
              </td>
              <td>
                <InlineCode text={WHEN[entry.code]} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
