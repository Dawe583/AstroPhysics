import Link from 'next/link';
import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { Moon, Sun, Users, BookOpen, BarChart2, Settings, HelpCircle } from 'lucide-react';

interface SidebarProps {
  onToggleSidebar: () => void;
}

export default function Sidebar({ onToggleSidebar }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', href: '/', Icon: Users, active: pathname === '/' },
    { name: 'Studies', href: '/studies', Icon: BookOpen, active: pathname === '/studies' },
    { name: 'Progress', href: '/progress', Icon: BarChart2, active: pathname === '/progress' },
    { name: 'Projects', href: '/projects', Icon: Settings, active: pathname === '/projects' },
    { name: 'Help', href: '/help', Icon: HelpCircle, active: pathname === '/help' },
  ];

  return (
    <motion.aside
      initial={{ x: '-100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="flex flex-col h-full p-6 space-y-4"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold gradient-text">AstroPhysics</h2>
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
          aria-label="Close sidebar"
        >
          <motion.span
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Moon className="h-5 w-5" />
          </motion.span>
        </button>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors duration-200 ${
              item.active
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            <motion.span
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
              className={`h-4 w-4 ${item.active ? 'text-white' : ''}`}
            >
              <item.Icon />
            </motion.span>
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Version 1.0.0
        </p>
      </div>
    </motion.aside>
  );
}
