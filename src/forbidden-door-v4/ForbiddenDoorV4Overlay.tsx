import { createPortal } from 'react-dom';
import { ProtocolErrorBoundary } from '../components/magazine/protocol/ProtocolErrorBoundary';
import { ForbiddenDoorV4Shell } from './ui/ForbiddenDoorV4Shell';

interface ForbiddenDoorV4OverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onTapFeedback?: () => void;
}

export function ForbiddenDoorV4Overlay({
  isOpen,
  onClose,
  onTapFeedback,
}: ForbiddenDoorV4OverlayProps) {
  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <ProtocolErrorBoundary onExit={onClose}>
      <ForbiddenDoorV4Shell onClose={onClose} onTapFeedback={onTapFeedback} />
    </ProtocolErrorBoundary>,
    document.body
  );
}
