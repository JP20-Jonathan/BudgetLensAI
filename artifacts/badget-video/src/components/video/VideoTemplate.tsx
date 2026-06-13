import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVideoPlayer } from '@/lib/video';
import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';
import { Scene6 } from './video_scenes/Scene6';

export const SCENE_DURATIONS: Record<string, number> = {
  intro: 6000,
  dashboard: 8000,
  gastos: 8000,
  presupuesto: 8000,
  tarjetas: 8000,
  outro: 6000,
};

const SCENE_COMPONENTS: Record<string, React.ComponentType> = {
  intro:       Scene1,
  dashboard:   Scene2,
  gastos:      Scene3,
  presupuesto: Scene4,
  tarjetas:    Scene5,
  outro:       Scene6,
};

export default function VideoTemplate({
  durations = SCENE_DURATIONS,
  loop = true,
  onSceneChange,
}: {
  durations?: Record<string, number>;
  loop?: boolean;
  onSceneChange?: (sceneKey: string) => void;
} = {}) {
  const { currentScene, currentSceneKey } = useVideoPlayer({ durations, loop });

  useEffect(() => {
    onSceneChange?.(currentSceneKey);
  }, [currentSceneKey, onSceneChange]);

  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '') as keyof typeof SCENE_DURATIONS;
  const sceneIndex = Object.keys(SCENE_DURATIONS).indexOf(baseSceneKey);
  const SceneComponent = SCENE_COMPONENTS[baseSceneKey];

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#050505] text-white">
      {/* Persistent Background Layer */}
      <div className="absolute inset-0 z-0">
        <motion.div
          className="absolute w-[80vw] h-[80vw] rounded-full opacity-20 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #4F8EF7, transparent 70%)' }}
          animate={{
            x: ['-20%', '30%', '-10%'],
            y: ['-20%', '10%', '-30%'],
            scale: [1, 1.2, 0.9],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute w-[60vw] h-[60vw] rounded-full opacity-15 blur-[100px]"
          style={{ background: 'radial-gradient(circle, #A78BFA, transparent 70%)' }}
          animate={{
            x: ['50%', '10%', '60%'],
            y: ['40%', '-10%', '30%'],
            scale: [0.8, 1.3, 1],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div
          className="absolute inset-0 opacity-[0.04] mix-blend-overlay pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Persistent mid-ground accent — shifts position per scene */}
      <motion.div
        className="absolute w-[2px] h-[40vh] bg-gradient-to-b from-transparent via-[#4F8EF7]/40 to-transparent pointer-events-none"
        animate={{
          left: ['8%', '92%', '15%', '80%', '20%', '88%'][sceneIndex] ?? '8%',
          top: ['10%', '30%', '50%', '20%', '60%', '40%'][sceneIndex] ?? '10%',
          opacity: [0.6, 0.4, 0.5, 0.7, 0.4, 0.6][sceneIndex] ?? 0.5,
        }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Foreground Scenes */}
      <AnimatePresence mode="popLayout">
        {SceneComponent && <SceneComponent key={currentSceneKey} />}
      </AnimatePresence>
    </div>
  );
}
