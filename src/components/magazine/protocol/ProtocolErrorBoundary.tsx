import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ProtocolErrorBoundaryProps {
  children: React.ReactNode;
  onExit: () => void;
}

interface ProtocolErrorBoundaryState {
  hasError: boolean;
}

export class ProtocolErrorBoundary extends React.Component<
  ProtocolErrorBoundaryProps,
  ProtocolErrorBoundaryState
> {
  state: ProtocolErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ProtocolErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Intentionally silent in UI; user draft remains safely persisted in storage/vault
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }
    return (
      <div className="my-8 mx-auto max-w-md bg-white border border-[#E8C5D2] ad-cut-tile p-6 text-center space-y-3">
        <div className="w-10 h-10 mx-auto ad-cut-tile bg-[#FFF0F5] border border-[#E5BCCB] flex items-center justify-center text-[#8E184B]">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <h2 className="font-display-ar text-[18px] font-extrabold text-[#360D21]">
          حدث خلل غير متوقع في عرض هذه الخطوة
        </h2>
        <p className="text-[12px] text-[#5E364A] leading-relaxed">
          بياناتكِ التي أدخلتِها لم تُفقد. يمكنكِ إعادة المحاولة الآن أو العودة بهدوء إلى المجلة.
        </p>
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={this.handleRetry}
            className="min-h-[40px] px-4 bg-[#C2185B] text-white text-[12px] font-extrabold ad-cut-tile inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة المحاولة</span>
          </button>
          <button
            type="button"
            onClick={this.props.onExit}
            className="min-h-[40px] px-4 bg-[#FFF8FB] border border-[#E5BCCB] text-[#360D21] text-[12px] font-bold ad-cut-tile cursor-pointer"
          >
            العودة للمجلة
          </button>
        </div>
      </div>
    );
  }
}
