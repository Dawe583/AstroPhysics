import { motion } from 'framer-motion';
import { FileText, Plus, Search } from 'lucide-react';
import { useState } from 'react';

export default function ResearchNotes() {
  const [notes, setNotes] = useState<Array<{ id: number; title: string; content: string; date: string }>>([
    { id: 1, title: 'Pozorování proměnných hvězd', content: 'Analýza dat z CCD kamer pro detekci periodických změn jasu.', date: '2026-09-01' },
    { id: 2, title: 'Simulace akrečních disků', content: 'SPH simulace materiálu padajícího na černou díru.', date: '2026-08-28' },
    { id: 3, title: 'Spektrální klasifikace hvězd', content: 'Klasifikace hvězd podle jejich spekter pomocí MKK systému.', date: '2026-08-25' },
  ]);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        <motion.FileText
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.8 }}
          className="h-5 w-5 text-indigo-500"
        />
        <span className="text-xl font-semibold">Výzkumné poznámky</span>
      </motion.h2>

      <div className="mb-4">
        <div className="relative">
          <motion.Search
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.8 }}
            className="absolute left-3 top-3 h-4 w-4 text-gray-400"
          />
          <input
            type="text"
            placeholder="Hledat poznámky..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 pr-4 py-2 w-full bg-transparent border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {filteredNotes.length > 0 ? (
        <div className="space-y-3">
          {filteredNotes.map((note) => (
            <motion.div
              key={note.id}
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.3, delay: note.id * 0.05 }}
              className="p-3 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
            >
              <h4 className="font-medium">{note.title}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1 line-clamp-2">{note.content}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">{note.date}</p>
            </motion.div>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500 dark:text-gray-400 py-4">Žádné poznámky nenalezeny</p>
      )}

      <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={() => {
            const newNote = {
              id: Date.now(),
              title: `Nová poznámka ${notes.length + 1}`,
              content: 'Zadejte obsah poznámky...',
              date: new Date().toISOString().split('T')[0],
            };
            setNotes([...notes, newNote]);
          }}
          className="w-flex items-center justify-center px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded hover:from-purple-600 hover:to-pink-600 transition-colors"
        >
          <motion.Plus
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.8 }}
            className="mr-2 h-4 w-4"
          />
          Přidat poznámku
        </button>
      </div>
    </motion.div>
  );
}
