import { AppWelcomeClient } from "./welcome-client";

export const metadata = { title: "Opening aWork", robots: { index: false, follow: false } };
export default function AppWelcomePage() {
  return <AppWelcomeClient />;
}
