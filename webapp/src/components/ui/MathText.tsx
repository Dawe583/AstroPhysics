import { memo } from "react";
import { MathFormula } from "./MathFormula";
import { parseMathText } from "./mathTextParser";

interface MathTextProps {
  text: string;
  className?: string;
  lang?: string;
  scrollInline?: boolean;
}

function MathTextInner({ text, className, lang, scrollInline }: MathTextProps) {
  const parts = parseMathText(text);
  const hasDisplay = parts.some((part) => part.math && part.display);
  const Wrapper = hasDisplay || scrollInline ? "div" : "span";
  return <Wrapper className={className} lang={lang}>
    {parts.map((part, i) => part.math
      ? <MathFormula key={i} tex={part.value} display={part.display} scrollInline={scrollInline} />
      : <span key={i}>{part.value}</span>)}
  </Wrapper>;
}

export const MathText = memo(MathTextInner);
