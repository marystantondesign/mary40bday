/** Shown when a story didn't send. The story is still on the page, ready to try again. */
export default function SendError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="send-error" role="alert">
      <p className="notice-title">Not sent yet</p>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
