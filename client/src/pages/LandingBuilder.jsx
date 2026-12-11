import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import SectionEditor from "../components/builder/SectionEditor";
import EventPage from "../components/public/EventPage";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import ImageUpload from "../components/ui/ImageUpload";
import { updateEvent, updateLanding } from "../api/event.api";
import { getErrorMessage } from "../api/axios";
import { toEventPayload, toPreviewEvent } from "../utils/event";
import { SECTION_TYPES } from "../utils/sections";
import { log } from "../utils/logger";

const FONTS = ["Inter", "Poppins", "Merriweather", "Roboto Mono"];
const uid = () => Math.random().toString(36).slice(2);

export default function LandingBuilder() {
  const { event, reload } = useOutletContext();
  const [tab, setTab] = useState("edit");
  const [heroHeading, setHeroHeading] = useState(event.heroHeading || event.name);
  const [heroSubheading, setHeroSubheading] = useState(event.heroSubheading || "");
  const [theme, setTheme] = useState({ ...event.theme });
  const [media, setMedia] = useState({ banner: event.banner || "", logo: event.logo || "" });
  const [sections, setSections] = useState(() =>
    (event.sections || []).map(({ type, title, enabled, content }) => ({ uid: uid(), type, title, enabled, content }))
  );
  const [newType, setNewType] = useState("about");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const edit = (setter) => (value) => { setter(value); setDirty(true); };

  const updateSection = (i, s) => edit(setSections)(sections.map((x, idx) => (idx === i ? s : x)));
  const removeSection = (i) => edit(setSections)(sections.filter((_, idx) => idx !== i));
  const moveSection = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= sections.length) return;
    const copy = [...sections];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    edit(setSections)(copy);
  };
  const addSection = () =>
    edit(setSections)([
      ...sections,
      { uid: uid(), type: newType, title: SECTION_TYPES[newType].label, enabled: true, content: SECTION_TYPES[newType].content() },
    ]);

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        heroHeading, heroSubheading, theme,
        sections: sections.map(({ type, title, enabled, content }) => ({ type, title, enabled, content })),
      };
      log("UI", "Saving landing page", payload);
      await updateLanding(event._id, payload);
      if (media.banner !== (event.banner || "") || media.logo !== (event.logo || "")) {
        await updateEvent(event._id, toEventPayload(event, media));
      }
      toast.success("Landing page saved");
      setDirty(false);
      await reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const previewEvent = toPreviewEvent(event, { heroHeading, heroSubheading, theme, sections, ...media });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
          {["edit", "preview"].map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium capitalize ${tab === t ? "bg-white shadow-sm" : "text-gray-500"}`}>
              {t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {dirty && <span className="text-xs text-amber-600">Unsaved changes</span>}
          <Button loading={saving} onClick={save}>Save landing page</Button>
        </div>
      </div>

      {tab === "preview" ? (
        <div className="overflow-hidden rounded-xl border border-gray-200">
          <EventPage event={previewEvent} preview />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="card space-y-4">
            <h2 className="font-semibold">Appearance</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Main heading" value={heroHeading} maxLength={120} onChange={(e) => edit(setHeroHeading)(e.target.value)} />
              <Input label="Sub-heading" value={heroSubheading} maxLength={250} onChange={(e) => edit(setHeroSubheading)(e.target.value)} />
            </div>
            <div className="flex flex-wrap items-end gap-6">
              <div>
                <label className="label">Primary color</label>
                <input type="color" className="h-10 w-16 cursor-pointer rounded border border-gray-300" value={theme.primaryColor} onChange={(e) => edit(setTheme)({ ...theme, primaryColor: e.target.value })} />
              </div>
              <div>
                <label className="label">Background</label>
                <input type="color" className="h-10 w-16 cursor-pointer rounded border border-gray-300" value={theme.backgroundColor} onChange={(e) => edit(setTheme)({ ...theme, backgroundColor: e.target.value })} />
              </div>
              <div className="w-48">
                <Input label="Font" as="select" value={theme.font} onChange={(e) => edit(setTheme)({ ...theme, font: e.target.value })}>
                  {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                </Input>
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <ImageUpload label="Banner image" value={media.banner} onChange={(u) => edit(setMedia)({ ...media, banner: u })} hint="Shown behind the heading." />
              <ImageUpload label="Event logo" value={media.logo} onChange={(u) => edit(setMedia)({ ...media, logo: u })} heightClass="h-32 w-32" />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-semibold">Sections</h2>
            {sections.map((s, i) => (
              <SectionEditor key={s.uid} section={s} index={i} total={sections.length}
                onChange={(next) => updateSection(i, next)} onMove={(dir) => moveSection(i, dir)} onRemove={() => removeSection(i)} />
            ))}
            <div className="flex flex-wrap items-center gap-2">
              <select className="input w-56" value={newType} onChange={(e) => setNewType(e.target.value)}>
                {Object.entries(SECTION_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
              <Button variant="outline" onClick={addSection} disabled={sections.length >= 20}>+ Add section</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}