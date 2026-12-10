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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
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
            className="w-full max-w-xl rounded-2xl border border-slate-700/80 bg-[#0D121D] p-6 sm:p-7 text-slate-200 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <p className="text-xs font-medium text-sky-400 uppercase tracking-wider">
                  Ethospace Observatory Framework
                </p>
                <h2
                  id="methodology-title"
                  className="mt-1 font-display text-xl font-semibold text-slate-50"
                >
                  Place Experience Index &amp; Demonstration Data
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close methodology dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-300">
              <p>
                <strong className="text-slate-100">Core Principle:</strong> Every place
                has a physical identity, but its emotional identity is created by the
                people who experience it.
              </p>

              <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                <strong>Demonstration Dataset Notice:</strong> All Place Experience Index
                (PEI) scores, sentiment shares, and sample visitor excerpts in this
                prototype are illustrative demonstration records across West Bengal. They
                are designed to validate visualization workflows and data schemas, and do
                not represent empirical real-world measurements.
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <p className="font-medium text-slate-100">
                  Structured for Future AI/ML Sentiment Integration:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
                  <li>
                    <span className="text-slate-200">PEI Composite (0–100):</span>{' '}
                    Synthesizes positive/neutral/negative sentiment balance with
                    perceived comfort and spatial friction.
                  </li>
                  <li>
                    <span className="text-slate-200">Spatial Indicators (0–5.0):</span>{' '}
                    Tracks Accessibility, Infrastructure, Navigation Clarity, Sensory
                    Comfort, and Safety Perception independently.
                  </li>
                  <li>
                    <span className="text-slate-200">ML Feature Vectors:</span> Each
                    place record maintains valence, arousal, and spatial friction indices
                    decoupled from UI components for future NLP model ingestion.
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-medium text-slate-950 hover:bg-sky-400 transition-colors"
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
