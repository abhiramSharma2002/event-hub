import Button from "../ui/Button";
import ImageUpload from "../ui/ImageUpload";


export default function ItemListEditor({ items = [], onChange, fields, emptyItem, addLabel }) {
  const update = (i, key, value) =>
    onChange(items.map((it, idx) => (idx === i ? { ...it, [key]: value } : it)));

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="rounded-lg border border-gray-200 p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
                {f.type === "image" ? (
                  <ImageUpload label={f.label} value={item[f.key] || ""} onChange={(u) => update(i, f.key, u)} heightClass="h-24" />
                ) : (
                  <>
                    <label className="label">{f.label}</label>
                    {f.type === "textarea" ? (
                      <textarea className="input" rows={3} maxLength={1000} value={item[f.key] || ""} onChange={(e) => update(i, f.key, e.target.value)} />
                    ) : (
                      <input className="input" maxLength={200} value={item[f.key] || ""} onChange={(e) => update(i, f.key, e.target.value)} />
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
          <Button variant="ghost" className="mt-2 text-red-600" onClick={() => onChange(items.filter((_, idx) => idx !== i))}>
            Remove
          </Button>
        </div>
      ))}
      <Button variant="outline" onClick={() => onChange([...items, { ...emptyItem }])}>{addLabel}</Button>
    </div>
  );
}