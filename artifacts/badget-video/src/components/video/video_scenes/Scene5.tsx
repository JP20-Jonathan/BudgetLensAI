import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 2000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.2, filter: 'blur(20px)' }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
    >
      
      <div className="absolute top-[15%] text-center w-full">
        <motion.h2 
          className="text-7xl font-display font-bold text-white mb-6"
          initial={{ opacity: 0, y: -30 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: -30 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Tarjetas <span className="text-[#A78BFA] text-glow-violet">inteligentes.</span>
        </motion.h2>
      </div>

      {/* 3D Cards Showcase */}
      <div className="absolute inset-0 flex items-center justify-center mt-[12vh]" style={{ perspective: 1600 }}>
        
        {/* Card 1: Débito */}
        <motion.div
          className="w-[32vw] h-[18vw] rounded-[2rem] absolute"
          style={{ 
            background: 'linear-gradient(135deg, rgba(79, 142, 247, 0.3) 0%, rgba(79, 142, 247, 0.05) 100%)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.2)',
            boxShadow: '0 30px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.3)'
          }}
          initial={{ rotateY: -35, rotateX: 25, z: -300, x: '-20vw', opacity: 0 }}
          animate={phase >= 2 ? { rotateY: -15, rotateX: 10, z: -100, x: '-12vw', opacity: 1 } : { rotateY: -35, rotateX: 25, z: -300, x: '-20vw', opacity: 0 }}
          transition={{ type: "spring", stiffness: 70, damping: 25 }}
        >
          <div className="p-10 flex flex-col justify-between h-full">
            <div className="flex justify-between items-center">
              <span className="text-2xl font-bold text-white/90 uppercase tracking-widest">Débito</span>
              <div className="w-12 h-8 rounded bg-white/20" />
            </div>
            <div>
              <p className="text-4xl font-mono text-white/90 mb-3 tracking-widest">**** **** **** 4281</p>
              <div className="flex justify-between items-end">
                <p className="text-xl text-white/70">Balance: <span className="text-white font-bold">$4.500.000</span></p>
                <span className="text-3xl font-display font-bold">B.</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Card 2: Crédito */}
        <motion.div
          className="w-[34vw] h-[19vw] rounded-[2rem] absolute z-10"
          style={{ 
            background: 'linear-gradient(135deg, rgba(167, 139, 250, 0.4) 0%, rgba(167, 139, 250, 0.05) 100%)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.3)',
            boxShadow: '0 40px 80px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.4)'
          }}
          initial={{ rotateY: 35, rotateX: -25, z: -200, x: '20vw', opacity: 0 }}
          animate={phase >= 3 ? { rotateY: 10, rotateX: 5, z: 0, x: '8vw', opacity: 1 } : { rotateY: 35, rotateX: -25, z: -200, x: '20vw', opacity: 0 }}
          transition={{ type: "spring", stiffness: 80, damping: 20 }}
        >
          <div className="p-10 flex flex-col justify-between h-full">
            <div className="flex justify-between items-center">
              <span className="text-2xl font-bold text-white uppercase tracking-widest">Crédito</span>
              <div className="w-12 h-8 rounded bg-white/30" />
            </div>
            <div>
              <p className="text-4xl font-mono text-white mb-3 tracking-widest">**** **** **** 8834</p>
              <div className="flex justify-between items-end">
                <p className="text-xl text-white/80">Cupo: <span className="text-white font-bold">$10.000.000</span></p>
                <span className="text-4xl font-display font-bold">B.</span>
              </div>
            </div>
          </div>
        </motion.div>

      </div>

    </motion.div>
  );
}
