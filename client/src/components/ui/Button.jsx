import { Spinner } from "./Loader";

export default function Button({ variant = "primary", loading = false, disabled, className = "", children, ...props }) {
  return (
    <button type="button" className={`btn btn-${variant} ${className}`} disabled={disabled || loading} {...props}>
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}