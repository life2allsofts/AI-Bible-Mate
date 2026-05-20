import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, Globe, Feather } from 'lucide-react';

interface BibleVersion {
  id: 'kjv' | 'web' | 'ewe';
  name: string;
  description: string;
  icon: React.ReactNode;
  language: string;
}

const bibleVersions: BibleVersion[] = [
  {
    id: 'web',
    name: 'World English Bible (WEB)',
    description: 'Modern, public domain English translation with clear typography, accurate scholarship, and global readability.',
    icon: <BookOpen className="w-5 h-5" />,
    language: 'English (Modern)'
  },
  {
    id: 'kjv',
    name: 'King James Version (KJV)',
    description: 'The classic 1611 English translation, beloved for its majestic prose, poetic beauty, and historical accuracy.',
    icon: <Feather className="w-5 h-5" />,
    language: 'English (Classic)'
  },
  {
    id: 'ewe',
    name: 'Ewe Bible (EWE)',
    description: 'Complete scripture translated into standard Ewe (Biblia - Eʋegbe), allowing Ghanaian and Togolese readers to connect naturally with the Word.',
    icon: <Globe className="w-5 h-5" />,
    language: 'Ewe (Eʋegbe)'
  }
];

interface BibleSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (version: 'kjv' | 'web' | 'ewe') => void;
  theme: 'light' | 'silver' | 'dark';
}

export const BibleSelectionModal: React.FC<BibleSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  theme
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="bible-selection-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            id="bible-selection-modal-card"
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className={`max-w-md w-full rounded-3xl shadow-2xl overflow-hidden border ${
              isDark 
                ? 'bg-gray-900 border-gray-800 text-white' 
                : isSilver 
                  ? 'bg-slate-100 border-slate-300 text-slate-900' 
                  : 'bg-[#FAF8F4] border-[#EAE1D3] text-[#4A443D]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`p-6 border-b ${
              isDark ? 'border-gray-800' : isSilver ? 'border-slate-300' : 'border-[#EAE1D3]'
            }`}>
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-serif font-semibold">
                  Choose Your Bible
                </h2>
                <button
                  id="close-bible-modal-btn"
                  onClick={onClose}
                  className={`p-2 rounded-full transition-all ${
                    isDark 
                      ? 'hover:bg-gray-800 text-gray-500 hover:text-white' 
                      : isSilver 
                        ? 'hover:bg-slate-200 text-slate-500' 
                        : 'hover:bg-[#EAE1D3]/50 text-[#8B7E66]'
                  }`}
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className={`text-xs mt-1.5 ${
                isDark ? 'text-gray-400' : isSilver ? 'text-slate-500' : 'text-[#6B6158]'
              }`}>
                Select your preferred Bible translation for reading, study, and search.
              </p>
            </div>

            {/* Bible Options */}
            <div className="p-4 space-y-3">
              {bibleVersions.map((version) => (
                <button
                  id={`select-bible-btn-${version.id}`}
                  key={version.id}
                  onClick={() => {
                    onSelect(version.id);
                    onClose();
                  }}
                  className={`w-full p-4 rounded-2xl text-left transition-all border group flex items-start gap-4 ${
                    isDark 
                      ? 'bg-gray-800/50 hover:bg-gray-800 border-gray-800 hover:border-gray-700' 
                      : isSilver
                        ? 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-400'
                        : 'bg-white hover:bg-[#FDFCF8] border-[#EAE1D3]/60 hover:border-[#8B7E66]'
                  }`}
                >
                  <div className={`p-2.5 rounded-xl transition-colors ${
                    isDark 
                      ? 'bg-gray-800 group-hover:bg-gray-700 text-gray-400 group-hover:text-white' 
                      : isSilver
                        ? 'bg-slate-100 group-hover:bg-slate-600 text-slate-600 group-hover:text-white'
                        : 'bg-[#F2EDDF] group-hover:bg-[#8B7E66] text-[#8B7E66] group-hover:text-white'
                  }`}>
                    {version.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-baseline gap-2">
                      <h3 className="font-serif font-bold text-base">
                        {version.name}
                      </h3>
                    </div>
                    <span className={`inline-block text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md mt-1 ${
                      isDark 
                        ? 'bg-gray-950/40 text-gray-400' 
                        : isSilver
                          ? 'bg-slate-100 text-slate-500'
                          : 'bg-[#FAF8F4] text-[#8B7E66]'
                    }`}>
                      {version.language}
                    </span>
                    <p className={`text-xs mt-2 leading-relaxed ${
                      isDark ? 'text-gray-400' : isSilver ? 'text-slate-600' : 'text-gray-600'
                    }`}>
                      {version.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Footer */}
            <div className={`p-4 border-t text-center ${
              isDark 
                ? 'border-gray-800 bg-gray-950/20' 
                : isSilver 
                  ? 'border-slate-300 bg-slate-50' 
                  : 'border-[#EAE1D3] bg-[#FAF8F4]'
            }`}>
              <p className={`text-[10px] uppercase tracking-wider font-bold ${
                isDark ? 'text-gray-500' : isSilver ? 'text-slate-400' : 'text-[#8B7E66]'
              }`}>
                Dynamic high-fidelity translation with full offline capability
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
