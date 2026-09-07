import { motion } from 'framer-motion';
import { Folder, PlayCircle, CheckCircle, Settings } from 'lucide-react';
import { useState } from 'react';

export default function ProjectManager() {
  const [projects, setProjects] = useState<Array<{ id: string; name: string; status: 'planned' | 'active' | 'completed'; description: string }>>([
    { id: '01', name: 'Physics Foundations', status: 'planned', description: 'Jednotky, numerika, ODE, Monte Carlo a první astrodata.' },
    { id: '02', name: 'Orbital Mechanics', status: 'planned', description: 'Keplerovy orbity a integrátory.' },
    { id: '03', name: 'Astrodata', status: 'planned', description: 'Světelná křivka nebo spektrum.' },
    { id: '04', name: 'Stellar Evolution', status: 'planned', description: 'Modelování hvězdného života a smrti.' },
    { id: '05', name: 'Cosmology', status: 'planned', description: 'Velký třesk, temná hmota a energie.' },
  ]);

  const updateStatus = (id: string, status: 'planned' | 'active' | 'completed') => {
    setProjects(projects.map(p => (p.id === id ? { ...p, status } : p)));
  };

  const statusColors = {
    planned: 'text-gray-500 dark:text-gray-400',
    active: 'text-blue-500',
    completed: 'text-green-500',
  };

  const statusLabels = {
    planned: 'Plánováno',
    active: 'Aktivní',
    completed: 'Dokončeno',
  };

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
        <Folder className="h-5 w-5 text-purple-500" />
        <span className="text-xl font-semibold">Projektové fronty</span>
      </motion.h2>

      <div className="space-y-3">
        {projects.map((project) => (
          <motion.div
            key={project.id}
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.3, delay: project.id.charCodeAt(0) * 0.01 }}
            className="p-4 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <div className="flex items-start space-x-3">
              {project.status === 'planned' ? (
                <motion.PlayCircle
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.8 }}
                  className={`h-5 w-5 ${statusColors.planned}`}
                />
              ) : project.status === 'active' ? (
                <motion.Settings
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.8 }}
                  className={`h-5 w-5 ${statusColors.active}`}
                />
              ) : (
                <motion.CheckCircle
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.8 }}
                  className={`h-5 w-5 ${statusColors.completed}`}
                />
              )}
              <div className="flex-1">
                <h4 className="font-medium">{project.name}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{project.description}</p>
                <div className="flex items-center space-x-2 text-xs">
                  <span className={`px-2 py-0.5 rounded ${project.status === 'planned' ? 'bg-gray-200 dark:bg-gray-700' : project.status === 'active' ? 'bg-blue-100 dark:bg-blue-900' : 'bg-green-100 dark:bg-green-900'} ${project.status === 'planned' ? 'text-gray-600 dark:text-gray-300' : project.status === 'active' ? 'text-blue-800 dark:text-blue-200' : 'text-green-800 dark:text-green-200'}`}>
                    {statusLabels[project.status]}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => updateStatus(project.id, 'planned')}
                className="px-2 py-1 text-xs rounded hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
              >
                Plánováno
              </button>
              <button
                onClick={() => updateStatus(project.id, 'active')}
                className="px-2 py-1 text-xs rounded hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
              >
                Aktivní
              </button>
              <button
                onClick={() => updateStatus(project.id, 'completed')}
                className="px-2 py-1 text-xs rounded hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
              >
                Dokončeno
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
