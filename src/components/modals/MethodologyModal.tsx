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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050812]/80 p-4 backdrop-blur-sm"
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
            className="w-full max-w-xl border border-[#F5EFE6]/20 bg-[#10172B] p-6 sm:p-7 text-[#F5EFE6] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#F5EFE6]/10 pb-4">
              <div>
                <p className="text-xs font-medium text-[#5CE1E6] uppercase tracking-widest">
                  Ethospace Methodology
                </p>
                <h2
                  id="methodology-title"
                  className="mt-1 font-display text-xl font-semibold text-[#F5EFE6]"
                >
                  Emotional Atlas &amp; Demonstration Data
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close methodology dialog"
                className="rounded-sm p-1.5 text-[#B8B2D8] hover:bg-[#151E36] hover:text-[#F5EFE6] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#B8B2D8]">
              <p className="font-editorial italic text-base text-[#F5EFE6]">
                &ldquo;Places are more than coordinates. They are memories, emotions, and
                experiences.&rdquo;
              </p>

              <div className="border border-[#F2C57C]/30 bg-[#F2C57C]/10 p-4 text-xs leading-relaxed text-[#F5EFE6]">
                <strong>Demonstration Dataset Notice:</strong> Baseline scores and
                reflections across the 12 West Bengal locations are illustrative sample
                data designed for prototype exploration—not real-world field
                measurements. Voluntary reflections you add are stored locally in your
                browser.
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-medium text-[#F5EFE6]">
                  How ETHOSPACE models a place:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-[#B8B2D8]">
                  <li>
                    <span className="text-[#F5EFE6]">7 Emotional Categories:</span>{' '}
                    Peaceful, Energetic, Nostalgic, Lonely, Joyful, Overwhelming, and
                    Inspiring footprints.
                  </li>
                  <li>
                    <span className="text-[#F5EFE6]">Place Experience Index (PEI):</span>{' '}
                    0–100 synthesis of positive/neutral/load balance, sensory comfort,
                    and wayfinding clarity.
                  </li>
                  <li>
                    <span className="text-[#F5EFE6]">Privacy-First Participation:</span>{' '}
                    No personal accounts, tracking, or biometric capture—contributions are
                    voluntary and anonymous.
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-[#F5EFE6]/10 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md bg-[#5CE1E6] px-4 py-2 text-xs font-semibold text-[#090D1A] hover:bg-[#7ae9ed] transition-colors"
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
