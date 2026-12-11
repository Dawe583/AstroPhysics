import type { ReactNode, PointerEvent } from "react";
import { memo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { springTap, useCanHover } from "@/lib/motion";
import type { IconType } from "@/lib/icons";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/store";

export interface NeuButtonProps {
  variant?: "default" | "primary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: IconType;
  iconRight?: IconType;
  loading?: boolean;
  disabled?: boolean;
  children?: ReactNode;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
  "aria-label"?: string;
  type?: "button" | "submit" | "reset";
  magnetic?: boolean;
  title?: string;
  "aria-pressed"?: boolean;
  "aria-expanded"?: boolean;
  "aria-controls"?: string;
  "aria-describedby"?: string;
}

/* Ikonky jen 17 / 20 / 24. Tlacitka: sm+md 17, lg 20. */
const ICON_SIZE = { sm: 17, md: 17, lg: 20 } as const;

const sizeMap: Record<NonNullable<NeuButtonProps["size"]>, string> = {
  sm: "px-4 py-2.5 text-sm gap-2 min-h-[2.75rem]",
  md: "px-5 py-3 text-sm gap-2.5 min-h-[3rem]",
  lg: "px-7 py-4 text-base gap-3 min-h-[3.5rem]",
};

const pressTarget = { y: 3, transition: { duration: 0 } };

export function NeuButton({
  variant = "default",
  size = "md",
  icon: IconCmp,
  iconRight: IconRight,
  loading = false,
  disabled = false,
  children,
  onClick,
  className,
  ariaLabel,
  "aria-label": ariaLabelAttribute,
  type = "button",
  title,
  magnetic,
  "aria-pressed": ariaPressed,
  "aria-expanded": ariaExpanded,
  "aria-controls": ariaControls,
  "aria-describedby": ariaDescribedBy,
}: NeuButtonProps) {
  const { t } = useI18n();
  const isDisabled = disabled || loading;
  const canHover = useCanHover();
  const reduceMotion = useReducedMotion();
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });
  const hasMagnet = (magnetic ?? variant === "primary") && canHover && !isDisabled;
  const tapTarget = isDisabled || reduceMotion ? undefined : pressTarget;
  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!hasMagnet) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setMagnet({
      x: (event.clientX - rect.left - rect.width / 2) * 0.08,
      y: (event.clientY - rect.top - rect.height / 2) * 0.08,
    });
  };
  const toneClass =
    variant === "primary" ? "nm-btn-primary font-semibold" : variant === "danger" ? "nm-btn-danger" : variant === "ghost" ? "nm-btn-ghost" : "text-[var(--nm-text)]";
  const shapeClass = variant === "default" || variant === "primary" ? "rounded-nm-full" : "rounded-[12px]";
  const iconSize = ICON_SIZE[size];

  return (
    <motion.button
      type={type}
      title={title}
      onClick={isDisabled ? undefined : onClick}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      aria-busy={loading || undefined}
      aria-label={ariaLabel ?? ariaLabelAttribute}
      aria-pressed={ariaPressed}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      aria-describedby={ariaDescribedBy}
      animate={hasMagnet ? magnet : undefined}
      transition={springTap}
      whileTap={tapTarget}
      transformTemplate={(_transform, generatedTransform) => generatedTransform}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setMagnet({ x: 0, y: 0 })}
      className={cn(
        "nm-btn group inline-flex items-center justify-center font-medium",
        hasMagnet && "nm-magnetic",
        sizeMap[size], shapeClass, toneClass,
        className
      )}
    >
      {loading ? (
        <span className="inline-block size-4 animate-spin rounded-nm-full border-2 border-current border-t-transparent" aria-hidden="true" />
      ) : (
        IconCmp && <IconCmp size={iconSize} weight="bold" className="shrink-0" aria-hidden="true" />
      )}
      {children && <span>{children}</span>}
      {!loading && IconRight && (
        <span className={cn("flex shrink-0 items-center justify-center", variant === "primary" ? "ml-1.5 h-6 w-6 rounded-nm-full bg-[rgba(255,255,255,0.25)] transition-transform group-hover:translate-x-0.5" : "")}>
          <IconRight size={iconSize} weight="bold" aria-hidden="true" />
        </span>
      )}
      {loading && <span className="sr-only">{t("Načítání…")}</span>}
    </motion.button>
  );
}

export default memo(NeuButton);