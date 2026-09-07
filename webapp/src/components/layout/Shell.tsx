import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const titleMap: Record<string, string> = {
  "/": "Overview",
  "/studies": "Studies",
  "/projects": "Projekty",
  "/research": "Výzkum",
  "/tasks": "Úkoly",
  "/resources": "Zdroje",
  "/roadmap": "Roadmapa",
  "/settings": "Nastavení",
};

export default function Shell() {
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();
  const pageTitle = titleMap[pathname] ?? "AstroPhysics";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("open-command-palette"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen flex">
      <div className="nm-stars" />
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />
      <main className="flex-1 min-w-0">
        <Topbar title={pageTitle} />
        <div className="p-6 max-w-[1400px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
