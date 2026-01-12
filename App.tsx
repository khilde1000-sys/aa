
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Trash2, Save, X, Sparkles, Moon, Sun, Zap } from 'lucide-react';
import { Category, MenuItem } from './types';
import AddItemModal from './components/AddItemModal';
import MenuCard from './components/MenuCard';

const App: React.FC = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>(Category.ALL);
  const [isSaved, setIsSaved] = useState(true);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('meta_play_theme') === 'dark');

  // تحميل البيانات عند فتح التطبيق لأول مرة
  useEffect(() => {
    const savedItems = localStorage.getItem('meta_play_items');
    if (savedItems) {
      try { 
        setItems(JSON.parse(savedItems)); 
      } catch (e) { 
        console.error("خطأ في تحميل البيانات:", e); 
      }
    }
  }, []);

  // الحفظ التلقائي: كلما تغيرت قائمة الأكلات، يتم حفظها فوراً في الذاكرة
  useEffect(() => {
    if (items.length > 0 || localStorage.getItem('meta_play_items')) {
      localStorage.setItem('meta_play_items', JSON.stringify(items));
      setIsSaved(true);
    }
  }, [items]);

  useEffect(() => {
    localStorage.setItem('meta_play_theme', darkMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === Category.ALL || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchQuery, selectedCategory]);

  const handleAddItem = (newItem: Omit<MenuItem, 'id' | 'createdAt'>) => {
    const itemWithId: MenuItem = {
      ...newItem,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now()
    };
    setItems(prev => [...prev, itemWithId]);
    // تم إزالة setIsSaved(false) لأن الحفظ الآن تلقائي
  };

  const handleDeleteItem = (id: string) => {
    if (confirm('هل تريد حذف هذه الوجبة؟')) {
      setItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleManualSaveFeedback = () => {
    // الزر الآن يعمل كـ "تأكيد" للمستخدم أن كل شيء محفوظ
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-8 left-1/2 -translate-x-1/2 bg-cyber-pink text-white px-10 py-4 rounded-full shadow-2xl z-50 font-black animate-bounce neon-glow-pink';
    toast.innerText = '✅ جميع البيانات محفوظة ومؤمنة';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-cyber-light dark:bg-cyber-dark transition-colors duration-500">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 p-2 rounded-xl">
              <Zap size={24} className="text-cyber-cyan fill-cyber-cyan" />
            </div>
            <div>
              <h1 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                Meta <span className="text-cyber-pink">Play</span>
              </h1>
              <span className="text-[10px] font-bold text-slate-400 dark:text-cyber-cyan uppercase tracking-widest leading-none block">المنيو الذكي</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-cyber-cyan hover:scale-105 transition-all"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button 
              onClick={handleManualSaveFeedback}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-black text-xs transition-all bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-cyber-cyan shadow-sm hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <Save size={16} />
              <span className="hidden md:inline">حفظ البيانات</span>
            </button>
            
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-slate-900 dark:bg-cyber-cyan text-white dark:text-slate-900 px-5 py-2.5 rounded-xl font-black text-xs shadow-lg transition-all"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">إضافة وجبة</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <div className="mb-10 space-y-6">
          <div className="relative group max-w-2xl mx-auto">
            <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="ابحث في قائمة Meta Play..."
              className="w-full pr-14 pl-6 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-2xl shadow-sm focus:border-cyber-pink outline-none transition-all font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {Object.values(Category).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-2 rounded-xl text-xs font-black transition-all border-2 ${
                  selectedCategory === cat 
                  ? 'bg-cyber-pink border-cyber-pink text-white shadow-md' 
                  : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map(item => (
              <MenuCard key={item.id} item={item} onDelete={handleDeleteItem} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white dark:bg-slate-900 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
            <Sparkles size={60} className="text-cyber-cyan mx-auto mb-6 opacity-20" />
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2 uppercase">القائمة فارغة</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 font-bold">ابدأ بإضافة الوجبات الآن.</p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-cyber-pink text-white px-10 py-4 rounded-xl hover:bg-pink-600 transition-all font-black"
            >
              إضافة وجبة الآن 🚀
            </button>
          </div>
        )}
      </main>

      <footer className="py-10 text-center border-t border-slate-200 dark:border-slate-800 mt-10">
        <p className="text-slate-400 dark:text-slate-600 text-[10px] font-black uppercase tracking-widest">
          Meta Play Digital Menu © {new Date().getFullYear()}
        </p>
      </footer>

      {isModalOpen && (
        <AddItemModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAdd={handleAddItem} />
      )}
    </div>
  );
};

export default App;
