import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { useState } from "react";
import toast from "react-hot-toast";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import StatCard from "../components/events/StatCard";
import useAsync from "../hooks/useAsync";
import { changeStatus, deleteEvent, getStats, updateRegSettings } from "../api/event.api";
import { getErrorMessage } from "../api/axios";
import { publicUrl } from "../utils/event";

const STEPS = [
  { to: "landing", title: "1. Build landing page", text: "Sections, colors, fonts, banner." },
  { to: "form", title: "2. Set up registration form", text: "Choose what to collect." },
  { to: "tickets", title: "3. Ticket categories", text: "Seats, limits, registration dates." },
  { to: "preview", title: "4. Preview & publish", text: "Check it, then publish." },
];

export default function EventOverview() {
  const { event, reload } = useOutletContext();
  const navigate = useNavigate();
  const stats = useAsync(() => getStats(event._id), [event._id]);
  const [busy, setBusy] = useState("");

  const run = async (name, fn, success) => {
    setBusy(name);
    try {
      await fn();
      toast.success(success);
      await reload();
      stats.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this event and all its registrations? This cannot be undone.")) return;
    setBusy("delete");
    try {
      await deleteEvent(event._id);
      toast.success("Event deleted");
      navigate("/dashboard");
    } catch (err) {
      toast.error(getErrorMessage(err));
      setBusy("");
    }
  };

  const url = publicUrl(event.slug);
  const published = event.status === "published";
  const s = stats.data;

  return (
    <div className="space-y-6">
      <div className="card space-y-4">
        <div className="flex flex-wrap gap-2">
          {published ? (
            <Button variant="outline" loading={busy === "unpublish"} onClick={() => run("unpublish", () => changeStatus(event._id, "unpublished"), "Event unpublished")}>
              Unpublish
            </Button>
          ) : (
            <Button loading={busy === "publish"} onClick={() => run("publish", () => changeStatus(event._id, "published"), "Event published")}>
              Publish
            </Button>
          )}
          <Button variant="outline" loading={busy === "reg"}
            onClick={() => run("reg", () => updateRegSettings(event._id, { registrationOpen: !event.registrationOpen }), event.registrationOpen ? "Registrations closed" : "Registrations reopened")}>
            {event.registrationOpen ? "Close registrations" : "Reopen registrations"}
          </Button>
          {event.status !== "cancelled" && (
            <Button variant="outline" loading={busy === "cancel"}
              onClick={() => window.confirm("Cancel this event? It will be hidden from the public.") && run("cancel", () => changeStatus(event._id, "cancelled"), "Event cancelled")}>
              Cancel event
            </Button>
          )}
          <Button variant="danger" loading={busy === "delete"} onClick={handleDelete}>Delete</Button>
        </div>

        {published ? (
          <div className="flex flex-wrap items-center gap-2 rounded-lg bg-green-50 p-3 text-sm">
            <span className="font-medium text-green-800">Public link:</span>
            <a href={url} target="_blank" rel="noreferrer" className="break-all text-indigo-600 underline">{url}</a>
            <Button variant="outline" className="ml-auto"
              onClick={() => navigator.clipboard.writeText(url).then(() => toast.success("Link copied"))}>
              Copy
            </Button>
          </div>
        ) : (
          <p className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
            Not live yet. Publish the event to get a public link.
          </p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((st) => (
          <Link key={st.to} to={st.to} className="card transition hover:border-indigo-300">
            <p className="font-semibold">{st.title}</p>
            <p className="mt-1 text-sm text-gray-500">{st.text}</p>
          </Link>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Registrations</h2>
        {stats.loading && !s ? <Loader /> : s && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard label="Total registrations" value={s.totalRegistrations} />
              <StatCard label="Seats remaining" value={s.seatsRemaining ?? "No event limit"} hint={s.maxRegistrations ? `Limit: ${s.maxRegistrations}` : undefined} />
              <StatCard label="Registrations" value={event.registrationOpen ? "Open" : "Closed"} />
            </div>
            <div className="card mt-4 overflow-x-auto p-0">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr><th className="px-4 py-3">Ticket</th><th className="px-4 py-3">Registered</th><th className="px-4 py-3">Remaining</th><th className="w-1/3 px-4 py-3">Filled</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {s.categories.map((c) => (
                    <tr key={c._id}>
                      <td className="px-4 py-3 font-medium">{c.name}</td>
                      <td className="px-4 py-3">{c.registered} / {c.quantity}</td>
                      <td className="px-4 py-3">{c.remaining}</td>
                      <td className="px-4 py-3">
                        <div className="h-2 rounded-full bg-gray-100">
                          <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${Math.min((c.registered / c.quantity) * 100, 100)}%` }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}