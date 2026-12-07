import { memo } from "react";
import { MathFormula } from "./MathFormula";

interface MathTextProps {
  text: string;
  className?: string;
  lang?: string;
}

function splitMath(s: string): { math: boolean; value: string }[] {
  const out: { math: boolean; value: string }[] = [];
  let i = 0;
  let buf = "";
  while (i < s.length) {
    if (s[i] === "$" && s[i + 1] !== "$" && s[i - 1] !== "\\") {
      const end = s.indexOf("$", i + 1);
      if (end === -1) {
        buf += s[i++];
        continue;
      }
      if (buf) {
        out.push({ math: false, value: buf });
        buf = "";
      }
      out.push({ math: true, value: s.slice(i + 1, end) });
      i = end + 1;
    } else {
      buf += s[i++];
    }
  }
  if (buf) out.push({ math: false, value: buf });
  return out;
}

function MathTextInner({ text, className, lang }: MathTextProps) {
  const parts = splitMath(text);
  return (
    <span className={className} lang={lang}>
      {parts.map((p, i) =>
        p.math ? <MathFormula key={i} tex={p.value} /> : <span key={i}>{p.value}</span>,
      )}
    </span>
  );
}

export const MathText = memo(MathTextInner);
