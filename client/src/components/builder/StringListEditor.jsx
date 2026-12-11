import Button from "../ui/Button";

export default function StringListEditor({ items = [], onChange, placeholder, addLabel }) {
  return (
    <div className="space-y-2">
      {items.map((v, i) => (
        <div key={i} className="flex gap-2">
          <input className="input" value={v} maxLength={150} placeholder={placeholder}
            onChange={(e) => onChange(items.map((x, idx) => (idx === i ? e.target.value : x)))} />
          <Button variant="ghost" onClick={() => onChange(items.filter((_, idx) => idx !== i))}>✕</Button>
        </div>
      ))}
      <Button variant="outline" onClick={() => onChange([...items, ""])}>{addLabel}</Button>
    </div>
  );
}