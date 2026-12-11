import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[UI] Render crash:", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <div className="text-4xl">💥</div>
        <h1 className="mt-3 text-lg font-semibold">The page crashed</h1>
        <p className="mt-1 text-sm text-gray-600">{String(this.state.error.message)}</p>
        <p className="mt-1 text-xs text-gray-400">Details are in the browser console.</p>
        <button className="btn btn-primary mt-4" onClick={() => (window.location.href = "/")}>Go home</button>
      </div>
    );
  }
}