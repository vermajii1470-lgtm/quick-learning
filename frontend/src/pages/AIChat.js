import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Image, Grid, Microscope, Terminal, Folder, MessageSquare, Mic, AudioWaveform } from 'lucide-react';
import * as api from '../services/api';

export default function AIChat() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [userName, setUserName] = useState('User');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.name) {
      setUserName(user.name.split(' ')[0]);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    setResponse('');
    try {
      const { data } = await api.askAITutor({ message: query });
      setResponse(data.reply);
    } catch (err) {
      setResponse("Sorry, I'm having trouble thinking right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#1e1e1e] text-white overflow-hidden font-sans">
      {/* Sidebar */}
      <div className="w-64 bg-[#1e1e1e] border-r border-[#333] flex flex-col p-3 flex-shrink-0 hidden md:flex">
        <button className="flex items-center space-x-3 w-full p-3 rounded-lg hover:bg-white/5 transition-colors mb-4 text-sm text-gray-200">
           <MessageSquare className="w-4 h-4" />
           <span>New chat</span>
        </button>
        
        <div className="relative mb-6">
           <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
           <input 
             type="text" 
             placeholder="Search chats" 
             className="w-full bg-transparent border-none text-sm text-white pl-9 py-2 focus:ring-0 focus:outline-none placeholder:text-gray-400"
           />
        </div>

        <nav className="space-y-1 flex-1">
           <a href="#" className="flex items-center space-x-3 w-full p-2.5 rounded-lg hover:bg-white/5 transition-colors text-sm text-gray-300">
             <Image className="w-4 h-4" />
             <span>Images</span>
           </a>
           <a href="#" className="flex items-center space-x-3 w-full p-2.5 rounded-lg hover:bg-white/5 transition-colors text-sm text-gray-300">
             <Grid className="w-4 h-4" />
             <span>Apps</span>
           </a>
           <a href="#" className="flex items-center space-x-3 w-full p-2.5 rounded-lg hover:bg-white/5 transition-colors text-sm text-gray-300">
             <Microscope className="w-4 h-4" />
             <span>Deep research</span>
           </a>
           <a href="#" className="flex items-center space-x-3 w-full p-2.5 rounded-lg hover:bg-white/5 transition-colors text-sm text-gray-300">
             <Terminal className="w-4 h-4" />
             <span>Codex</span>
           </a>
           <div className="mt-8 mb-2 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center space-x-2">
             <Folder className="w-3.5 h-3.5" />
             <span>Projects</span>
           </div>
           {/* Empty Projects Space */}
        </nav>
        
        <div className="mt-auto pt-4 border-t border-[#333]">
           <button onClick={() => navigate('/dashboard')} className="flex items-center space-x-3 w-full p-2 rounded-lg hover:bg-white/5 transition-colors text-xs text-gray-400">
             <span>← Back to Dashboard</span>
           </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center relative p-4 bg-[#232323]">
        {!response && !loading ? (
           <motion.div 
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             className="flex flex-col items-center w-full max-w-3xl mb-[15%]"
           >
              <h1 className="text-3xl sm:text-4xl font-medium mb-10 text-center tracking-tight text-white/90 font-display">
                How can I help, {userName}?
              </h1>
              
              <form onSubmit={handleSubmit} className="w-full relative shadow-2xl rounded-2xl bg-[#2e2e2e]/80 border border-white/5 flex items-center p-2 focus-within:bg-[#333] transition-colors">
                <button type="button" className="p-3 text-gray-400 hover:text-white transition-colors">
                  <span className="text-xl leading-none">+</span>
                </button>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask anything"
                  className="flex-1 bg-transparent border-none text-base text-white px-2 py-3 focus:outline-none focus:ring-0 placeholder:text-gray-400"
                />
                <div className="flex items-center space-x-2 mr-2">
                   <button type="button" className="p-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-white/5">
                     <Mic className="w-5 h-5" />
                   </button>
                   <button type="submit" className="p-2 bg-white text-black rounded-full hover:bg-gray-200 transition-colors shadow">
                     <AudioWaveform className="w-4 h-4" />
                   </button>
                </div>
              </form>
           </motion.div>
        ) : (
           <div className="flex-1 w-full max-w-3xl flex flex-col pt-12 pb-24 overflow-y-auto styled-scrollbar">
              {/* User Query Log */}
              <div className="flex justify-end mb-8">
                 <div className="bg-[#2e2e2e] px-5 py-3 rounded-2xl rounded-tr-sm inline-block max-w-[80%] text-[15px] leading-relaxed">
                   {query}
                 </div>
              </div>
              
              {/* AI Response area */}
              <div className="flex items-start mb-8">
                 <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center mr-4 flex-shrink-0">
                    <SparklesIcon className="w-4 h-4 text-black" />
                 </div>
                 <div className="flex-1 prose prose-invert max-w-none text-[15px] leading-relaxed">
                    {loading ? (
                      <div className="flex items-center h-8 space-x-2">
                         <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></div>
                         <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse delay-75"></div>
                         <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse delay-150"></div>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap text-gray-200">{response}</p>
                    )}
                 </div>
              </div>
              
              {/* Reset capability at the bottom */}
              {!loading && (
                 <div className="flex justify-center mt-auto pt-8">
                    <button 
                       onClick={() => { setResponse(''); setQuery(''); }} 
                       className="text-xs text-gray-500 hover:text-white transition-colors flex items-center border border-white/10 px-4 py-2 rounded-full hover:bg-white/5"
                    >
                       <MessageSquare className="w-3 h-3 mr-2" /> Start new chat
                    </button>
                 </div>
              )}
           </div>
        )}
        
        {/* Floating Search Bar if already responded */}
        {(response || loading) && (
           <div className="absolute bottom-6 left-0 right-0 px-4 flex justify-center">
              <form onSubmit={handleSubmit} className="w-full max-w-3xl shadow-2xl rounded-2xl bg-[#2e2e2e] border border-white/5 flex items-center p-2 focus-within:bg-[#333] transition-colors">
                <button type="button" className="p-3 text-gray-400 hover:text-white transition-colors">
                  <span className="text-xl leading-none">+</span>
                </button>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask a follow up..."
                  className="flex-1 bg-transparent border-none text-sm text-white px-2 py-2 focus:outline-none focus:ring-0 placeholder:text-gray-400"
                />
                <div className="flex items-center space-x-2 mr-2">
                   <button type="submit" className="p-2 bg-white text-black rounded-full hover:bg-gray-200 transition-colors shadow">
                     <AudioWaveform className="w-4 h-4" />
                   </button>
                </div>
              </form>
           </div>
        )}
      </div>
    </div>
  );
}

function SparklesIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
