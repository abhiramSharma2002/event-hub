import { useEffect } from "react";
import { useParams } from "react-router-dom";
import useAsync from "../hooks/useAsync";
import { getPublicEvent } from "../api/public.api";
import EventPage from "../components/public/EventPage";
import Loader from "../components/ui/Loader";
import ErrorState from "../components/ui/ErrorState";

export default function PublicEvent() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useAsync(() => getPublicEvent(slug), [slug]);

  useEffect(() => {
    if (data?.event) document.title = data.event.name;
  }, [data]);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading && !data) return <Loader full />;
  return <EventPage event={data.event} />;
}