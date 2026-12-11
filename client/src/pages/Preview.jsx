import { useOutletContext } from "react-router-dom";
import EventPage from "../components/public/EventPage";
import { toPreviewEvent } from "../utils/event";

export default function Preview() {
  const { event } = useOutletContext();
  return (
    <div className="space-y-3">
      <p className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-800">
        This is how your page will look to visitors. Registration is disabled here. Publish from the Overview tab when ready.
      </p>
      <div className="overflow-hidden rounded-xl border border-gray-200">
        <EventPage event={toPreviewEvent(event)} preview />
      </div>
    </div>
  );
}