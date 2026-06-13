import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene4() {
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
      initial={{ opacity: 0, x: '20vw', filter: 'blur(10px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: 100, filter: 'blur(20px)' }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
    >
      
      <div className="absolute left-[8%] top-[30%] max-w-[35vw] text-left">
        <motion.h2 
          className="text-6xl font-display font-bold text-white mb-6 leading-[1.1]"
          initial={{ opacity: 0, y: 30 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Visualiza<br/>
          <span className="text-[#4ADE80] text-glow-green">tu evolución.</span>
        </motion.h2>
        <motion.p 
          className="text-2xl text-gray-400 font-light"
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Presupuesto e ingresos históricos.
        </motion.p>
      </div>

      {/* Charts UI Mockup */}
      <motion.div 
        className="absolute right-[8%] w-[45vw] h-[60vh] glass-panel rounded-[2rem] p-8 flex flex-col"
        style={{ transformPerspective: 1200 }}
        initial={{ rotateY: -20, rotateX: 5, z: -100, opacity: 0 }}
        animate={phase >= 1 ? { rotateY: -5, rotateX: 2, z: 0, opacity: 1 } : { rotateY: -20, rotateX: 5, z: -100, opacity: 0 }}
        transition={{ type: "spring", stiffness: 80, damping: 20, delay: 0.2 }}
      >
        <h3 className="text-2xl font-bold mb-8">Evolución de Ingresos</h3>
        
        <div className="flex-1 relative w-full h-full">
          <motion.svg className="w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
            {/* Area Chart Gradient */}
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#4ADE80" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <motion.path 
              d="M0,180 Q50,150 100,160 T200,100 T300,60 T400,20 L400,200 L0,200 Z" 
              fill="url(#areaGradient)"
              initial={{ opacity: 0 }}
              animate={phase >= 3 ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 1.5 }}
            />
            {/* Line Chart */}
            <motion.path 
              d="M0,180 Q50,150 100,160 T200,100 T300,60 T400,20" 
              fill="none" 
              stroke="#4ADE80" 
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={phase >= 2 ? { pathLength: 1 } : { pathLength: 0 }}
              transition={{ duration: 2, ease: "easeInOut" }}
            />
          </motion.svg>
        </div>

      </motion.div>

    </motion.div>
  );
}
