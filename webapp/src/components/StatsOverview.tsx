import { motion } from 'framer-motion';
import { TrendingUp, Activity, Users, Clock } from 'lucide-react';

export default function StatsOverview() {
  const stats = [
    { label: 'Study Hours', value: '124', icon: Activity, color: 'text-blue-500' },
    { label: 'Projects Completed', value: '3', icon: TrendingUp, color: 'text-green-500' },
    { label: 'Research Notes', value: '28', icon: Users, color: 'text-purple-500' },
    { label: 'Days Streak', value: '17', icon: Clock, color: 'text-orange-500' },
  ];

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="neumorphic p-6 text-center"
        >
          <motion.span
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.8 }}
            className={`h-6 w-6 ${stat.color} inline-block mb-3`}
          >
            <stat.icon />
          </motion.span>
          <h3 className="text-lg font-semibold">{stat.value}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}
