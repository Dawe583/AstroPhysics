import { Suspense, lazy } from "react";
import { initStore, useDashboard } from "@/store";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { Toaster } from "sonner";
import { InstallPromptProvider } from "@/lib/installPrompt";

const LayoutPage = lazy(() => import("@/pages/LayoutPage"));
const OverviewPage = lazy(() => import("@/pages/OverviewPage"));
const StudiesPage = lazy(() => import("@/pages/StudiesPage"));
const ProjectsPage = lazy(() => import("@/pages/ProjectsPage"));
const ResearchPage = lazy(() => import("@/pages/ResearchPage"));
const TasksPage = lazy(() => import("@/pages/TasksPage"));
const ResourcesPage = lazy(() => import("@/pages/ResourcesPage"));
const RoadmapPage = lazy(() => import("@/pages/RoadmapPage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage"));
const LabPage = lazy(() => import("@/pages/LabPage"));
const StudioPage = lazy(() => import("@/pages/StudioPage"));
const VizPage = lazy(() => import("@/pages/VizPage"));
const LadderPage = lazy(() => import("@/pages/LadderPage"));
const LearnPage = lazy(() => import("@/pages/LearnPage"));
const InstallPage = lazy(() => import("@/pages/InstallPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

initStore();

function PageFallback() {
  return (
    <div className="flex flex-col gap-3 p-6" role="status" aria-label="Načítání stránky">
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
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route element={<LayoutPage />}>
                <Route index element={<OverviewPage />} />
                <Route path="studies" element={<StudiesPage />} />
                <Route path="projects" element={<ProjectsPage />} />
                <Route path="research" element={<ResearchPage />} />
                <Route path="tasks" element={<TasksPage />} />
                <Route path="resources" element={<ResourcesPage />} />
                <Route path="roadmap" element={<RoadmapPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="lab" element={<LabPage />} />
                <Route path="studio" element={<StudioPage />} />
                <Route path="studio/:panelId" element={<StudioPage />} />
                <Route path="viz" element={<VizPage />} />
                <Route path="ladder" element={<LadderPage />} />
                <Route path="learn" element={<LearnPage />} />
                <Route path="install" element={<InstallPage />} />
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </InstallPromptProvider>
      <Toaster
        position="top-center"
        theme={dark ? "dark" : "light"}
        closeButton
        richColors
        toastOptions={{ className: "font-[var(--font-ui)]" }}
      />
    </ErrorBoundary>
  );
}