import { useEffect, useRef, useState, type Touch } from "react";
import {
  findDestinations,
  fold as normalize,
  searchGroups,
} from "./destinations";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Drawer } from "vaul";
import { Orb } from "./Orb";
import { AtlasIcon } from "./AtlasIcon";
import {
  ALL_SECTIONS,
  GROUPS,
  pickSmartDock,
  SHORT_LABELS,
} from "./navigation";
import { ArrowUpRight, Pencil, Check, RotateCcw } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface MenuSheetProps {
  pins?: string[] | null;
  onSave?: (paths: string[] | null) => void;
  open: boolean;
  onClose: () => void;
}

/** Native-feeling mobile drawer. Vaul owns drag, focus trapping and dismissal. */
export default function MenuSheet({
  open,
  onClose,
  pins,
  onSave,
}: MenuSheetProps) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const openedFrom = useRef(pathname);

  useEffect(() => {
    if (!open) return;
    // Hiding the drawer with CSS alone leaves the rest of the page inert.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const dismissOnDesktop = () => {
      if (desktop.matches) onClose();
    };
    dismissOnDesktop();
    desktop.addEventListener("change", dismissOnDesktop);
    return () => desktop.removeEventListener("change", dismissOnDesktop);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;

    document.documentElement.dataset.menuSheetOpen = "true";
    return () => {
      delete document.documentElement.dataset.menuSheetOpen;
    };
  }, [open, pathname]);

  return (
    <Drawer.Root
      autoFocus
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      dismissible
    >
      <Drawer.Portal>
        <Drawer.Overlay
          data-testid="menu-scrim"
          className="fixed inset-0 bg-[var(--nm-scrim)] backdrop-blur-[2px] lg:hidden"
          style={{ zIndex: "var(--z-sheet)" }}
        />
        <Drawer.Content
          id="mobile-menu-sheet"
          data-testid="menu-sheet"
          aria-label={t("Menu")}
          aria-describedby={undefined}
          onKeyDown={(e) => {
            // Search would open beneath the modal and could never receive focus.
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onOpenAutoFocus={() => {
            openedFrom.current = pathname;
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            const main = document.getElementById("main-content");
            const opener = document.getElementById("mobile-menu-opener");
            if (openedFrom.current !== pathname) main?.focus();
            else if (opener?.getClientRects().length) opener.focus();
            else
              (
                document.querySelector<HTMLElement>(
                  ".atlas-rail [aria-current=page]",
                ) ?? main
              )?.focus();
          }}
          className="nm-glass nm-liquid-panel fixed inset-x-0 bottom-0 mx-auto flex max-h-[calc(100dvh-var(--sat)-44px)] w-full min-w-0 flex-col overflow-clip rounded-t-[var(--r-lg)] border-x border-t border-[color-mix(in_srgb,var(--nm-glass-border)_28%,transparent)] pl-[calc(1rem+var(--sal))] pr-[calc(1rem+var(--sar))] pb-[calc(var(--sp-6)+var(--sab))] pt-2 outline-none lg:hidden"
          style={{ zIndex: "var(--z-sheet)" }}
        >
          <div
            className="flex items-center justify-center py-3"
            aria-hidden="true"
          >
            <span className="h-1.5 w-12 rounded-full bg-[var(--nm-muted)] opacity-35" />
          </div>
          <Destinations onClose={onClose} pins={pins} onSave={onSave} />
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
const images: Record<string, string> = {
  "/": "planets/earth.webp",
  "/moon": "moon/disc.webp",
  "/sky": "planets/sky.webp",
  "/gallery": "models/collision.webp",
  "/kepler": "planets/orbit.webp",
  "/studio": "planets/hole.webp",
  "/systems": "models/systems.webp",
};
function Destinations({ pins, onSave, onClose }: Omit<MenuSheetProps, "open">) {
  const { t, language } = useI18n(),
    en = language === "en";
  const [query, search] = useState("");
  const [category, select] = useState("");
  const [draft, edit] = useState<string[] | null>(null);
  const [slot, pick] = useState(0);
  const [error, warn] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const swipe = useRef<Touch | null>(null);
  const filters = useRef<HTMLDivElement>(null);
  useEffect(() => {
    filters.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView?.({
      inline: "nearest", block: "nearest",
    });
  }, [category, query, draft]);
  const field = useRef<HTMLInputElement>(null);
  const needle = normalize(query);
  const hits = findDestinations(needle);
  const groups = GROUPS.filter((group) => !category || group.en === category)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        normalize(item.label + " " + t(item.label) + " " + item.to).includes(
          needle,
        ),
      ),
    }))
    .filter((group) => group.items.length);
  function filter(text = "", group = "") {
    select(group);
    search(text);
    if (nav.current) nav.current.scrollTop = 0;
  }
  function assign(path: string) {
    if (!draft) return;
    const next = [...draft];
    const from = next.indexOf(path);
    if (from >= 0) next[from] = next[slot];
    next[slot] = path;
    edit(next);
    pick((slot + 1) % 4);
  }
  function save(paths: string[] | null) {
    try {
      onSave?.(paths);
      edit(null);
      filter();
      warn(false);
    } catch {
      warn(true);
    }
  }
  return (
    <>
      <header className="sheet-head">
        <Drawer.Title>{!draft && <Orb menu />}{t("Menu")}</Drawer.Title>
        <Drawer.Close asChild>
          <button
            type="button"
            className="sheet-close"
            aria-label={t("Zavřít menu")}
          >
            <AtlasIcon.close size={21} />
          </button>
        </Drawer.Close>
        <button
          type="button"
          className="edit-dock"
          onClick={() => {
            if (draft) save(draft);
            else {
              filter();
              pick(0);
              edit(pins ?? pickSmartDock(false));
            }
          }}
        >
          {draft ? <Check size={16} /> : <Pencil size={15} />}
          {draft ? (en ? "Save" : "Uložit") : en ? "Edit bar" : "Upravit lištu"}
        </button>
      </header>
      {draft ? (
        <div className="dock-editor">
          <div className="dock-slots">
            <Orb menu />
            {draft.map((path, i) => {
              const item = ALL_SECTIONS.find((section) => section.to === path)!;
              return (
                <button
                  key={i}
                  aria-pressed={i === slot}
                  onClick={() => pick(i)}
                >
                  <item.icon size={20} />
                  {SHORT_LABELS[path]?.[language] ?? t(item.label)}
                </button>
              );
            })}
          </div>
          <div>
            <p>
              {en
                ? "Select a slot, then a section."
                : "Vyber místo a pak sekci."}
            </p>
            <button type="button" onClick={() => save(null)}>
              <RotateCcw size={14} />
              {en ? "Auto" : "Automaticky"}
            </button>
          </div>
          <p className="dock-hint">
            {en
              ? "Slide along the bar and release to open a section."
              : "Přejeď po liště a pusť prst nad vybranou sekcí."}
          </p>
          {error && (
            <p role="alert">
              {en
                ? "Browser storage unavailable."
                : "Prohlížeč nepovolil uložení."}
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="section-search" data-vaul-no-drag="">
            <AtlasIcon.search size={19} />
            <input
              ref={field}
              type="search"
              enterKeyHint="go"
              value={query}
              aria-label={
                en ? "Find a section or model" : "Najít sekci nebo model"
              }
              placeholder={
                en ? "Find a section or model" : "Najít sekci nebo model"
              }
              onChange={(ev) => filter(ev.target.value)}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" && needle && !ev.nativeEvent.isComposing)
                  nav.current?.querySelector("a")?.click();
              }}
            />
            {query && (
              <button
                aria-label={en ? "Clear" : "Vymazat"}
                onClick={() => {
                  filter();
                  field.current?.focus();
                }}
              >
                <AtlasIcon.close size={17} />
              </button>
            )}
          </div>
          {!needle && (
            <div ref={filters} className="sheet-filters" data-vaul-no-drag="">
              {[{ en: "", cs: "" }, ...GROUPS].map((group) => (
                <button
                  key={group.en}
                  aria-pressed={category === group.en}
                  onClick={() => filter("", group.en)}
                >
                  {group[language] || (en ? "All" : "Vše")}
                </button>
              ))}
            </div>
          )}
        </>
      )}
      <nav
        aria-label={t("Všechny sekce")}
        ref={nav}
        onTouchStart={(event) => {
          swipe.current = !draft && !needle && event.touches.length === 1
            ? event.touches[0] : null;
        }}
        onTouchCancel={() => { swipe.current = null; }}
        onTouchEnd={(event) => {
          const start = swipe.current;
          swipe.current = null;
          const end = event.changedTouches[0];
          if (!start || !end || start.identifier !== end.identifier) return;
          const dx = end.clientX - start.clientX;
          const dy = end.clientY - start.clientY;
          if (Math.abs(dx) < 64 || Math.abs(dx) < 2 * Math.abs(dy)) return;
          const tabs = ["", ...GROUPS.map(group => group.en)];
          const next = tabs[tabs.indexOf(category) - Math.sign(dx)];
          if (next !== undefined) filter("", next);
        }}
        className="min-h-0 overflow-y-auto"
        onFocus={(ev) => {
          if (ev.target.matches(":focus-visible"))
            ev.target.scrollIntoView({
              block: "nearest",
              inline: "nearest",
              behavior: "instant",
            });
        }}
      >
        {!groups.length && !hits.length && (
          <p role="status">{en ? "No matches" : "Žádné výsledky"}</p>
        )}
        {groups.map((group) => (
          <section key={group.en} data-category={group.en}>
            <h3>{group[language]}</h3>
            <ul className="atlas-sheet-links">
              {group.items.map(({ to, label, icon: Icon }) => {
                const image = !draft && images[to];
                const contents = (
                  <>
                    {image && <img alt="" src={"/" + image} />}
                    <Icon size={20} />
                    <span>{t(label)}</span>
                  </>
                );
                return (
                  <li key={to}>
                    {draft ? (
                      <button
                        className="atlas-sheet-link"
                        aria-pressed={draft.includes(to)}
                        onClick={() => assign(to)}
                      >
                        {contents}
                      </button>
                    ) : (
                      <NavLink
                        to={to}
                        end={to !== "/studio"}
                        className="atlas-sheet-link"
                        onClick={onClose}
                      >
                        {contents}
                      </NavLink>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {searchGroups.map((group) => {
          const results = hits.filter((hit) => hit.group === group);
          if (!results.length) return null;
          return (
            <section key={group}>
              <h3>{t(group)}</h3>
              <ul className="menu-results">
                {results.map((hit) => (
                  <li key={hit.to}>
                    <Link to={hit.to} onClick={onClose}>
                      {hit.image ? (
                        <img
                          src={hit.image}
                          loading="lazy"
                          alt=""
                          width="50"
                          height="44"
                        />
                      ) : (
                        <AtlasIcon.orbit size={26} />
                      )}
                      <span>{hit[language]}</span>
                      <span aria-hidden="true"><ArrowUpRight size={17} /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </nav>
    </>
  );
}
