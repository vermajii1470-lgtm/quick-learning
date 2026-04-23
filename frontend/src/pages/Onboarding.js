import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, User, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import * as api from '../services/api';

export default function Onboarding() {
  const navigate = useNavigate();
  const [role, setRole] = useState(null); // 'student' | 'personal'
  const [lastClass, setLastClass] = useState('');
  const [currentClass, setCurrentClass] = useState('');

  const handleRoleSelection = async (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === 'personal') {
      localStorage.setItem('userRole', 'personal');
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user && user._id) {
          await api.updateUserProfile(user._id, { usageRole: 'personal' });
        }
      } catch (err) { console.error(err); }
      navigate('/chat');
    }
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    if (!lastClass || !currentClass) return;
    
    // Save info locally
    localStorage.setItem('userRole', 'student');
    localStorage.setItem('lastClass', lastClass);
    localStorage.setItem('currentClass', currentClass);
    
    // Push to backend
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user && user._id) {
        await api.updateUserProfile(user._id, { 
          usageRole: 'student',
          lastClass,
          currentClass
        });
      }
    } catch (err) { console.error(err); }

    // Send to aptitude test
    navigate('/aptitude-test');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-blue-900/10 pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl z-10"
      >
        <Card glass neon className="p-4 sm:p-8 border-white/10">
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-3xl font-display">Welcome to QuickLearn AI</CardTitle>
            <CardDescription className="text-lg">How will you be using this platform?</CardDescription>
          </CardHeader>
          
          <CardContent>
            <AnimatePresence mode="wait">
              {!role ? (
                <motion.div 
                  key="role-selection"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                  <button 
                    onClick={() => handleRoleSelection('student')}
                    className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-white/10 bg-white/5 hover:border-primary/50 hover:bg-primary/10 transition-all duration-300 group"
                  >
                    <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <GraduationCap className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold font-display mb-2">Student</h3>
                    <p className="text-sm text-center text-muted-foreground">Take tests, follow curriculums, and get AI guidance based on your class.</p>
                  </button>

                  <button 
                    onClick={() => handleRoleSelection('personal')}
                    className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-white/10 bg-white/5 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all duration-300 group"
                  >
                    <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <User className="w-8 h-8 text-blue-400" />
                    </div>
                    <h3 className="text-xl font-bold font-display mb-2">Personal Use</h3>
                    <p className="text-sm text-center text-muted-foreground">Access our AI search and tutor directly without guided curriculums.</p>
                  </button>
                </motion.div>
              ) : (
                <motion.div 
                  key="student-details"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold font-display">Student Details</h3>
                    <p className="text-muted-foreground text-sm">We'll use this to prepare a quick aptitude test.</p>
                  </div>
                  
                  <form onSubmit={handleStudentSubmit} className="space-y-6 max-w-md mx-auto">
                    <div className="space-y-2">
                       <label className="text-sm font-medium text-foreground">Last Class Passed</label>
                       <Input 
                         required 
                         value={lastClass}
                         onChange={(e) => setLastClass(e.target.value)}
                         placeholder="e.g. 10th Grade, High School, etc." 
                       />
                    </div>
                    
                    <div className="space-y-2">
                       <label className="text-sm font-medium text-foreground">Current Class</label>
                       <Input 
                         required 
                         value={currentClass}
                         onChange={(e) => setCurrentClass(e.target.value)}
                         placeholder="e.g. 11th Grade, College Freshman, etc." 
                       />
                    </div>

                    <div className="pt-4 flex gap-4">
                      <Button type="button" variant="ghost" onClick={() => setRole(null)} className="flex-1">
                        Back
                      </Button>
                      <Button type="submit" className="flex-1 bg-gradient-to-r from-primary to-blue-600">
                        Continue to Test <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
