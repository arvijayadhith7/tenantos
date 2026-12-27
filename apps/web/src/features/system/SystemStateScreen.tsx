import { InfoIcon, LockIcon, ShieldIcon, ZapIcon } from "../../components/Icons";

export type SystemStateKind =
  | "offline"
  | "not-found"
  | "unauthorized"
  | "server-error"
  | "tenant-suspended"
  | "session-expired";

interface SystemStateScreenProps {
  kind: SystemStateKind;
  primaryLabel?: string;
  onPrimaryAction: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

const STATE_COPY: Record<
  SystemStateKind,
  { code: string; title: string; description: string; defaultAction: string }
> = {
  offline: {
    code: "No Internet",
    title: "You are currently offline",
    description:
      "Check your Wi-Fi or network connection. TenantOS will automatically reconnect as soon as internet access returns.",
    defaultAction: "Retry Connection",
  },
  "not-found": {
    code: "404 Error",
    title: "Page or resource not found",
    description:
      "The workspace route or resource you requested does not exist or may have been moved.",
    defaultAction: "Back to Overview",
  },
  unauthorized: {
    code: "403 Access Denied",
    title: "Insufficient permissions",
    description:
      "Your current role does not allow access to this workspace resource. Contact an Organization Owner or Admin.",
    defaultAction: "Return to Dashboard",
  },
  "server-error": {
    code: "500 Service Error",
    title: "Something went wrong",
    description:
      "An unexpected error occurred while processing your request. Please try again in a moment.",
    defaultAction: "Reload Application",
  },
  "tenant-suspended": {
    code: "Workspace Suspended",
    title: "This organization is inactive",
    description:
      "Access to this tenant workspace is currently paused. Switch to another active workspace or contact platform support.",
    defaultAction: "Switch Workspace",
  },
  "session-expired": {
    code: "Session Expired",
    title: "Please sign in again",
    description:
      "For your security, your authentication session has expired. Re-authenticate to continue.",
    defaultAction: "Sign In Again",
  },
};

export function SystemStateScreen({
  kind,
  primaryLabel,
  onPrimaryAction,
  secondaryLabel,
  onSecondaryAction,
}: SystemStateScreenProps) {
  const copy = STATE_COPY[kind];

  return (
    <div className="system-state-wrap">
      <div className="system-state-card">
        <div className="system-state-badge">
          {kind === "offline" || kind === "server-error" ? (
            <ZapIcon size={24} />
          ) : kind === "unauthorized" || kind === "tenant-suspended" ? (
            <ShieldIcon size={24} />
          ) : kind === "session-expired" ? (
            <LockIcon size={24} />
          ) : (
            <InfoIcon size={24} />
          )}
        </div>
        <span className="system-state-code">{copy.code}</span>
        <h2 className="system-state-title">{copy.title}</h2>
        <p className="system-state-desc">{copy.description}</p>
        <div style={{ display: "flex", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
          <button type="button" className="btn-dark-pill" onClick={onPrimaryAction}>
            {primaryLabel ?? copy.defaultAction}
          </button>
          {secondaryLabel && onSecondaryAction ? (
            <button type="button" className="btn-light-pill" onClick={onSecondaryAction}>
              {secondaryLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
