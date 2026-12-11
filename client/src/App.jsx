import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";
import DashboardLayout from "./components/layout/DashboardLayout";
import EventLayout from "./components/layout/EventLayout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import CreateEvent from "./pages/CreateEvent";
import EventOverview from "./pages/EventOverview";
import EditEvent from "./pages/EditEvent";
import LandingBuilder from "./pages/LandingBuilder";
import FormBuilder from "./pages/FormBuilder";
import Tickets from "./pages/Tickets";
import Participants from "./pages/Participants";
import Preview from "./pages/Preview";
import PublicEvent from "./pages/PublicEvent";
import Confirmation from "./pages/Confirmation";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      {/* public, bina login */}
      <Route path="/event/:slug" element={<PublicEvent />} />
      <Route path="/registration/:registrationId" element={<Confirmation />} />

      <Route path="/dashboard" element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="events/new" element={<CreateEvent />} />
          <Route path="events/:eventId" element={<EventLayout />}>
            <Route index element={<EventOverview />} />
            <Route path="edit" element={<EditEvent />} />
            <Route path="landing" element={<LandingBuilder />} />
            <Route path="form" element={<FormBuilder />} />
            <Route path="tickets" element={<Tickets />} />
            <Route path="participants" element={<Participants />} />
            <Route path="preview" element={<Preview />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}