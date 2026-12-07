interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="empty-state-box">
      <h4 className="empty-state-title">{title}</h4>
      <p className="empty-state-desc">{description}</p>
      {actionLabel && onAction ? (
        <button type="button" className="btn-dark-pill" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
