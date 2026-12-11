export default function EmptyState({ icon = "📭", title, text, action }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
      <div className="text-4xl">{icon}</div>
      <h3 className="mt-3 font-semibold">{title}</h3>
      {text && <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}