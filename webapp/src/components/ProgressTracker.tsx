import { motion } from 'framer-motion';
import { CheckCircle, Coffee } from 'lucide-react';
import { useState } from 'react';

export default function ProgressTracker() {
  const [weeks, setWeeks] = useState<Array<{ id: number; title: string; completed: boolean }>>([
    { id: 1, title: 'Diagnostika a nástroje', completed: false },
    { id: 2, title: 'Funkce a komplexní čísla', completed: false },
    { id: 3, title: 'Derivace a integrály', completed: false },
    { id: 4, title: 'Lineární algebra', completed: false },
    { id: 5, title: 'ODE a dynamické systémy', completed: false },
    { id: 6, title: 'Pravděpodobnost a nejistoty', completed: false },
    { id: 7, title: 'Newtonova mechanika', completed: false },
    { id: 8, title: 'Lagrange a orbity', completed: false },
    { id: 9, title: 'Elektromagnetismus', completed: false },
    { id: 10, title: 'Termodynamika', completed: false },
    { id: 11, title: 'QM a speciální relativita', completed: false },
    { id: 12, title: 'Astrodata mini-projekt', completed: false },
  ]);

  const toggleWeek = (id: number) => {
    setWeeks(weeks.map(week =>
      week.id === id ? { ...week, completed: !week.completed } : week
    ));
  };

  const completedCount = weeks.filter(w => w.completed).length;
  const progressPercent = (completedCount / weeks.length) * 100;

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="neumorphic p-6"
    >
      <motion.h2
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="mb-4 flex items-center space-x-2"
      >
        <motion.CheckCircle
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.8 }}
          className="h-5 w-5 text-green-500"
        />
        <span className="text-xl font-semibold">12týdenní plán</span>
      </motion.h2>

      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span>Pokrok</span>
          <span>{completedCount}/{weeks.length} týdnů</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-purple-500 to-pink-500 h-2.5 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      <div className="space-y-2">
        {weeks.map((week) => (
          <motion.div
            key={week.id}
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.3, delay: week.id * 0.05 }}
            className="flex items-center space-x-3 p-3 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
            onClick={() => toggleWeek(week.id)}
          >
            {week.completed ? (
              <motion.CheckCircle
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.8 }}
                className="h-4 w-4 text-green-500"
              />
            ) : (
              <motion.Coffee
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.8 }}
                className="h-4 w-4 text-gray-400"
              />
            )}
            <div className="flex-1">
              <h4 className="font-medium">{week.title}</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {week.completed ? 'Dokončeno' : 'Nezahájeno'}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Stav se ukládá lokálně v prohlížeči
        </p>
      </div>
    </motion.div>
  );
}
