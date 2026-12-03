export function EmptyContent({ file }: { file: string }) {
  return (
    <p className="empty-state" role="status" data-content-state="empty" data-content-file={file}>
      No office content is available. {file} is missing or empty. This page does not fill in office facts.
    </p>
  );
}
