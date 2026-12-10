import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface MethodologyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MethodologyModal({ isOpen, onClose }: MethodologyModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1A14]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="methodology-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl border border-[#F5EFE2]/20 bg-[#143025] p-6 sm:p-7 text-[#F5EFE2] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#F5EFE2]/10 pb-4">
              <div>
                <p className="text-xs font-medium text-[#D8FF4B] uppercase tracking-widest">
                  Ethospace Methodology
                </p>
                <h2
                  id="methodology-title"
                  className="mt-1 font-display text-xl font-semibold text-[#F5EFE2]"
                >
                  Emotional Atlas &amp; Demonstration Data
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close methodology dialog"
                className="rounded-sm p-1.5 text-[#C6B7E2] hover:bg-[#1B3D30] hover:text-[#F5EFE2] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#C6B7E2]">
              <p className="font-editorial italic text-base text-[#F5EFE2]">
                &ldquo;Places are more than coordinates. They are memories, emotions, and
                experiences.&rdquo;
              </p>

              <div className="border border-[#C6B7E2]/30 bg-[#C6B7E2]/10 p-4 text-xs leading-relaxed text-[#F5EFE2]">
                <strong>Demonstration Dataset Notice:</strong> Baseline scores and
                reflections across the 12 West Bengal locations are illustrative sample
                data designed for prototype exploration—not real-world field
                measurements. Voluntary reflections you add are stored locally in your
                browser.
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-medium text-[#F5EFE2]">
                  How ETHOSPACE models a place:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-[#C6B7E2]">
                  <li>
                    <span className="text-[#F5EFE2]">7 Emotional Categories:</span>{' '}
                    Peaceful, Energetic, Nostalgic, Lonely, Joyful, Overwhelming, and
                    Inspiring footprints.
                  </li>
                  <li>
                    <span className="text-[#F5EFE2]">Place Experience Index (PEI):</span>{' '}
                    0–100 synthesis of positive/neutral/load balance, sensory comfort,
                    and wayfinding clarity.
                  </li>
                  <li>
                    <span className="text-[#F5EFE2]">Privacy-First Participation:</span>{' '}
                    No personal accounts, tracking, or biometric capture—contributions are
                    voluntary and anonymous.
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-[#F5EFE2]/10 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md bg-[#D8FF4B] px-4 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors whitespace-nowrap"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
