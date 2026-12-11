import { Link } from "react-router-dom";
import StatusBadge from "../ui/StatusBadge";
import { formatShortDate, formatTime } from "../../utils/format";

export default function EventRow({ event }) {
  return (
    <Link
      to={`/dashboard/events/${event._id}`}
      className="card flex items-center justify-between gap-4 transition hover:border-indigo-300"
    >
      <div className="min-w-0">
        <p className="truncate font-semibold">{event.name}</p>
        <p className="text-sm text-gray-500">
          {formatShortDate(event.date)} · {formatTime(event.startTime)}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <span className="hidden text-sm text-gray-600 sm:block">{event.registrationCount} registered</span>
        <StatusBadge status={event.status} />
      </div>
    </Link>
  );
}