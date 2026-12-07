import { serializeJsonLd } from "@/lib/structured-data";

/** A JSON-LD block, from the builders in `@/lib/structured-data`. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // `serializeJsonLd` escapes `<`, so the data cannot close the script.
      // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
