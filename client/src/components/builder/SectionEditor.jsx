import { useState } from "react";
import ItemListEditor from "./ItemListEditor";
import StringListEditor from "./StringListEditor";
import { SECTION_TYPES } from "../../utils/sections";

const ITEM_CONFIG = {
  schedule: {
    fields: [
      { key: "time", label: "Time (e.g. 10:00 AM)", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
    ],
    emptyItem: { time: "", title: "", description: "" },
    addLabel: "+ Add schedule item",
  },
  speakers: {
    fields: [
      { key: "name", label: "Name", type: "text" },
      { key: "role", label: "Role / company", type: "text" },
      { key: "bio", label: "Short bio", type: "textarea" },
      { key: "image", label: "Photo", type: "image" },
    ],
    emptyItem: { name: "", role: "", bio: "", image: "" },
    addLabel: "+ Add speaker",
  },
  sponsors: {
    fields: [
      { key: "name", label: "Sponsor name", type: "text" },
      { key: "link", label: "Website (https://...)", type: "text" },
      { key: "logo", label: "Logo", type: "image" },
    ],
    emptyItem: { name: "", link: "", logo: "" },
    addLabel: "+ Add sponsor",
  },
  faqs: {
    fields: [
      { key: "question", label: "Question", type: "text" },
      { key: "answer", label: "Answer", type: "textarea" },
    ],
    emptyItem: { question: "", answer: "" },
    addLabel: "+ Add FAQ",
  },
};

export default function SectionEditor({ section, index, total, onChange, onMove, onRemove }) {
  const [open, setOpen] = useState(false);
  const { type, content = {} } = section;
  const setContent = (patch) => onChange({ ...section, content: { ...content, ...patch } });
  const cfg = ITEM_CONFIG[type];

  return (
    <div className="card p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <button type="button" className="flex min-w-0 flex-1 items-center gap-2 text-left" onClick={() => setOpen(!open)}>
          <span className="text-gray-400">{open ? "▾" : "▸"}</span>
          <span className="truncate font-medium">{section.title || SECTION_TYPES[type].label}</span>
          <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">{type}</span>
        </button>
        <div className="flex items-center gap-1">
          <label className="mr-2 flex items-center gap-1 text-xs text-gray-600">
            <input type="checkbox" checked={section.enabled} onChange={(e) => onChange({ ...section, enabled: e.target.checked })} />
            Visible
          </label>
          <button type="button" className="btn btn-outline px-2 py-1" disabled={index === 0} onClick={() => onMove(-1)}>↑</button>
          <button type="button" className="btn btn-outline px-2 py-1" disabled={index === total - 1} onClick={() => onMove(1)}>↓</button>
          <button type="button" className="btn btn-ghost px-2 py-1 text-red-600" onClick={onRemove}>✕</button>
        </div>
      </div>

      {open && (
        <div className="space-y-4 border-t border-gray-100 px-4 py-4">
          <div>
            <label className="label">Section title</label>
            <input className="input" maxLength={100} value={section.title} onChange={(e) => onChange({ ...section, title: e.target.value })} />
          </div>

          {type === "about" && (
            <>
              <div>
                <label className="label">Text</label>
                <textarea className="input" rows={5} value={content.text || ""} onChange={(e) => setContent({ text: e.target.value })} />
              </div>
              <div>
                <label className="label">Highlights</label>
                <StringListEditor items={content.highlights || []} onChange={(v) => setContent({ highlights: v })} placeholder="e.g. 20+ speakers" addLabel="+ Add highlight" />
              </div>
            </>
          )}

          {cfg && (
            <ItemListEditor items={content.items || []} onChange={(v) => setContent({ items: v })} {...cfg} />
          )}

          {type === "venue" && (
            <>
              <div>
                <label className="label">Extra venue details</label>
                <textarea className="input" rows={3} value={content.text || ""} onChange={(e) => setContent({ text: e.target.value })} />
              </div>
              <div>
                <label className="label">Map link (https://...)</label>
                <input className="input" value={content.mapLink || ""} onChange={(e) => setContent({ mapLink: e.target.value })} />
              </div>
            </>
          )}

          {type === "contact" && (
            <div>
              <label className="label">Extra contact text</label>
              <textarea className="input" rows={3} value={content.text || ""} onChange={(e) => setContent({ text: e.target.value })} />
              <p className="mt-1 text-xs text-gray-500">Organizer name, email and phone are added automatically from event details.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}