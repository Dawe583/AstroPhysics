import { memo } from "react";
import { MathFormula } from "./MathFormula";
import { parseMathText } from "./mathTextParser";

interface MathTextProps {
  text: string;
  className?: string;
  lang?: string;
}

function MathTextInner({ text, className, lang }: MathTextProps) {
  const parts = parseMathText(text);
  const hasDisplay = parts.some((part) => part.math && part.display);
  const Wrapper = hasDisplay ? "div" : "span";
  return <Wrapper className={className} lang={lang}>
    {parts.map((part, i) => part.math
      ? <MathFormula key={i} tex={part.value} display={part.display} />
      : <span key={i}>{part.value}</span>)}
  </Wrapper>;
}

export const MathText = memo(MathTextInner);
