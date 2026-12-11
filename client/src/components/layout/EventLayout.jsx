import { Link, NavLink, Outlet, useParams } from "react-router-dom";
import useAsync from "../../hooks/useAsync";
import { getEvent } from "../../api/event.api";
import Loader from "../ui/Loader";
import ErrorState from "../ui/ErrorState";
import StatusBadge from "../ui/StatusBadge";
import { formatShortDate } from "../../utils/format";

const TABS = [
  { to: ".", label: "Overview", end: true },
  { to: "edit", label: "Details" },
  { to: "landing", label: "Landing page" },
  { to: "form", label: "Form" },
  { to: "tickets", label: "Tickets" },
  { to: "participants", label: "Participants" },
  { to: "preview", label: "Preview" },
];

export default function EventLayout() {
  const { eventId } = useParams();
  const { data, error, reload } = useAsync(() => getEvent(eventId), [eventId]);
  const event = data?.event;

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!event || event._id !== eventId) return <Loader />;

  return (
    <div>
      <Link to="/dashboard" className="text-sm text-indigo-600 hover:underline">← All events</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{event.name}</h1>
        <StatusBadge status={event.status} />
      </div>
      <p className="text-sm text-gray-500">{formatShortDate(event.date)} · {event.category}</p>

      <nav className="mt-4 flex gap-1 overflow-x-auto border-b border-gray-200">
        {TABS.map((t) => (
          <NavLink
            key={t.label}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium ${
                isActive ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-800"
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6">
        <Outlet context={{ event, reload }} />
      </div>
    </div>
  );
}