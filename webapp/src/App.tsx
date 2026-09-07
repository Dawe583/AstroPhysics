import { initStore } from "@/store";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import LayoutPage from "@/pages/LayoutPage";
import OverviewPage from "@/pages/OverviewPage";
import StudiesPage from "@/pages/StudiesPage";
import ProjectsPage from "@/pages/ProjectsPage";
import ResearchPage from "@/pages/ResearchPage";
import TasksPage from "@/pages/TasksPage";
import ResourcesPage from "@/pages/ResourcesPage";
import RoadmapPage from "@/pages/RoadmapPage";
import SettingsPage from "@/pages/SettingsPage";
import NotFoundPage from "@/pages/NotFoundPage";

initStore();

export default function App() {
  return (
    <BrowserRouter>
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
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
