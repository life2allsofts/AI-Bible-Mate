import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scale, X } from 'lucide-react';

interface LegalAttributionProps {
  isLegalOpen: boolean;
  setIsLegalOpen: (open: boolean) => void;
}

/**
 * LegalAttribution modal component.
 */
export const LegalAttribution: React.FC<LegalAttributionProps> = ({
  isLegalOpen,
  setIsLegalOpen,
}) => {
  return (
    <AnimatePresence>
      {isLegalOpen && (
        <motion.div 
          key="legal-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#2D2926]/60 backdrop-blur-md"
        >
          <motion.div 
            key="legal-content"
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.95 }}
            className="w-full max-w-lg bg-white rounded-[2rem] shadow-2xl p-8 overflow-y-auto max-h-[80vh]"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="flex items-center gap-2 text-xl font-serif text-[#4A443D]">
                <Scale className="w-5 h-5 text-[#8B7E66]" /> Legal & Attribution
              </h2>
              <button onClick={() => setIsLegalOpen(false)} className="p-1 hover:bg-[#F5F1E6] rounded-full transition-colors">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-6 text-xs text-[#6B6158] leading-relaxed">
              <div>
                <h4 className="font-bold text-[#4A443D] uppercase tracking-widest mb-2">World English Bible (WEB)</h4>
                <p>
                  The World English Bible is in the Public Domain. It is not copyrighted. Permission is granted to copy it freely. 
                  However, we acknowledge its use as our primary source of scriptural wisdom.
                </p>
                <p className="mt-2 italic">
                  "Scripture taken from the World English Bible (WEB), a public domain translation."
                </p>
              </div>

              <div>
                <h4 className="font-bold text-[#4A443D] uppercase tracking-widest mb-2">Bible API Attribution</h4>
                <p>
                  Bible API provided by <a href="https://api.bible" target="_blank" rel="noreferrer" className="underline">API.Bible</a>. 
                  Biblical data used with permission. This application fetches scripture passages in real-time to enhance the educational experience.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-[#4A443D] uppercase tracking-widest mb-2">AI-Generated Content</h4>
                <p>
                  Quiz questions, hints, and explanations are generated using Google's Gemini 1.5 Flash model. 
                  While we strive for scriptural accuracy, always refer to your own printed scriptures for final study.
                </p>
              </div>

              <button 
                onClick={() => setIsLegalOpen(false)}
                className="w-full py-4 mt-4 bg-[#F5F1E6] text-[#8B7E66] rounded-xl font-bold uppercase tracking-widest hover:bg-[#EAE1D3] transition-colors"
              >
                Understood
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
