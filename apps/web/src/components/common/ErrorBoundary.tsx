import { Component, type ErrorInfo, type ReactNode } from "react";
import { SystemStateScreen } from "../../features/system/SystemStateScreen";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public override state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public override componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully by fallback UI
  }

  public override render() {
    if (this.state.hasError) {
      return (
        <SystemStateScreen
          kind="server-error"
          onPrimaryAction={() => window.location.reload()}
        />
      );
    }
    return this.props.children;
  }
}
