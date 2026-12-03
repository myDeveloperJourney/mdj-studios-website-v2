export function PageFrame({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <article className="chat-safe mx-auto grid w-full max-w-reading gap-6 px-4 py-8">
      {title ? <h1>{title}</h1> : null}
      {children}
    </article>
  );
}
