"use client";
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import StatsOverview from '@/components/StatsOverview';
import ProgressTracker from '@/components/ProgressTracker';
import ProjectManager from '@/components/ProjectManager';
import ResearchNotes from '@/components/ResearchNotes';
import QuickLinks from '@/components/QuickLinks';
import Footer from '@/components/Footer';

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`min-h-screen bg-gradient-to-br from-${theme === 'dark' ? 'gray-900' : 'gray-50'} to-${theme === 'dark' ? 'gray-800' : 'white'} transition-all duration-500`}
    >
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <motion.div
          initial={{ x: isSidebarOpen ? 0 : '-100%' }}
          animate={{ x: isSidebarOpen ? 0 : '-100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={`w-64 ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'} border-r ${theme === 'dark' ? 'border-gray-800' : 'border-gray-200'} flex-shrink-0`}
        >
          <Sidebar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ x: isSidebarOpen ? '64' : 0 }}
          animate={{ x: isSidebarOpen ? '64' : 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={`flex-1 p-6 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'} transition-all duration-500`}
        >
          <Header onToggleTheme={toggleTheme} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
          
          <div className="mt-8 space-y-8">
            {/* Stats Overview */}
            <StatsOverview />
            
            {/* Main Content Grid */}
            <div className="grid gap-6">
              {/* Left Column */}
              <div className="lg:col-span-2 space-y-6">
                <ProgressTracker />
                <ProjectManager />
              </div>
              
              {/* Right Column */}
              <div className="lg:col-span-1 space-y-6">
                <ResearchNotes />
                <QuickLinks />
              </div>
            </div>
          </div>
          
          <Footer />
        </motion.div>
      </div>
    </motion.div>
  );
}
