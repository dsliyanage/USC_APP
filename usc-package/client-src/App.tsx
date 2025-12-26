import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Agents from "./pages/Agents";
import Reports from "./pages/Reports";
import DashboardsPage from "./pages/DashboardsPage";
import Administration from "./pages/Administration";
import Login from "./pages/Login";
import SingleProjectDashboard from "./pages/SingleProjectDashboard";
import SingleProjectAgents from "./pages/SingleProjectAgents";
import SingleProjectReports from "./pages/SingleProjectReports";
import SingleProjectDashboards from "./pages/SingleProjectDashboards";
import SingleProjectSettings from "./pages/SingleProjectSettings";
import SingleProjectStatCollector from "./pages/SingleProjectStatCollector";
import SingleProjectDumpComparison from "./pages/SingleProjectDumpComparison";
import SingleProjectAlerts from "./pages/SingleProjectAlerts";
import SingleProjectAgentInstaller from "./pages/SingleProjectAgentInstaller";
import SingleProjectScheduledReports from "./pages/SingleProjectScheduledReports";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/login"} component={Login} />
      <Route path={"/single-project-dashboard"} component={SingleProjectDashboard} />
      <Route path={"/single-project-agents"} component={SingleProjectAgents} />
      <Route path={"/single-project-reports"} component={SingleProjectReports} />
      <Route path={"/single-project-dashboards"} component={SingleProjectDashboards} />
      <Route path={"/single-project-settings"} component={SingleProjectSettings} />
      <Route path={"/single-project-stat-collector"} component={SingleProjectStatCollector} />
      <Route path={"/single-project-dump-comparison"} component={SingleProjectDumpComparison} />
      <Route path={"/single-project-alerts"} component={SingleProjectAlerts} />
      <Route path={"/single-project-agent-installer"} component={SingleProjectAgentInstaller} />
      <Route path={"/single-project-scheduled-reports"} component={SingleProjectScheduledReports} />
      <Route path={"/"} component={Home} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/projects"} component={Projects} />
      <Route path={"/agents"} component={Agents} />
      <Route path={"/reports"} component={Reports} />
      <Route path={"/dashboards"} component={DashboardsPage} />
      <Route path={"/admin"} component={Administration} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
