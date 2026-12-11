import { formatTime, safeUrl } from "../../utils/format";
import { SECTION_TYPES, isSectionEmpty } from "../../utils/sections";

const Body = ({ type, content, event }) => {
  const items = content.items || [];

  switch (type) {
    case "about":
      return (
        <div className="space-y-4">
          {content.text && <p className="whitespace-pre-line leading-relaxed">{content.text}</p>}
          {content.highlights?.length > 0 && (
            <ul className="grid gap-2 sm:grid-cols-2">
              {content.highlights.filter(Boolean).map((h, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[var(--primary)]">✔</span>
                  {h}
                </li>
              ))}
            </ul>
          )}
        </div>
      );

    case "schedule":
      return (
        <ol className="space-y-4 border-l-2 border-[var(--primary)] pl-5">
          {items.map((it, i) => (
            <li key={i}>
              <p className="text-sm font-semibold text-[var(--primary)]">{it.time}</p>
              <p className="font-medium">{it.title}</p>
              {it.description && <p className="text-sm opacity-80">{it.description}</p>}
            </li>
          ))}
        </ol>
      );

    case "speakers":
      return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => (
            <div key={i} className="rounded-xl border border-current/20 p-4 text-center">
              {it.image && <img src={it.image} alt={it.name} className="mx-auto mb-3 h-24 w-24 rounded-full object-cover" />}
              <p className="font-semibold">{it.name}</p>
              {it.role && <p className="text-sm opacity-80">{it.role}</p>}
              {it.bio && <p className="mt-2 text-sm opacity-80">{it.bio}</p>}
            </div>
          ))}
        </div>
      );

    case "sponsors":
      return (
        <div className="flex flex-wrap items-center gap-6">
          {items.map((it, i) => {
            const inner = it.logo ? (
              <img src={it.logo} alt={it.name} className="h-16 max-w-[10rem] object-contain" />
            ) : (
              <span className="font-semibold">{it.name}</span>
            );
            const href = safeUrl(it.link);
            return href ? (
              <a key={i} href={href} target="_blank" rel="noopener noreferrer">{inner}</a>
            ) : (
              <div key={i}>{inner}</div>
            );
          })}
        </div>
      );

    case "venue":
      return (
        <div className="space-y-2">
          <p className="font-medium">{event.mode === "online" ? "Online event" : event.venue}</p>
          {content.text && <p className="whitespace-pre-line opacity-90">{content.text}</p>}
          {safeUrl(content.mapLink) && (
            <a href={safeUrl(content.mapLink)} target="_blank" rel="noopener noreferrer" className="inline-block underline">
              Open in maps →
            </a>
          )}
        </div>
      );

    case "faqs":
      return (
        <div className="space-y-3">
          {items.map((it, i) => (
            <details key={i} className="rounded-lg border border-current/20 p-4">
              <summary className="cursor-pointer font-medium">{it.question}</summary>
              <p className="mt-2 whitespace-pre-line text-sm opacity-90">{it.answer}</p>
            </details>
          ))}
        </div>
      );

    case "contact":
      return (
        <div className="space-y-1">
          {content.text && <p className="whitespace-pre-line">{content.text}</p>}
          <p>Organizer: {event.organizerName}</p>
          <p>Email: <a className="underline" href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a></p>
          <p>Phone: <a className="underline" href={`tel:${event.contactPhone}`}>{event.contactPhone}</a></p>
        </div>
      );

    default:
      return null;
  }
};

export default function SectionRenderer({ section, event, preview }) {
  const empty = isSectionEmpty(section);
  if (empty && !preview) return null;
  const title = section.title || SECTION_TYPES[section.type]?.label;

  return (
    <section>
      <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold">
        <span className="h-6 w-1.5 rounded bg-[var(--primary)]" />
        {title}
      </h2>
      {empty ? (
        <p className="opacity-60">Nothing added to this section yet.</p>
      ) : (
        <Body type={section.type} content={section.content || {}} event={event} />
      )}
    </section>
  );
}