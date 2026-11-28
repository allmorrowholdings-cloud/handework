import { AppShell } from "../components/app-shell";
import { AppointmentCalendar } from "./appointment-calendar";
export default function CalendarPage(){return <AppShell title="Appointments" note="Scheduled requests and confirmed work, in Ghana time."><section className="app-content"><AppointmentCalendar/></section></AppShell>}
