import { Link } from "react-router-dom";
import useAsync from "../hooks/useAsync";
import { getDashboard } from "../api/event.api";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/ui/Loader";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";
import StatCard from "../components/events/StatCard";
import EventRow from "../components/events/EventRow";
import { formatDateTime } from "../utils/format";

const EventList = ({ title, events, empty }) => (
  <section>
    <h2 className="mb-3 text-lg font-semibold">{title}</h2>
    {events.length === 0 ? empty : <div className="space-y-3">{events.map((e) => <EventRow key={e._id} event={e} />)}</div>}
  </section>
);

export default function Dashboard() {
  const { org } = useAuth();
  const { data, loading, error, reload } = useAsync(getDashboard, []);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading && !data) return <Loader />;
  const d = data;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {org.name}</h1>
          <p className="text-gray-500">Here's what's happening with your events.</p>
        </div>
        <Link to="/dashboard/events/new" className="btn btn-primary">+ Create event</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total events" value={d.totalEvents} />
        <StatCard label="Active events" value={d.activeEvents} hint="Published and upcoming" />
        <StatCard label="Total registrations" value={d.totalRegistrations} />
      </div>

      <EventList
        title="Upcoming events" events={d.upcomingEvents}
        empty={<EmptyState icon="🎟️" title="No upcoming events" text="Create your first event and share its link." action={<Link to="/dashboard/events/new" className="btn btn-primary">Create event</Link>} />}
      />
      <EventList title="Past events" events={d.pastEvents} empty={<EmptyState icon="🕰️" title="No past events yet" />} />

      <section>
        <h2 className="mb-3 text-lg font-semibold">Recent registrations</h2>
        {d.recentRegistrations.length === 0 ? (
          <EmptyState icon="👥" title="No registrations yet" text="They will show up here once people sign up." />
        ) : (
          <div className="card overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  {["Name", "Event", "Ticket", "Registered", "ID"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {d.recentRegistrations.map((r) => (
                  <tr key={r._id}>
                    <td className="px-4 py-3 font-medium">{r.name}</td>
                    <td className="px-4 py-3">
                      <Link className="text-indigo-600 hover:underline" to={`/dashboard/events/${r.eventId?._id}/participants`}>{r.eventId?.name}</Link>
                    </td>
                    <td className="px-4 py-3">{r.ticketCategoryId?.name}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDateTime(r.createdAt)}</td>
                    <td className="px-4 py-3 font-mono text-xs">{r.registrationId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}