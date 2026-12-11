import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="text-5xl font-bold text-indigo-600">404</p>
      <p className="mt-2 text-gray-600">This page does not exist.</p>
      <Link to="/" className="btn btn-primary mt-6">Go home</Link>
    </div>
  );
}