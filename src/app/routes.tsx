import { createBrowserRouter } from "react-router";
import { RootLayout } from "./components/RootLayout";
import { HomePage } from "./pages/Home";
import { WorkoutsOverview } from "./pages/WorkoutsOverview";
import { WorkoutDay } from "./pages/WorkoutDay";
import { NutritionPlan } from "./pages/NutritionPlan";
import { Progress } from "./pages/Progress";
import { SettingsPage } from "./pages/Settings";
import { SetupPage } from "./pages/SetupPage";
import { NotFound } from "./pages/NotFound";
import { PrivacyPolicy } from "./pages/PrivacyPolicy";
import { TermsOfService } from "./pages/TermsOfService";
import { ThemeProvider } from "./context/ThemeContext";
import { TrainingProvider } from "./context/TrainingContext";

function ProvidersWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <TrainingProvider>
        {children}
      </TrainingProvider>
    </ThemeProvider>
  );
}

export const router = createBrowserRouter([
  {
    element: (
      <ProvidersWrapper>
        <RootLayout />
      </ProvidersWrapper>
    ),
    children: [
      {
        path: "/",
        Component: HomePage,
      },
      {
        path: "/setup",
        Component: SetupPage,
      },
      {
        path: "/workouts",
        Component: WorkoutsOverview,
      },
      {
        path: "/workout/:day",
        Component: WorkoutDay,
      },
      {
        path: "/nutrition",
        Component: NutritionPlan,
      },
      {
        path: "/progress",
        Component: Progress,
      },
      {
        path: "/settings",
        Component: SettingsPage,
      },
      {
        path: "/privacy",
        Component: PrivacyPolicy,
      },
      {
        path: "/terms",
        Component: TermsOfService,
      },
      {
        path: "*",
        Component: NotFound,
      },
    ],
  },
]);