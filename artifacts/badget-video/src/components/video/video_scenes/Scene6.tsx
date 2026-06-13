import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene6() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 800),
      setTimeout(() => setPhase(2), 2000),
      setTimeout(() => setPhase(3), 4000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center z-10"
      initial={{ opacity: 0, filter: 'blur(20px)', scale: 1.1 }}
      animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
      transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
    >
      
      <motion.div 
        className="text-center relative z-20"
        initial={{ y: 50, opacity: 0 }}
        animate={phase >= 1 ? { y: 0, opacity: 1 } : { y: 50, opacity: 0 }}
        transition={{ type: "spring", stiffness: 80, damping: 20 }}
      >
        <h1 className="text-[10vw] font-display font-bold tracking-tighter mb-4 text-glow-violet leading-none">
          Badget.
        </h1>
        
        <motion.div 
          className="h-[2px] bg-gradient-to-r from-transparent via-white/40 to-transparent w-full mb-8"
          initial={{ scaleX: 0 }}
          animate={phase >= 2 ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
        />
        
        <motion.p 
          className="text-3xl text-gray-300 font-body font-light tracking-wide"
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          El futuro de tus finanzas.
        </motion.p>
      </motion.div>

      {/* Decorative cinematic lighting */}
      <motion.div 
        className="absolute top-[20%] right-[15%] w-16 h-16 border border-[#4F8EF7]/30 rounded-full"
        animate={{ y: [0, -30, 0], rotate: 360, scale: [1, 1.2, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
      />
      <motion.div 
        className="absolute bottom-[20%] left-[15%] w-24 h-24 border border-[#A78BFA]/30 rounded-full"
        animate={{ y: [0, 30, 0], rotate: -360, scale: [1, 0.8, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      />
      
      <motion.div 
        className="absolute inset-0 bg-[#A78BFA]/5 blur-[150px] mix-blend-screen pointer-events-none"
        animate={{ opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

    </motion.div>
  );
}
