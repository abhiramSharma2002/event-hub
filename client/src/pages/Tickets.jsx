import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import CapacityForm from "../components/events/CapacityForm";
import TicketForm from "../components/events/TicketForm";
import { deleteTicket } from "../api/event.api";
import { getErrorMessage } from "../api/axios";

export default function Tickets() {
  const { event, reload } = useOutletContext();
  const [modal, setModal] = useState(null); // null | "new" | ticket
  const tickets = event.ticketCategories || [];
  const totalSeats = tickets.reduce((sum, t) => sum + t.quantity, 0);

  const handleDelete = async (t) => {
    if (!window.confirm(`Delete "${t.name}"?`)) return;
    try {
      await deleteTicket(event._id, t._id);
      toast.success("Ticket category deleted");
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <CapacityForm event={event} onSaved={reload} />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Ticket categories</h2>
            <p className="text-sm text-gray-500">Total ticket seats: {totalSeats}. Registration stops when either a category or the event limit is full.</p>
          </div>
          <Button onClick={() => setModal("new")}>+ Add</Button>
        </div>

        {tickets.length === 0 ? (
          <EmptyState icon="🎫" title="No ticket categories" text="Add at least one before publishing." />
        ) : (
          tickets.map((t) => (
            <div key={t._id} className="card flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold">{t.name}</p>
                {t.description && <p className="text-sm text-gray-500">{t.description}</p>}
                <p className="mt-1 text-sm text-gray-600">{t.sold} registered of {t.quantity}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setModal(t)}>Edit</Button>
                <Button variant="ghost" className="text-red-600" onClick={() => handleDelete(t)}>Delete</Button>
              </div>
            </div>
          ))
        )}
      </div>

      {modal && (
        <TicketForm eventId={event._id} ticket={modal === "new" ? null : modal} onClose={() => setModal(null)} onSaved={reload} />
      )}
    </div>
  );
}