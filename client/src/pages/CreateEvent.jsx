import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import EventForm from "../components/events/EventForm";
import { createEvent } from "../api/event.api";

export default function CreateEvent() {
  const navigate = useNavigate();

  const handleSubmit = async (values) => {
    const { event } = await createEvent(values);
    toast.success("Event created. Now set up your landing page, form and tickets.");
    navigate(`/dashboard/events/${event._id}`);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Create event</h1>
      <p className="mb-6 text-gray-500">Fill in the basics. You can build the landing page and form next.</p>
      <EventForm submitLabel="Create event" onSubmit={handleSubmit} />
    </div>
  );
}