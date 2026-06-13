import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 2000),
      setTimeout(() => setPhase(4), 2800),
      setTimeout(() => setPhase(5), 6500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const formatCOP = (num: number) => 
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(num);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0, x: '20vw', filter: 'blur(10px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(20px)' }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
    >
      
      <div className="absolute left-[8%] top-[25%] max-w-[35vw] text-left">
        <motion.h2 
          className="text-6xl font-display font-bold text-white mb-6 leading-[1.1]"
          initial={{ opacity: 0, y: 30 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Tu dinero,<br/>
          <span className="text-[#4F8EF7] text-glow-blue">bajo control.</span>
        </motion.h2>
        <motion.p 
          className="text-2xl text-gray-400 font-light"
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Dashboard analítico en tiempo real.
        </motion.p>
      </div>

      {/* Dashboard UI Mockup */}
      <motion.div 
        className="absolute right-[8%] w-[50vw] h-[65vh] glass-panel rounded-[2rem] p-8 flex flex-col gap-6"
        style={{ transformPerspective: 1200 }}
        initial={{ rotateY: -25, rotateX: 10, z: -100, x: '10vw', opacity: 0 }}
        animate={phase >= 1 ? { rotateY: -5, rotateX: 2, z: 0, x: 0, opacity: 1 } : { rotateY: -25, rotateX: 10, z: -100, x: '10vw', opacity: 0 }}
        transition={{ type: "spring", stiffness: 80, damping: 20, delay: 0.2 }}
      >
        <div className="grid grid-cols-2 gap-6">
          <motion.div 
            className="glass-card rounded-2xl p-6 relative overflow-hidden"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={phase >= 2 ? { scale: 1, opacity: 1, y: 0 } : { scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 100, damping: 15 }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#4F8EF7] opacity-10 blur-2xl rounded-full" />
            <p className="text-sm text-gray-400 mb-2">Balance Total</p>
            <p className="text-4xl font-display font-bold text-[#4F8EF7]">{formatCOP(4500000)}</p>
          </motion.div>
          <motion.div 
            className="glass-card rounded-2xl p-6 relative overflow-hidden"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={phase >= 3 ? { scale: 1, opacity: 1, y: 0 } : { scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 100, damping: 15 }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#F87171] opacity-10 blur-2xl rounded-full" />
            <p className="text-sm text-gray-400 mb-2">Gastos (Este mes)</p>
            <p className="text-4xl font-display font-bold text-[#F87171]">{formatCOP(1200000)}</p>
          </motion.div>
        </div>

        <motion.div 
          className="glass-card rounded-2xl p-6 flex-1 relative overflow-hidden flex flex-col"
          initial={{ y: 30, opacity: 0 }}
          animate={phase >= 4 ? { y: 0, opacity: 1 } : { y: 30, opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <p className="text-sm text-gray-400 mb-4">Distribución de Gastos</p>
          
          <div className="flex-1 flex items-center justify-center relative">
            <motion.svg width="200" height="200" viewBox="0 0 200 200" className="rotate-[-90deg]">
              {/* Varios segmentos del donut */}
              <motion.circle cx="100" cy="100" r="80" fill="transparent" stroke="#A78BFA" strokeWidth="24"
                strokeDasharray="502" strokeDashoffset="502"
                animate={phase >= 4 ? { strokeDashoffset: 502 - (502 * 0.4) } : { strokeDashoffset: 502 }}
                transition={{ duration: 1.5, ease: "easeInOut" }} />
              <motion.circle cx="100" cy="100" r="80" fill="transparent" stroke="#4F8EF7" strokeWidth="24"
                strokeDasharray="502" strokeDashoffset="502"
                style={{ strokeDashoffset: 502 - (502 * 0.4) }}
                animate={phase >= 4 ? { strokeDashoffset: (502 - (502 * 0.4)) - (502 * 0.3) } : { strokeDashoffset: 502 }}
                transition={{ duration: 1.5, ease: "easeInOut", delay: 0.2 }} />
              <motion.circle cx="100" cy="100" r="80" fill="transparent" stroke="#F87171" strokeWidth="24"
                strokeDasharray="502" strokeDashoffset="502"
                style={{ strokeDashoffset: (502 - (502 * 0.4)) - (502 * 0.3) }}
                animate={phase >= 4 ? { strokeDashoffset: ((502 - (502 * 0.4)) - (502 * 0.3)) - (502 * 0.2) } : { strokeDashoffset: 502 }}
                transition={{ duration: 1.5, ease: "easeInOut", delay: 0.4 }} />
            </motion.svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-xs text-gray-400">Total</p>
                <p className="text-2xl font-bold">100%</p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

    </motion.div>
  );
}
