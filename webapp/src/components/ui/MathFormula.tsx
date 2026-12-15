import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowsLeftRight } from "@/lib/icons";
import { cn } from "@/lib/cn";
import { getKatexRenderer, loadKatex, type KatexRenderer } from "@/lib/viz/katexLoader";
import { useI18n } from "@/lib/i18n/store";

interface MathFormulaProps {
  tex: string;
  display?: boolean;
  className?: string;
  label?: string;
  scrollInline?: boolean;
}

function scrollFormula(event: React.KeyboardEvent<HTMLElement>) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  const element = event.currentTarget;
  if (element.scrollWidth <= element.clientWidth) return;
  event.preventDefault();
  const distance = Math.max(48, Math.round(element.clientWidth * 0.6));
  element.scrollLeft += event.key === "ArrowRight" ? distance : -distance;
}

// Opt in only within a block of prose. A formula may wrap between KaTeX bases;
// it needs its own scrollport only if one indivisible base cannot fit a line.
function BoundedInline({ html, className, name }: { html: string; className: string; name: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const markup = useMemo(() => ({ __html: html }), [html]);
  const [tabIndex, setTabIndex] = useState<0 | -1>();
  const scrollable = tabIndex === 0;
  useLayoutEffect(() => {
    const node = box.current;
    const line = node?.parentElement?.parentElement;
    if (!node || !line) return;
    const bases = Array.from(node.querySelectorAll<HTMLElement>(".katex-base"));
    const measure = () => {
      const wide = bases.some(base => base.offsetWidth > line.clientWidth);
      // Keep focus on refit without leaving a redundant Tab stop.
      setTabIndex(wide ? 0 : document.activeElement === node ? -1 : undefined);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(line);
    for (const base of bases) observer.observe(base);
    measure();
    return () => observer.disconnect();
  }, [html]);

  return (
    <span className={scrollable ? "math-inline-scroll" : undefined}>
      <span
        ref={box}
        className={className}
        tabIndex={tabIndex}
        onBlur={tabIndex === -1 ? () => setTabIndex(undefined) : undefined}
        data-local-scroll={scrollable || undefined}
        role={scrollable ? "group" : undefined}
        aria-label={scrollable ? name : undefined}
        onKeyDown={scrollable ? scrollFormula : undefined}
        dangerouslySetInnerHTML={markup}
      />
      {scrollable && <ArrowsLeftRight aria-hidden="true" size={17} />}
    </span>
  );
}

function MathFormulaInner({ tex, display = false, className, label, scrollInline }: MathFormulaProps) {
  const { t } = useI18n();
  const [renderer, setRenderer] = useState<KatexRenderer | null | false>(() => getKatexRenderer());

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
    "aria-label": label || t("Posouvatelný matematický vzorec"),
    onKeyDown: scrollFormula,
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
    if (scrollInline && !display) {
      return <BoundedInline html={html} className={baseClassName} name={label || t("Posouvatelný matematický vzorec")} />;
    }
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
