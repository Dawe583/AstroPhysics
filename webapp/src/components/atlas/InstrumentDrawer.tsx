import { useId, useState, type ReactNode } from "react";

export function InstrumentDrawer({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  return (
    <div className="atlas-drawer">
      <button
        type="button"
        className="atlas-drawer-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{title}</span>
        <span aria-hidden="true">{open ? "–" : "+"}</span>
      </button>
      <div id={panelId} hidden={!open} className="atlas-drawer-panel">
        {children}
      </div>
    </div>
  );
}
