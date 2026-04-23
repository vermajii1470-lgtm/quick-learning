import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Target, Clock, Trophy, ArrowUpRight, Flame, Sparkles, Search, MessageSquare, Loader2, Bot } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import * as api from '../services/api';

const performanceData = [
  { name: 'Mon', score: 65, active: 40 },
  { name: 'Tue', score: 78, active: 60 },
  { name: 'Wed', score: 82, active: 55 },
  { name: 'Thu', score: 89, active: 80 },
  { name: 'Fri', score: 85, active: 75 },
  { name: 'Sat', score: 95, active: 90 },
  { name: 'Sun', score: 100, active: 110 },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

export default function Dashboard() {
  const [recommendations, setRecommendations] = useState([]);
  const [user, setUser] = useState(null);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAILoading, setIsAILoading] = useState(false);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem('user'));
    if (savedUser) setUser(savedUser);
    
    async function loadData() {
      try {
        if (savedUser?._id) {
            const { data } = await api.getRecommendations(savedUser._id);
            setRecommendations(data.recommendations || []);
        } else {
            setRecommendations([
              { title: "Advanced React Hooks", time: "45 mins", difficulty: "Intermediate" },
              { title: "Neural Networks Basis", time: "1.5 hours", difficulty: "Advanced" },
              { title: "Python Data Structures", time: "30 mins", difficulty: "Beginner" }
            ]);
        }
      } catch (err) {
        setRecommendations([
          { title: "Advanced React Hooks", time: "45 mins", difficulty: "Intermediate" },
          { title: "Python Data Structures", time: "30 mins", difficulty: "Beginner" }
        ]);
      }
    }
    loadData();
  }, []);

  const handleAIQuery = async (e) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    setIsAILoading(true);
    setAiResponse('');
    try {
      const { data } = await api.askAITutor({ message: aiQuery });
      setAiResponse(data.reply);
    } catch (err) {
      setAiResponse("Oops! I had trouble thinking of an answer. Please try again later.");
    } finally {
      setIsAILoading(false);
    }
  };

  return (
    <motion.div 
      className="space-y-6"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back{user?.name ? `, ${user.name}` : ''}! Here's your learning overview.</p>
        </div>
        <Button className="rounded-full shadow-[0_0_15px_rgba(139,92,246,0.5)]">
          Resume Learning
          <ArrowUpRight className="ml-2 w-4 h-4" />
        </Button>
      </div>

      {/* AI Tutor Search Bar */}
      <motion.div variants={item} className="mb-8 relative z-10">
        <form onSubmit={handleAIQuery} className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-blue-600 rounded-xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex items-center w-full rounded-xl bg-background border border-white/10 overflow-hidden shadow-lg shadow-black/20 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all">
             <div className="pl-4">
               <Sparkles className="w-5 h-5 text-primary animate-pulse" />
             </div>
             <input
               type="text"
               value={aiQuery}
               onChange={(e) => setAiQuery(e.target.value)}
               placeholder="Ask your AI Tutor anything... try 'How do React Hooks work?'"
               className="flex-1 h-12 bg-transparent border-none text-sm text-foreground px-4 focus:outline-none focus:ring-0 placeholder:text-muted-foreground"
             />
             <Button type="submit" size="sm" variant="ghost" className="mr-2 text-primary hover:text-white hover:bg-primary/20 rounded-lg">
                {isAILoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
             </Button>
          </div>
        </form>

        {/* AI Response Drawer */}
        <AnimatePresence>
           {(aiResponse || isAILoading) && (
              <motion.div
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                className="mt-4 overflow-hidden"
              >
                <div className="p-5 rounded-xl border border-primary/20 bg-primary/5 backdrop-blur-md relative overflow-hidden text-sm leading-relaxed">
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <Bot className="w-24 h-24" />
                  </div>
                  <div className="flex gap-3 relative z-10">
                     <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5 border border-primary/30 shadow-[0_0_10px_rgba(139,92,246,0.3)]">
                       <Sparkles className="w-4 h-4 text-primary" />
                     </div>
                     <div className="flex-1 text-white/90">
                       <p className="font-medium text-primary mb-1 text-xs uppercase tracking-wider font-display">AI TUTOR RESPONSE</p>
                       {isAILoading ? (
                          <div className="flex space-x-1 mt-2">
                             <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                             <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                             <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce"></div>
                          </div>
                       ) : (
                          <p className="whitespace-pre-wrap">{aiResponse}</p>
                       )}
                     </div>
                  </div>
                </div>
              </motion.div>
           )}
        </AnimatePresence>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Courses in Progress", value: "4", icon: BookOpen, color: "text-blue-500", bg: "bg-blue-500/10" },
          { title: "Avg. Quiz Score", value: "85%", icon: Target, color: "text-green-500", bg: "bg-green-500/10" },
          { title: "Learning Hours", value: "32.5h", icon: Clock, color: "text-orange-500", bg: "bg-orange-500/10" },
          { title: "Current Streak", value: "12 Days", icon: Flame, color: "text-red-500", bg: "bg-red-500/10", glow: true }
        ].map((stat, i) => (
          <Card key={i} glass className={`border-white/5 hover:bg-white/5 transition-colors ${stat.glow ? 'neon-glow' : ''}`}>
            <CardContent className="p-6 flex items-center space-x-4">
              <div className={`p-4 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <h3 className="text-2xl font-bold font-display">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Chart Section */}
        <motion.div variants={item} className="lg:col-span-2">
          <Card glass className="border-white/5 h-full">
            <CardHeader>
              <CardTitle className="text-lg">Weekly Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    />
                    <Area type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Recommendations */}
        <motion.div variants={item}>
          <Card glass className="border-white/5 h-full relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-[50px] -mt-10 -mr-10 pointer-events-none" />
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Sparkles className="w-5 h-5 mr-2 text-primary" />
                AI Learning Path
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground mb-4">Based on your recent performance, our AI suggests focusing on these topics to improve your score.</p>
              
              {recommendations.map((rec, i) => (
                <div key={i} className="flex flex-col p-3 rounded-lg bg-background/50 border border-white/5 hover:border-primary/50 transition-colors group cursor-pointer gap-2">
                  <div className="flex items-center justify-between">
                     <h4 className="text-sm font-medium group-hover:text-primary transition-colors">{rec.title}</h4>
                     <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                       <ArrowUpRight className="w-4 h-4" />
                     </Button>
                  </div>
                  <span className="text-xs text-muted-foreground">{rec.category || "General"} • {rec.difficulty || 'All Levels'}</span>
                  {rec.reason && <p className="text-xs text-white/50">{rec.reason}</p>}
                </div>
              ))}
              
              <Button className="w-full mt-4" variant="outline">View All Recommendations</Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}