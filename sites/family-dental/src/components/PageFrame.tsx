export function PageIntro({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="page-intro">
      <div className="shell">
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}

export function PageBody({ children }: { children: React.ReactNode }) {
  return <article className="shell section">{children}</article>;
}

export function PageFrame({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <>
      {title ? <PageIntro title={title} /> : null}
      <PageBody>{children}</PageBody>
    </>
  );
}
