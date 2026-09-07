import { motion } from 'framer-motion';
import { GitBranch, Link, X, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <motion.footer
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700"
    >
      <div className="text-center text-sm text-gray-500 dark:text-gray-400 space-y-3">
        <p>
          &copy; {new Date().getFullYear()} AstroPhysics Dashboard. Všechna práva vyhrazena.
        </p>
        <div className="flex justify-center space-x-4">
          <a href="https://github.com/Dawe583/AstroPhysics" target="_blank" rel="noopener noreferrer" className="hover:text-purple-500 transition-colors">
            <motion.span whileHover={{ scale: 1.2 }}><GitBranch className="h-5 w-5" /></motion.span>
          </a>
          <a href="#" className="hover:text-purple-500 transition-colors">
            <motion.span whileHover={{ scale: 1.2 }}><Link className="h-5 w-5" /></motion.span>
          </a>
          <a href="#" className="hover:text-purple-500 transition-colors">
            <motion.span whileHover={{ scale: 1.2 }}><X className="h-5 w-5" /></motion.span>
          </a>
          <a href="mailto:dawe583@example.com" className="hover:text-purple-500 transition-colors">
            <motion.span whileHover={{ scale: 1.2 }}><Mail className="h-5 w-5" /></motion.span>
          </a>
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-300">
          Vytvořeno s ♥ pro astrofyzikální výzkum
        </p>
      </div>
    </motion.footer>
  );
}
