import { AppShell } from "../../components/app-shell";
import { BusinessInsights } from "./business-insights";
export default function InsightsPage() {
  return <AppShell title="Business insights" note="Understand the work your business receives."><section className="app-content"><BusinessInsights /></section></AppShell>;
}
