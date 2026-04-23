import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Brain, Code, LineChart, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function Landing() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.2 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden selection:bg-primary/30">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[150px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navbar */}
        <header className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-primary" />
            <span className="text-2xl font-bold font-display bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-primary">
              QuickLearn AI
            </span>
          </div>
          <div className="flex space-x-4">
            <Link to="/login">
              <Button variant="ghost" className="hidden md:inline-flex">Sign In</Button>
            </Link>
            <Link to="/login">
              <Button className="rounded-full shadow-lg shadow-primary/20">Get Started</Button>
            </Link>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex-1 container mx-auto px-6 flex flex-col items-center justify-center text-center mt-20 md:mt-32 mb-20">
          <motion.div 
            variants={containerVariants} 
            initial="hidden" 
            animate="visible"
            className="max-w-4xl"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 mb-8 backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary-foreground/80">AI-Powered Education V2.0</span>
            </motion.div>
            
            <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold font-display tracking-tight mb-8 leading-tight">
              Learn Smarter with <br className="hidden md:block"/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Personalized AI</span>
            </motion.h1>
            
            <motion.p variants={itemVariants} className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Experience the next generation of online learning. Our AI engine adapts to your unique pace, curating perfect courses to accelerate your mastery.
            </motion.p>
            
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link to="/login">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full w-full sm:w-auto neon-glow">
                  Start Learning Free
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="glass" size="lg" className="h-14 px-8 text-lg rounded-full w-full sm:w-auto hidden sm:inline-flex">
                  Explore Courses
                </Button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Features Grid */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-32"
          >
            {[
               { icon: Brain, title: "AI Recommendations", desc: "Neuro-adaptive learning paths styled just for you." },
               { icon: Code, title: "Interactive Coding", desc: "Write, test, and debug code right inside the browser." },
               { icon: LineChart, title: "Real-time Analytics", desc: "Track performance nuances with beautiful visualizations." }
            ].map((feat, i) => (
              <div key={i} className="glass-card p-8 rounded-2xl flex flex-col items-start hover:bg-white/10 transition-colors border-white/5">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-6">
                  <feat.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feat.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </motion.div>
        </main>
        
        {/* Footer */}
        <footer className="py-8 text-center text-muted-foreground border-t border-white/10 glass">
           <p className="text-sm">© 2026 QuickLearn AI Platform. Designed with passion.</p>
        </footer>
      </div>
    </div>
  );
}
