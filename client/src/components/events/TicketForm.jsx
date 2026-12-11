import { useState } from "react";
import toast from "react-hot-toast";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import { createTicket, updateTicket } from "../../api/event.api";
import { getErrorMessage, getFieldErrors } from "../../api/axios";

export default function TicketForm({ eventId, ticket, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: ticket?.name || "",
    description: ticket?.description || "",
    quantity: ticket?.quantity ?? "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const save = async () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Ticket name is required";
    if (!Number.isInteger(Number(form.quantity)) || Number(form.quantity) < 1) errs.quantity = "Quantity must be at least 1";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const body = { name: form.name.trim(), description: form.description.trim(), quantity: Number(form.quantity) };
    setSaving(true);
    try {
      if (ticket) await updateTicket(eventId, ticket._id, body);
      else await createTicket(eventId, body);
      toast.success(ticket ? "Ticket updated" : "Ticket added");
      onSaved();
      onClose();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={ticket ? "Edit ticket category" : "Add ticket category"} onClose={onClose}>
      <div className="space-y-4">
        <Input label="Name" required name="name" value={form.name} onChange={onChange} error={errors.name} maxLength={50} placeholder="General, Student Pass, VIP" />
        <Input label="Description" name="description" value={form.description} onChange={onChange} maxLength={200} />
        <Input label="Quantity" required type="number" min="1" name="quantity" value={form.quantity} onChange={onChange} error={errors.quantity} />
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button loading={saving} onClick={save}>Save</Button>
        </div>
      </div>
    </Modal>
  );
}