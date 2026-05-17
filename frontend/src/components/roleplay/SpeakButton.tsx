import { useCallback } from 'react';
import { motion } from 'motion/react';
import { Mic, Square } from 'lucide-react';

export interface SpeakButtonProps {
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  disabled: boolean;
}

/**
 * Hold-to-speak button with recording state visualization.
 * Shows a red pulsing background during recording, normal state otherwise.
 * Supports mouse (down/up/leave) and keyboard (Space key) activation.
 */
export default function SpeakButton({
  isRecording,
  onStartRecording,
  onStopRecording,
  disabled,
}: SpeakButtonProps) {
  const handleClick = useCallback(() => {
    if (disabled) return;
    if (isRecording) {
      onStopRecording();
    } else {
      onStartRecording();
    }
  }, [disabled, isRecording, onStartRecording, onStopRecording]);

  const baseStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 56,
    height: 56,
    borderRadius: '50%',
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    outline: 'none',
    position: 'relative',
    transition: 'box-shadow 0.2s ease, transform 0.1s ease',
  };

  const normalStyle: React.CSSProperties = {
    ...baseStyle,
    backgroundColor: 'var(--md-sys-color-surface-container-high, #2a2a2a)',
    color: 'var(--md-sys-color-on-surface-variant, #c4c4c4)',
  };

  const recordingStyle: React.CSSProperties = {
    ...baseStyle,
    backgroundColor: '#ef4444',
    color: '#ffffff',
    boxShadow: '0 0 20px rgba(239, 68, 68, 0.5)',
    transform: 'scale(1.1)',
  };

  const focusRingStyle = {
    boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.6)',
  };

  return (
    <motion.button
      type="button"
      aria-label={isRecording ? 'Click to stop recording' : 'Click to speak Cantonese'}
      title={isRecording ? 'Click to stop recording' : 'Click to speak Cantonese'}
      disabled={disabled}
      onClick={handleClick}
      style={isRecording ? recordingStyle : normalStyle}
      animate={
        isRecording
          ? { scale: [1.1, 1.15, 1.1] }
          : { scale: 1 }
      }
      transition={
        isRecording
          ? { duration: 1, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.2 }
      }
      whileFocus={focusRingStyle}
    >
      {isRecording ? <Square size={24} fill="currentColor" /> : <Mic size={24} />}
    </motion.button>
  );
}
