import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 2000),
      setTimeout(() => setPhase(4), 3000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const expenses = [
    { name: 'Arriendo', amount: 1500000, color: 'bg-[#F87171]', pending: false },
    { name: 'Servicios', amount: 250000, color: 'bg-[#4F8EF7]', pending: true },
    { name: 'Mercado', amount: 450000, color: 'bg-[#4ADE80]', pending: false },
    { name: 'Suscripciones', amount: 85000, color: 'bg-[#A78BFA]', pending: true },
  ];

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ clipPath: 'circle(0% at 50% 50%)', opacity: 0 }}
      animate={{ clipPath: 'circle(150% at 50% 50%)', opacity: 1 }}
      exit={{ opacity: 0, x: -100, filter: 'blur(10px)' }}
      transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
    >
      
      <div className="absolute right-[8%] top-[30%] max-w-[35vw] text-right">
        <motion.h2 
          className="text-6xl font-display font-bold text-white mb-6 leading-[1.1]"
          initial={{ opacity: 0, x: 30 }}
          animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Organiza<br/>
          <span className="text-[#F87171] text-glow-red">tus gastos.</span>
        </motion.h2>
        <motion.p 
          className="text-2xl text-gray-400 font-light"
          initial={{ opacity: 0 }}
          animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          Seguimiento de pendientes y pagos.
        </motion.p>
      </div>

      {/* Expenses UI Mockup */}
      <motion.div 
        className="absolute left-[8%] w-[45vw] glass-panel rounded-[2rem] p-8"
        initial={{ rotateY: 20, rotateX: 5, z: -100, x: '-10vw', opacity: 0 }}
        animate={phase >= 1 ? { rotateY: 5, rotateX: 0, z: 0, x: 0, opacity: 1 } : { rotateY: 20, rotateX: 5, z: -100, x: '-10vw', opacity: 0 }}
        transition={{ type: "spring", stiffness: 80, damping: 20, delay: 0.2 }}
        style={{ transformPerspective: 1200 }}
      >
        <div className="flex justify-between items-center mb-8 px-2 border-b border-white/10 pb-6">
          <h3 className="text-2xl font-bold">Gastos (Este mes)</h3>
          <span className="bg-white/10 px-4 py-1.5 rounded-full text-sm font-medium">4 ítems</span>
        </div>

        <div className="space-y-4">
          {expenses.map((exp, i) => (
            <motion.div 
              key={i}
              className="glass-card rounded-2xl p-5 flex items-center justify-between border-l-4"
              style={{ borderLeftColor: exp.color.replace('bg-[', '').replace(']', '') }}
              initial={{ opacity: 0, x: -30 }}
              animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
              transition={{ delay: 0.15 * i, type: "spring", stiffness: 100, damping: 15 }}
            >
              <div className="flex items-center gap-4">
                <span className="text-xl font-medium text-white/90">{exp.name}</span>
              </div>
              <div className="flex items-center gap-6">
                <span className="font-mono text-lg text-gray-200">
                  ${exp.amount.toLocaleString('es-CO')}
                </span>
                {exp.pending && (
                  <motion.span 
                    className="text-sm bg-amber-500/10 text-amber-400 px-3 py-1 rounded-full border border-amber-500/20 font-medium"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={phase >= 3 ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.5 + (i*0.1) }}
                  >
                    Pendiente
                  </motion.span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

    </motion.div>
  );
}
