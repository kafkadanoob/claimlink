export function SettlementBoardError({
  title,
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="claim-slip receipt-shell settlement-error" role="alert">
      <div className="claim-slip__body">
        <h1 className="card-title">{title ?? "Settlement unavailable"}</h1>
        <p className="card-sub">{message}</p>
        {onRetry && (
          <button type="button" className="btn btn-primary mt-4" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
