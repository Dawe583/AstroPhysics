import { renderToString } from "katex";
import { cn } from "@/lib/cn";

interface MathFormulaProps {
  tex: string;
  display?: boolean;
  className?: string;
  label?: string;
}

export function MathFormula({ tex, display = false, className, label }: MathFormulaProps) {
  const Tag = display ? "div" : "span";
  const baseClassName = cn(
    "math-formula",
    display ? "math-formula--display" : "math-formula--inline",
    className,
  );

  try {
    const html = renderToString(tex, {
      displayMode: display,
      output: "htmlAndMathml",
      throwOnError: true,
      strict: "warn",
      trust: false,
    });

    return (
      <Tag
        className={baseClassName}
        data-local-scroll={display ? "true" : undefined}
        aria-label={label}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  } catch {
    return (
      <Tag className={baseClassName} data-local-scroll={display ? "true" : undefined} aria-label={label}>
        <span className="math-formula-fallback">{tex}</span>
      </Tag>
    );
  }
}
