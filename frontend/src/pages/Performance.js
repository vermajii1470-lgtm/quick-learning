import React from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Brain, Search, Target, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';

const weeklyData = [
  { day: 'Mon', hours: 2.5 },
  { day: 'Tue', hours: 3.8 },
  { day: 'Wed', hours: 1.5 },
  { day: 'Thu', hours: 4.2 },
  { day: 'Fri', hours: 2.0 },
  { day: 'Sat', hours: 5.5 },
  { day: 'Sun', hours: 4.8 },
];

const scoresData = [
  { topic: 'React', score: 85 },
  { topic: 'Python', score: 92 },
  { topic: 'AI Basis', score: 78 },
  { topic: 'Data Structs', score: 88 },
  { topic: 'UI/UX', score: 95 },
];

const generateHeatmapData = () => {
  const data = [];
  for (let i = 0; i < 52; i++) { // 52 weeks
    const week = [];
    for (let j = 0; j < 7; j++) { // 7 days
      week.push(Math.floor(Math.random() * 5)); // 0-4 intensity
    }
    data.push(week);
  }
  return data;
};

const heatmapData = generateHeatmapData();

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

export default function Performance() {
  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight mb-2">Performance Analytics</h1>
        <p className="text-muted-foreground">Deep dive into your learning habits and AI-generated insights.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card glass className="border-white/5 bg-primary/5">
          <CardContent className="p-6">
            <Brain className="w-8 h-8 text-primary mb-4" />
            <p className="text-sm text-muted-foreground">AI Focus Score</p>
            <h3 className="text-3xl font-bold font-display mt-1">92/100</h3>
          </CardContent>
        </Card>
        <Card glass className="border-white/5 bg-blue-500/5">
           <CardContent className="p-6">
            <Target className="w-8 h-8 text-blue-500 mb-4" />
            <p className="text-sm text-muted-foreground">Goals Met</p>
            <h3 className="text-3xl font-bold font-display mt-1">14</h3>
          </CardContent>
        </Card>
        <Card glass className="border-white/5 bg-green-500/5">
           <CardContent className="p-6">
            <Zap className="w-8 h-8 text-green-500 mb-4" />
            <p className="text-sm text-muted-foreground">Consistency</p>
            <h3 className="text-3xl font-bold font-display mt-1">Top 5%</h3>
          </CardContent>
        </Card>
        <Card glass className="border-white/5 bg-purple-500/5">
           <CardContent className="p-6">
            <Search className="w-8 h-8 text-purple-500 mb-4" />
            <p className="text-sm text-muted-foreground">Topics Mastered</p>
            <h3 className="text-3xl font-bold font-display mt-1">8</h3>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={item}>
          <Card glass className="border-white/5 h-full">
            <CardHeader>
              <CardTitle>Time Spent Learning</CardTitle>
              <CardDescription>Your activity over the last 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area type="monotone" dataKey="hours" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorHours)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card glass className="border-white/5 h-full">
            <CardHeader>
              <CardTitle>Quiz Scores by Topic</CardTitle>
              <CardDescription>Average performance across subjects</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={scoresData} layout="vertical" margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
                     <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                     <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                     <YAxis dataKey="topic" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={80} />
                     <Tooltip 
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                     />
                     <Bar dataKey="score" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item} className="lg:col-span-2">
          <Card glass className="border-white/5">
            <CardHeader>
              <CardTitle>Learning Heatmap</CardTitle>
              <CardDescription>A full year of your dedication</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-end mb-2 text-xs text-muted-foreground items-center space-x-2">
                 <span>Less</span>
                 <div className="flex gap-1">
                   <div className="w-3 h-3 rounded-sm bg-white/5"></div>
                   <div className="w-3 h-3 rounded-sm bg-primary/20"></div>
                   <div className="w-3 h-3 rounded-sm bg-primary/40"></div>
                   <div className="w-3 h-3 rounded-sm bg-primary/70"></div>
                   <div className="w-3 h-3 rounded-sm bg-primary border border-primary-foreground/20"></div>
                 </div>
                 <span>More</span>
              </div>
              <div className="w-full overflow-x-auto pb-4 styled-scrollbar">
                <div className="flex gap-1 min-w-max">
                  {heatmapData.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1">
                      {week.map((day, dIdx) => {
                        let bgClass = "bg-white/5";
                        if (day === 1) bgClass = "bg-primary/20";
                        if (day === 2) bgClass = "bg-primary/40";
                        if (day === 3) bgClass = "bg-primary/70";
                        if (day === 4) bgClass = "bg-primary border border-primary-foreground/20 neon-glow";
                        
                        return (
                          <div 
                            key={dIdx} 
                            className={`w-3 h-3 rounded-sm hover:ring-2 ring-primary/50 cursor-pointer transition-all ${bgClass}`}
                            title={`Activity level: ${day}`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}