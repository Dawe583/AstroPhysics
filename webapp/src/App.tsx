import { ReportReader } from "@/components/ReportReader";
import "@/styles/reference.css";
import { Suspense, lazy } from "react";
import { initStore, useDashboard } from "@/store";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { Toaster } from "sonner";
import { InstallPromptProvider } from "@/lib/installPrompt";
import { useI18n } from "@/lib/i18n";

const Workspace = lazy(()=>import("@/pages/Workspace"));
const Connections = lazy(()=>import("@/pages/Connections"));
const MissionControl = lazy(()=>import("@/pages/MissionControl"));
const Signals = lazy(()=>import("@/pages/Signals"));
const Universe = lazy(()=>import("@/pages/Universe"));
const ArchivePage = lazy(() => import("@/pages/ArchivePage"));
const Studio = lazy(() => import("@/pages/Studio"));
const GalleryPage = lazy(() => import("@/pages/GalleryPage"));
const LunarPage = lazy(() => import("@/pages/LunarPage"));
const KeplerPage = lazy(() => import("@/pages/KeplerPage"));
const Experiments = lazy(() => import("@/pages/Experiments"));
const SkyPage = lazy(() => import("@/pages/SkyPage"));
const MaterialsPage = lazy(() => import("@/pages/MaterialsPage"));
const LayoutPage = lazy(() => import("@/pages/LayoutPage"));
const ObservatoryPage = lazy(() => import("@/pages/ObservatoryPage"));
const SystemsPage = lazy(() => import("@/pages/SystemsPage"));
const GwEventsPage = lazy(() => import("@/pages/GwEventsPage"));
const OverviewPage = lazy(() => import("@/pages/OverviewPage"));
const StudiesPage = lazy(() => import("@/pages/StudiesPage"));
const ProjectsPage = lazy(() => import("@/pages/ProjectsPage"));
const ResearchPage = lazy(() => import("@/pages/ResearchPage"));
const TasksPage = lazy(() => import("@/pages/TasksPage"));
const ResourcesPage = lazy(() => import("@/pages/ResourcesPage"));
const RoadmapPage = lazy(() => import("@/pages/RoadmapPage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage"));
const LabPage = lazy(() => import("@/pages/LabPage"));
const VizPage = lazy(() => import("@/pages/VizPage"));
const DarkMatterPage = lazy(() => import("@/pages/DarkMatterPage"));
const CompactObjectsPage = lazy(() => import("@/pages/CompactObjectsPage"));
const LadderPage = lazy(() => import("@/pages/LadderPage"));
const LearnPage = lazy(() => import("@/pages/LearnPage"));
const InstallPage = lazy(() => import("@/pages/InstallPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

initStore();

function PageFallback() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-3 p-6" role="status" aria-label={t("Načítání stránky")}>
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export default function App() {
  const dark = useDashboard((state) => state.dark);
  return (
    <ErrorBoundary>
      <InstallPromptProvider>
        <BrowserRouter>
          <ReportReader />
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route element={<LayoutPage />}>
                <Route path="workspace" element={<Workspace />} />
                <Route path="connections" element={<Connections />} />
                <Route path="mission-control" element={<MissionControl />} />
                <Route path="signals" element={<Signals />} />
                <Route path="universe" element={<Universe />} />
                <Route path="archive" element={<ArchivePage />} />
                <Route path="studio/:station?" element={<Studio />} />
                <Route path="gallery" element={<GalleryPage />} />
                <Route path="moon" element={<LunarPage />} />
                <Route path="kepler" element={<KeplerPage />} />
                <Route path="experiments" element={<Experiments />} />
                <Route path="sky" element={<SkyPage />} />
                <Route path="materials" element={<MaterialsPage />} />
                <Route index element={<ObservatoryPage />} />
                <Route path="systems" element={<SystemsPage />} />
                <Route path="gw" element={<GwEventsPage />} />
                <Route path="prehled" element={<OverviewPage />} />
                <Route path="studies" element={<StudiesPage />} />
                <Route path="projects" element={<ProjectsPage />} />
                <Route path="research" element={<ResearchPage />} />
                <Route path="tasks" element={<TasksPage />} />
                <Route path="resources" element={<ResourcesPage />} />
                <Route path="roadmap" element={<RoadmapPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="lab" element={<LabPage />} />
                <Route path="viz" element={<VizPage />} />
                <Route path="dark-matter" element={<DarkMatterPage />} />
                <Route path="compact-objects" element={<CompactObjectsPage />} />
                <Route path="ladder" element={<LadderPage />} />
                <Route path="learn" element={<LearnPage />} />
                <Route path="install" element={<InstallPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </InstallPromptProvider>
      <Toaster
        position="top-center"
        theme={dark ? "dark" : "light"}
        closeButton
        richColors
        toastOptions={{ className: "font-[var(--font-ui)]", duration: 5000 }}
      />
    </ErrorBoundary>
  );
}