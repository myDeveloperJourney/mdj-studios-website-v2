"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <article className="shell section">
      <h1>This page did not load</h1>
      <p>The office content could not be shown. Nothing was invented in its place.</p>
      <p>
        <button type="button" className="btn" onClick={() => reset()}>
          Try again
        </button>
      </p>
    </article>
  );
}
