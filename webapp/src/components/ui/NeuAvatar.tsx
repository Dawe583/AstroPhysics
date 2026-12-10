import { cn } from "@/lib/cn";

export interface NeuAvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  online?: boolean;
  className?: string;
}

const sizeMap: Record<NonNullable<NeuAvatarProps["size"]>, string> = {
  sm: "h-8 w-8 text-[11px]",
  md: "h-9 w-9 text-xs",
  lg: "h-12 w-12 text-sm",
};

function initialsOfInner(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function NeuAvatar({ name, src, size = "md", online = false, className }: NeuAvatarProps) {
  return (
    <span
      role="img" aria-label={`Avatar: ${name}`}
      title={name}
      className={cn("nm-avatar relative rounded-nm-full", sizeMap[size], online && "nm-avatar-online", className)}
    >
      {src ? <img src={src} alt="" className="h-full w-full rounded-nm-full object-cover" loading="lazy" /> : <span aria-hidden="true">{initialsOf(name)}</span>}
    </span>
  );

}

export const initialsOf = initialsOfInner;
