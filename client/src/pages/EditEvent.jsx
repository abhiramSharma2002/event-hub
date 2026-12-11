import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import EventForm from "../components/events/EventForm";
import { updateEvent } from "../api/event.api";
import { fromEvent } from "../utils/event";

export default function EditEvent() {
  const { event, reload } = useOutletContext();

  const handleSubmit = async (values) => {
    await updateEvent(event._id, values);
    toast.success("Event details saved");
    await reload();
  };

  return (
    <div className="max-w-2xl">
      <EventForm initial={fromEvent(event)} submitLabel="Save changes" onSubmit={handleSubmit} />
    </div>
  );
}