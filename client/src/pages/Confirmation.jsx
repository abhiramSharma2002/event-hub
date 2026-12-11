import { Link, useParams } from "react-router-dom";
import useAsync from "../hooks/useAsync";
import { getRegistration } from "../api/public.api";
import Loader from "../components/ui/Loader";
import ErrorState from "../components/ui/ErrorState";
import { formatDate, formatTime } from "../utils/format";

export default function Confirmation() {
  const { registrationId } = useParams();
  const { data, loading, error, reload } = useAsync(() => getRegistration(registrationId), [registrationId]);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading && !data) return <Loader full />;
  const r = data.registration;

  return (
    <div className="flex min-h-screen items-center justify-center bg-indigo-50 px-4 py-10">
      <div className="card w-full max-w-lg space-y-5 p-6 text-center sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl">✓</div>
        <div>
          <h1 className="text-2xl font-bold">You're registered!</h1>
          <p className="mt-1 text-sm text-gray-500">A confirmation email is on its way to {r.email}.</p>
        </div>

        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-xs uppercase text-gray-500">Registration ID</p>
          <p className="font-mono text-2xl font-bold tracking-wider">{r.registrationId}</p>
        </div>

        <dl className="space-y-2 text-left text-sm">
          <div className="flex justify-between gap-4"><dt className="text-gray-500">Name</dt><dd className="font-medium">{r.name}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-gray-500">Event</dt><dd className="font-medium">{r.event?.name}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-gray-500">Date</dt><dd>{formatDate(r.event?.date)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-gray-500">Time</dt><dd>{formatTime(r.event?.startTime)} – {formatTime(r.event?.endTime)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-gray-500">Where</dt><dd>{r.event?.mode === "online" ? "Online" : r.event?.venue}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-gray-500">Ticket</dt><dd>{r.ticketName}</dd></div>
        </dl>

        <div className="flex justify-center gap-2 print:hidden">
          <button className="btn btn-outline" onClick={() => window.print()}>Print</button>
          <Link to={`/event/${r.event?.slug}`} className="btn btn-primary">Back to event</Link>
        </div>
      </div>
    </div>
  );
}