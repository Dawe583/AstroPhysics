import { motion } from 'framer-motion';
import { Menu, Sun } from 'lucide-react';

interface HeaderProps {
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
}

export default function Header({ onToggleTheme, onToggleSidebar }: HeaderProps) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex items-center justify-between mb-8"
    >
      <div className="flex items-center space-x-4">
        <motion.div
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <h1 className="text-3xl font-bold gradient-text">
            AstroPhysics
          </h1>
        </motion.div>
        <p className="text-sm opacity-70">Study & Research Dashboard</p>
      </div>
      
      <div className="flex items-center space-x-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
          aria-label="Toggle sidebar"
        >
          <motion.span
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Menu className="h-5 w-5" />
          </motion.span>
        </button>
        
        <button
          onClick={onToggleTheme}
          className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
          aria-label="Toggle theme"
        >
          <motion.span
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Sun className="h-5 w-5" />
          </motion.span>
        </button>
      </div>
    </motion.header>
  );
}
