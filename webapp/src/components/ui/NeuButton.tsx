import type { ReactNode } from "react";
import { memo } from "react";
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
  "aria-pressed": ariaPressed,
  "aria-expanded": ariaExpanded,
  "aria-controls": ariaControls,
  "aria-describedby": ariaDescribedBy,
}: NeuButtonProps) {
  const { t } = useI18n();
  const isDisabled = disabled || loading;
  const toneClass =
    variant === "primary" ? "nm-btn-primary font-semibold" : variant === "danger" ? "nm-btn-danger" : variant === "ghost" ? "nm-btn-ghost" : "text-[var(--nm-text)]";
  const shapeClass = "rounded-nm-sm";
  const iconSize = ICON_SIZE[size];

  return (
    <button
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
      className={cn(
        "nm-btn group inline-flex items-center justify-center font-medium",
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
        <span className={cn("flex shrink-0 items-center justify-center", variant === "primary" ? "transition-transform motion-safe:group-hover:translate-x-0.5" : "")}>
          <IconRight size={iconSize} weight="bold" aria-hidden="true" />
        </span>
      )}
      {loading && <span className="sr-only">{t("Načítání…")}</span>}
    </button>
  );
}

export default memo(NeuButton);
