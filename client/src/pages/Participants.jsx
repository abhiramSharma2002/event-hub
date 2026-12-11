import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import useAsync from "../hooks/useAsync";
import useDebounce from "../hooks/useDebounce";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import { exportParticipants, listParticipants } from "../api/event.api";
import { getErrorMessage } from "../api/axios";
import { downloadBlob } from "../utils/download";
import { formatDateTime } from "../utils/format";

const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== ""));
const show = (v) => (Array.isArray(v) ? v.join(", ") : v ?? "-");

export default function Participants() {
  const { event } = useOutletContext();
  const [filters, setFilters] = useState({ search: "", ticket: "", from: "", to: "" });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [exporting, setExporting] = useState(false);
  const search = useDebounce(filters.search, 400);

  const filterParams = useMemo(
    () => clean({ search: search.trim(), ticket: filters.ticket, from: filters.from, to: filters.to }),
    [search, filters.ticket, filters.from, filters.to]
  );
  const params = useMemo(() => ({ ...filterParams, page, limit: 10 }), [filterParams, page]);
  const { data, loading, error, reload } = useAsync(() => listParticipants(event._id, params), [event._id, params]);

  const setFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await exportParticipants(event._id, filterParams);
      downloadBlob(blob, `${event.slug}-participants.csv`);
      toast.success("CSV downloaded");
    } catch (err) {
      toast.error(getErrorMessage(err, "Export failed"));
    } finally {
      setExporting(false);
    }
  };

  const hasFilters = Object.keys(filterParams).length > 0;

  return (
    <div className="space-y-4">
      <div className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input className="input lg:col-span-2" placeholder="Search name, email or phone" value={filters.search} onChange={(e) => setFilter("search", e.target.value)} />
        <select className="input" value={filters.ticket} onChange={(e) => setFilter("ticket", e.target.value)}>
          <option value="">All tickets</option>
          {event.ticketCategories.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
        <input type="date" className="input" value={filters.from} onChange={(e) => setFilter("from", e.target.value)} title="From date" />
        <input type="date" className="input" value={filters.to} onChange={(e) => setFilter("to", e.target.value)} title="To date" />
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{data ? `${data.total} participant${data.total === 1 ? "" : "s"}` : ""}</p>
        <Button variant="outline" loading={exporting} onClick={handleExport}>Export CSV</Button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <Loader />
      ) : data.items.length === 0 ? (
        <EmptyState icon="🔍" title={hasFilters ? "No matching participants" : "No registrations yet"} text={hasFilters ? "Try changing your filters." : "Share your public link to get registrations."} />
      ) : (
        <div className={`card overflow-x-auto p-0 ${loading ? "opacity-60" : ""}`}>
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>{["Reg. ID", "Name", "Email", "Phone", "Ticket", "Registered", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.items.map((r) => (
                <tr key={r._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{r.registrationId}</td>
                  <td className="px-4 py-3 font-medium">{r.name}</td>
                  <td className="px-4 py-3">{r.email}</td>
                  <td className="px-4 py-3">{r.phone || "-"}</td>
                  <td className="px-4 py-3">{r.ticketCategoryId?.name}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDateTime(r.createdAt)}</td>
                  <td className="px-4 py-3"><button className="text-indigo-600 hover:underline" onClick={() => setSelected(r)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-sm text-gray-600">Page {data.page} of {data.pages}</span>
          <Button variant="outline" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}

      {selected && (
        <Modal title="Participant details" wide onClose={() => setSelected(null)}>
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <div><dt className="text-gray-500">Registration ID</dt><dd className="font-mono">{selected.registrationId}</dd></div>
            <div><dt className="text-gray-500">Ticket</dt><dd>{selected.ticketCategoryId?.name}</dd></div>
            <div><dt className="text-gray-500">Registered at</dt><dd>{formatDateTime(selected.createdAt)}</dd></div>
            {event.formFields.map((f) => (
              <div key={f.key}><dt className="text-gray-500">{f.label}</dt><dd className="break-words">{show(selected.answers?.[f.key])}</dd></div>
            ))}
          </dl>
        </Modal>
      )}
    </div>
  );
}