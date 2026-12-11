import Button from "./Button";

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <div className="text-4xl">⚠️</div>
      <h2 className="mt-3 text-lg font-semibold">Something went wrong</h2>
      <p className="mt-1 text-sm text-gray-600">{message}</p>
      {onRetry && <Button className="mt-4" variant="outline" onClick={onRetry}>Try again</Button>}
    </div>
  );
}