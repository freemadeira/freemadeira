import type { ComponentProps } from "react";

import { splitMatches } from "@/components/field";
import { Text } from "@/components/text";
import { ink } from "@/theme/tokens";

type HighlightProps = ComponentProps<typeof Text> & {
  children: string;
  /** The words searched for. */
  terms: readonly string[];
};

/** Text with the searched words picked out in the sun. */
export function Highlight({ children, terms, ...props }: HighlightProps) {
  return (
    <Text {...props}>
      {splitMatches(children, terms).map((part, index) =>
        part.match ? (
          <Text
            // oxlint-disable-next-line react/no-array-index-key -- parts have no identity but their order
            key={index}
            style={{ backgroundColor: ink.sunSoft, color: ink.sun }}
            variant={props.variant}
            weight="semibold"
          >
            {part.text}
          </Text>
        ) : (
          part.text
        )
      )}
    </Text>
  );
}
