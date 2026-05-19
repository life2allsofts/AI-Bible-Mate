import React from 'react';
import { motion } from 'motion/react';
import { BookOpen } from 'lucide-react';

export const LoadingScreen: React.FC = () => {
  return (
    <motion.div 
      key="loading-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-[#FDFCF8] flex flex-col items-center justify-center space-y-8"
    >
      <motion.div 
        animate={{ 
          scale: [1, 1.1, 1],
          rotate: [0, 5, -5, 0]
        }}
        transition={{ 
          duration: 3, 
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="p-6 bg-[#8B7E66] rounded-full shadow-2xl shadow-[#8B7E66]/30"
      >
        <BookOpen className="w-16 h-16 text-white" />
      </motion.div>
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-serif text-[#4A443D]">Gathering Scrolls...</h2>
        <p className="text-[#8B7E66] text-sm uppercase tracking-widest font-bold animate-pulse">Consulting the Scribes</p>
      </div>
      <div className="w-48 h-1 bg-[#EAE1D3] rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="h-full bg-[#8B7E66]"
        />
      </div>
    </motion.div>
  );
};
