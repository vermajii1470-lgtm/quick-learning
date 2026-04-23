import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Clock, PlayCircle, Star, Sparkles } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent } from '../components/ui/Card';
import * as api from '../services/api';

const MOCK_FALLBACKS = [
  { duration: '12h 30m', rating: 4.9, progress: 45, image: 'bg-gradient-to-br from-indigo-500 to-purple-600' },
  { duration: '8h 15m', rating: 4.8, progress: 80, image: 'bg-gradient-to-br from-cyan-400 to-blue-500' },
  { duration: '20h 45m', rating: 4.7, progress: 10, image: 'bg-gradient-to-br from-pink-500 to-rose-500' },
  { duration: '15h 00m', rating: 4.9, progress: 0,  image: 'bg-gradient-to-br from-emerald-400 to-teal-500' },
  { duration: '25h 00m', rating: 5.0, progress: 0,  image: 'bg-gradient-to-br from-violet-500 to-fuchsia-500' }
];

const categories = ['All', 'AI', 'Web Dev', 'Design', 'Computer Science'];

export default function Courses() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCourses() {
      try {
        const { data } = await api.getCourses();
        // Merge with mock properties since backend only has title/category/difficulty
        const enriched = data.map((c, i) => ({
          ...c,
          id: c._id,
          ...MOCK_FALLBACKS[i % MOCK_FALLBACKS.length]
        }));
        setCourses(enriched);
      } catch (err) {
        console.error("Failed to load courses", err);
      } finally {
        setLoading(false);
      }
    }
    loadCourses();
  }, []);

  const filteredCourses = courses.filter(course => {
    const matchesCategory = activeCategory === 'All' || course.category === activeCategory;
    const matchesSearch = course.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight mb-2">Explore Courses</h1>
          <p className="text-muted-foreground">Discover new skills or continue where you left off.</p>
        </div>
        
        <div className="flex w-full md:w-auto items-center gap-3">
          <Input 
            icon={Search} 
            placeholder="Search courses..." 
            className="w-full md:w-64 bg-background/50 backdrop-blur-md border-white/10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button variant="outline" size="icon" className="shrink-0 border-white/10">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex overflow-x-auto pb-2 gap-2 styled-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 ${
              activeCategory === cat 
                ? 'bg-primary text-primary-foreground shadow-[0_0_15px_rgba(139,92,246,0.3)]' 
                : 'bg-card text-muted-foreground border border-white/5 hover:bg-white/5'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Courses Grid */}
      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredCourses.map((course, index) => (
            <motion.div
              layout
              key={course.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Card glass className="overflow-hidden group h-full flex flex-col border-white/5 hover:border-primary/30 transition-all duration-500">
                {/* Thumbnail Header */}
                <div className={`h-40 w-full relative ${course.image} flex items-center justify-center overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    whileHover={{ scale: 1.1 }}
                    className="z-10 bg-white/20 backdrop-blur-md w-12 h-12 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 cursor-pointer"
                  >
                    <PlayCircle className="w-6 h-6 text-white" />
                  </motion.div>
                  
                  <div className="absolute top-3 left-3 flex gap-2">
                    <Badge glass>{course.category}</Badge>
                    {course.category === 'AI' && (
                      <Badge variant="default" className="bg-primary shadow-[0_0_10px_rgba(139,92,246,0.5)] border-none">
                         <Sparkles className="w-3 h-3 mr-1" /> AI Match
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Content */}
                <CardContent className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg leading-tight line-clamp-2">{course.title}</h3>
                  </div>
                  
                  <div className="flex items-center text-xs text-muted-foreground space-x-4 mb-6 mt-auto pt-4">
                    <span className="flex items-center"><Clock className="w-3 h-3 mr-1"/> {course.duration}</span>
                    <span className="flex items-center"><Star className="w-3 h-3 mr-1 text-yellow-500 fill-yellow-500"/> {course.rating}</span>
                    <span className="capitalize">{course.difficulty}</span>
                  </div>

                  {/* Progress & Actions */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <span>{course.progress === 100 ? 'Completed' : 'Progress'}</span>
                      <span className={course.progress > 0 ? "text-primary" : "text-muted-foreground"}>{course.progress}%</span>
                    </div>
                    <div className="w-full bg-background/50 rounded-full h-1.5 overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${course.progress}%` }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className={`h-full rounded-full ${course.progress === 100 ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-primary shadow-[0_0_10px_rgba(139,92,246,0.5)]'}`}
                      />
                    </div>
                    
                    <Button 
                      className="w-full mt-4" 
                      variant={course.progress === 0 ? "outline" : (course.progress === 100 ? "secondary" : "default")}
                    >
                      {course.progress === 0 ? 'Start Course' : (course.progress === 100 ? 'Review Course' : 'Continue Learning')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {filteredCourses.length === 0 && (
        <div className="text-center py-20 text-muted-foreground">
          <p>No courses found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}