import SectionRenderer from "./SectionRenderer";
import RegistrationForm from "./RegistrationForm";
import { formatDate, formatTime, readableText } from "../../utils/format";

export default function EventPage({ event, preview = false }) {
  const theme = event.theme || {};
  const primary = theme.primaryColor || "#4f46e5";
  const bg = theme.backgroundColor || "#ffffff";
  const heroText = event.banner ? "#ffffff" : readableText(primary);
  const sections = (event.sections || []).filter((s) => s.enabled);

  return (
    <div
      style={{ "--primary": primary, backgroundColor: bg, color: readableText(bg), fontFamily: `'${theme.font || "Inter"}', sans-serif` }}
      className="min-h-screen"
    >
      <header className="relative overflow-hidden" style={{ backgroundColor: primary, color: heroText }}>
        {event.banner && <img src={event.banner} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        {event.banner && <div className="absolute inset-0 bg-black/50" />}
        <div className="relative mx-auto max-w-4xl px-4 py-16 sm:py-24">
          {event.logo && <img src={event.logo} alt="Event logo" className="mb-6 h-16 w-16 rounded-xl bg-white object-cover p-1" />}
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium">{event.category}</span>
          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">{event.heroHeading || event.name}</h1>
          {event.heroSubheading && <p className="mt-3 max-w-2xl text-lg opacity-90">{event.heroSubheading}</p>}
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <span>📅 {formatDate(event.date)}</span>
            <span>🕒 {formatTime(event.startTime)} – {formatTime(event.endTime)}</span>
            <span>📍 {event.mode === "online" ? "Online event" : event.venue}</span>
          </div>
          <a href="#register" className="mt-8 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-gray-900 shadow">
            Register now
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-12 px-4 py-10">
        <p className="whitespace-pre-line leading-relaxed">{event.description}</p>
        {sections.map((s, i) => (
          <SectionRenderer key={s._id || s.uid || i} section={s} event={event} preview={preview} />
        ))}
        <section id="register" className="scroll-mt-6">
          <RegistrationForm event={event} preview={preview} />
        </section>
      </main>

      <footer className="px-4 py-8 text-center text-xs opacity-60">Hosted on EventHub</footer>
    </div>
  );
}