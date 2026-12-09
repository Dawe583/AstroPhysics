import { memo, useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type KatexRenderer = typeof import("katex")["renderToString"];

let katexPromise: Promise<KatexRenderer> | null = null;
let katexRenderer: KatexRenderer | null = null;

function loadKatex(): Promise<KatexRenderer> {
  if (!katexPromise) {
    katexPromise = Promise.all([import("katex"), import("katex/dist/katex.min.css")])
      .then(([katex]) => {
        katexRenderer = katex.renderToString;
        return katexRenderer;
      })
      .catch((error: unknown) => {
        katexPromise = null;
        throw error;
      });
  }
  return katexPromise;
}

interface MathFormulaProps {
  tex: string;
  display?: boolean;
  className?: string;
  label?: string;
}

function MathFormulaInner({ tex, display = false, className, label }: MathFormulaProps) {
  const [renderer, setRenderer] = useState<KatexRenderer | null | false>(() => katexRenderer);

  useEffect(() => {
    if (renderer !== null) return;
    let cancelled = false;
    loadKatex()
      .then((loaded) => {
        if (!cancelled) setRenderer(() => loaded);
      })
      .catch(() => {
        if (!cancelled) setRenderer(false);
      });
    return () => {
      cancelled = true;
    };
  }, [renderer]);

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

  let html: string | null = null;
  if (renderer) {
    try {
      html = renderer(tex, {
        displayMode: display,
        output: "htmlAndMathml",
        throwOnError: true,
        strict: "warn",
        trust: false,
      });
    } catch {
      html = null;
    }
  }

  if (html !== null) {
    return (
      <Tag
        className={baseClassName}
        data-local-scroll={display ? "true" : undefined}
        {...accessibility}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <Tag className={baseClassName} data-local-scroll={display ? "true" : undefined} {...accessibility}>
      <span className={renderer === null ? "mono" : "math-formula-fallback"} style={renderer === null ? { overflowWrap: "anywhere" } : undefined}>{tex}</span>
    </Tag>
  );
}

export const MathFormula = memo(MathFormulaInner);
