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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0916]/85 p-4 backdrop-blur-sm"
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
            className="w-full max-w-xl border border-[#FBF7F0]/20 bg-[#1D162B] p-6 sm:p-7 text-[#FBF7F0] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#FBF7F0]/10 pb-4">
              <div>
                <p className="text-xs font-medium text-[#F7D97E] uppercase tracking-widest">
                  Ethospace Methodology
                </p>
                <h2
                  id="methodology-title"
                  className="mt-1 font-display text-xl font-semibold text-[#FBF7F0]"
                >
                  Emotional Atlas &amp; Demonstration Data
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close methodology dialog"
                className="rounded-sm p-1.5 text-[#C7B8E8] hover:bg-[#261E3A] hover:text-[#FBF7F0] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#C7B8E8]">
              <p className="font-editorial italic text-base text-[#FBF7F0]">
                &ldquo;Places are more than coordinates. They are memories, emotions, and
                experiences.&rdquo;
              </p>

              <div className="border border-[#F6AE8D]/30 bg-[#F6AE8D]/10 p-4 text-xs leading-relaxed text-[#FBF7F0]">
                <strong>Demonstration Dataset Notice:</strong> Baseline scores and
                reflections across the 12 West Bengal locations are illustrative sample
                data designed for prototype exploration—not real-world field
                measurements. Voluntary reflections you add are stored locally in your
                browser.
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-medium text-[#FBF7F0]">
                  How ETHOSPACE models a place:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-[#C7B8E8]">
                  <li>
                    <span className="text-[#FBF7F0]">7 Emotional Categories:</span>{' '}
                    Peaceful, Energetic, Nostalgic, Lonely, Joyful, Overwhelming, and
                    Inspiring footprints.
                  </li>
                  <li>
                    <span className="text-[#FBF7F0]">Place Experience Index (PEI):</span>{' '}
                    0–100 synthesis of positive/neutral/load balance, sensory comfort,
                    and wayfinding clarity.
                  </li>
                  <li>
                    <span className="text-[#FBF7F0]">Privacy-First Participation:</span>{' '}
                    No personal accounts, tracking, or biometric capture—contributions are
                    voluntary and anonymous.
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-[#FBF7F0]/10 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md bg-[#F7D97E] px-4 py-2 text-xs font-semibold text-[#130E1E] hover:bg-[#fae29c] transition-colors whitespace-nowrap"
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
