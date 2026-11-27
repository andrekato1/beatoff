/** Shows the ?ok= / ?error= message a form action redirected back with. */
export function Flash({ ok, error }: { ok?: string; error?: string }) {
  if (error)
    return (
      <p className="notice notice-error" role="alert">
        {error}
      </p>
    );
  if (ok)
    return (
      <p className="notice notice-ok" role="status">
        {ok}
      </p>
    );
  return null;
}
