import React from 'react';
import { Search, Bell, Menu, User } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

export function Topbar({ toggleSidebar }) {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between h-16 px-4 md:px-6 bg-background/50 backdrop-blur-xl border-b border-white/10">
      <div className="flex items-center flex-1">
        <Button variant="ghost" size="icon" className="md:hidden mr-2" onClick={toggleSidebar}>
          <Menu className="w-5 h-5" />
        </Button>
        
        <div className="hidden max-w-md w-full md:flex">
          <Input 
            icon={Search} 
            type="search" 
            placeholder="Search courses, topics, or ask AI..." 
            className="w-full rounded-full bg-white/5 border-white/10 focus-visible:ring-primary/50 text-foreground"
          />
        </div>
      </div>

      <div className="flex items-center space-x-2 md:space-x-4">
        <Button variant="ghost" size="icon" className="relative hover:bg-white/10 rounded-full">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full animate-pulse blur-[1px]"></span>
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full"></span>
        </Button>
        <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary to-blue-500 p-[2px]">
          <div className="flex items-center justify-center w-full h-full bg-card rounded-full overflow-hidden">
             <User className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>
      </div>
    </header>
  );
}
