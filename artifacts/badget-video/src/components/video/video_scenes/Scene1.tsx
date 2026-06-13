import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 800),
      setTimeout(() => setPhase(2), 2000),
      setTimeout(() => setPhase(3), 4500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center z-10"
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, filter: 'blur(20px)' }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative mb-12">
        {/* Glow behind logo */}
        <motion.div 
          className="absolute inset-0 rounded-full bg-blue-500 blur-[80px] opacity-0"
          animate={phase >= 1 ? { opacity: 0.6, scale: 1.8 } : { opacity: 0, scale: 0.8 }}
          transition={{ duration: 2.5, ease: "easeOut" }}
        />
        
        <motion.div
          className="w-32 h-32 rounded-3xl bg-gradient-to-br from-[#4F8EF7] to-[#A78BFA] flex items-center justify-center relative z-10 shadow-[0_0_50px_rgba(79,142,247,0.4)]"
          initial={{ y: 80, opacity: 0, rotateX: 60 }}
          animate={phase >= 1 ? { y: 0, opacity: 1, rotateX: 0 } : { y: 80, opacity: 0, rotateX: 60 }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        >
          <span className="text-6xl font-display font-bold text-white tracking-tighter">B</span>
        </motion.div>
      </div>

      <div className="text-center overflow-hidden">
        <motion.h1 
          className="text-8xl md:text-9xl font-display font-bold tracking-tighter mb-6 text-glow-blue"
          initial={{ y: "100%", opacity: 0 }}
          animate={phase >= 1 ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 25, delay: 0.3 }}
        >
          Badget.
        </motion.h1>
      </div>

      <div className="overflow-hidden mt-4">
        <motion.p 
          className="text-3xl text-gray-400 font-body font-light tracking-wide"
          initial={{ y: "100%", opacity: 0 }}
          animate={phase >= 2 ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          Dominio absoluto sobre tus finanzas.
        </motion.p>
      </div>

    </motion.div>
  );
}
