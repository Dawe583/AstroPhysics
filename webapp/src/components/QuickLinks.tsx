import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, Globe, Code, GitBranch, ExternalLink } from 'lucide-react';

export default function QuickLinks() {
  const links = [
    { title: 'Notebooky', href: '/notebooks', icon: BookOpen, description: 'Jupyter notebooky pro výzkum a výuku' },
    { title: 'Dokumentace', href: '/docs', icon: Globe, description: 'Kompletní dokumentace projektu' },
    { title: 'Zdrojový kód', href: '/src', icon: Code, description: 'Implementace modelů a algoritmů' },
    { title: 'GitHub repozitář', href: 'https://github.com/Dawe583/AstroPhysics', icon: GitBranch, description: 'Oficiální repozitář na GitHubu', external: true },
    { title: 'Notion workspace', href: 'https://app.notion.com/p/3d3320c79bf4813d8e2ff065a0185d2c', icon: ExternalLink, description: 'Plánování a organizace výzkumu', external: true },
  ];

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
        <motion.span
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.8 }}
        >
          <BookOpen className="h-5 w-5 text-purple-500" />
        </motion.span>
        <span className="text-xl font-semibold">Rychlé odkazy</span>
      </motion.h2>

      <div className="space-y-3">
        {links.map((link) => (
          <motion.div
            key={link.title}
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.3, delay: link.title.charCodeAt(0) * 0.01 }}
            className="flex items-start space-x-3 p-3 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <motion.span
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
            >
              <link.icon className="h-5 w-5 text-purple-500" />
            </motion.span>
            <div className="flex-1">
              <h4 className="font-medium">{link.title}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">{link.description}</p>
            </div>
            {link.external ? (
              <ExternalLink className="h-4 w-4 text-gray-400 dark:text-gray-500" />
            ) : (
              <Link href={link.href} className="ml-2 text-sm text-purple-500 hover:underline">
                →
              </Link>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
