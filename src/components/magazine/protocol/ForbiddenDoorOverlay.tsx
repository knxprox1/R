/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Live Overlay Mount Point wrapped in ProtocolErrorBoundary.
 */

import React from 'react';
import { createPortal } from 'react-dom';
import { ProtocolErrorBoundary } from './ProtocolErrorBoundary';
import { ForbiddenDoorV4Shell } from '../../forbidden-door/ForbiddenDoorV4Shell';

interface ForbiddenDoorOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onTapFeedback?: () => void;
}

export function ForbiddenDoorOverlay({
  isOpen,
  onClose,
  onTapFeedback,
}: ForbiddenDoorOverlayProps) {
  if (!isOpen) return null;

  const content = (
    <ProtocolErrorBoundary onExit={onClose}>
      <ForbiddenDoorV4Shell onClose={onClose} onTapFeedback={onTapFeedback} />
    </ProtocolErrorBoundary>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(content, document.body);
  }

  return content;
}
