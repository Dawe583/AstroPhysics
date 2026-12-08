import { memo } from "react";
import { renderToString } from "katex";
import "katex/dist/katex.min.css";
import { cn } from "@/lib/cn";

interface MathFormulaProps {
  tex: string;
  display?: boolean;
  className?: string;
  label?: string;
}

function MathFormulaInner({ tex, display = false, className, label }: MathFormulaProps) {
  const Tag = display ? "div" : "span";
  const baseClassName = cn(
    "math-formula",
    display ? "math-formula--display" : "math-formula--inline",
    className,
  );

  const accessibility = display ? {
    role: "region",
    tabIndex: 0,
    "aria-label": label || "Posouvatelný matematický vzorec",
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const element = event.currentTarget;
      if (element.scrollWidth <= element.clientWidth) return;
      event.preventDefault();
      const distance = Math.max(48, Math.round(element.clientWidth * 0.6));
      element.scrollLeft += event.key === "ArrowRight" ? distance : -distance;
    },
  } : label ? { role: "img", "aria-label": label } : {};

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
        {...accessibility}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  } catch {
    return (
      <Tag className={baseClassName} data-local-scroll={display ? "true" : undefined} {...accessibility}>
        <span className="math-formula-fallback">{tex}</span>
      </Tag>
    );
  }

}

export const MathFormula = memo(MathFormulaInner);
