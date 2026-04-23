import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, BookOpen, HelpCircle, TrendingUp, Sparkles, Settings } from 'lucide-react';
import { cn } from '../../lib/utils';

const navItems = [
  { name: 'Dashboard', to: '/dashboard', icon: Home },
  { name: 'Courses', to: '/courses', icon: BookOpen },
  { name: 'Quiz', to: '/quiz', icon: HelpCircle },
  { name: 'Recommendations', to: '/recommendations', icon: Sparkles },
  { name: 'Performance', to: '/performance', icon: TrendingUp },
  { name: 'Settings', to: '/settings', icon: Settings },
];

export function Sidebar({ isOpen, setIsOpen }) {
  return (
    <motion.aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex flex-col w-64 bg-card/50 backdrop-blur-3xl border-r border-white/10 text-card-foreground transition-transform duration-300 md:translate-x-0 md:static",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex items-center justify-center h-16 border-b border-white/10">
        <Sparkles className="w-6 h-6 mr-2 text-primary" />
        <h1 className="text-xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-primary">
          QuickLearn AI
        </h1>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 group",
                isActive
                  ? "bg-primary/10 text-primary shadow-[inset_0_0_10px_rgba(139,92,246,0.1)] border border-primary/20"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={cn("w-5 h-5 mr-3 transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")}
                />
                {item.name}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="p-4 bg-gradient-to-r from-primary/10 to-blue-500/10 rounded-xl border border-white/5">
          <p className="text-xs text-muted-foreground mb-2">Pro Plan ends in 14 days</p>
          <button className="w-full py-2 text-xs font-semibold text-white bg-primary rounded-md shadow-[0_0_15px_rgba(139,92,246,0.5)] hover:bg-primary/90 transition-colors">
            Upgrade Plan
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
