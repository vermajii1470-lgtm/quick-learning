import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ChevronRight, Loader2, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import * as api from '../services/api';

export default function AptitudeTest() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);
  
  const lastClass = localStorage.getItem('lastClass') || '10th Grade';

  // Generate quiz based on 'lastClass'
  useEffect(() => {
    async function generateTest() {
      try {
        const { data } = await api.askAITutor({
          message: `Generate exactly 5 easy conceptual multiple-choice aptitude test questions for a student who just passed ${lastClass}. 
Reply ONLY with a valid JSON array, no markdown. 
Format: [{"question":"...","options":["A","B","C","D"],"correctAnswer":0,"explanation":"..."}]`
        });
        
        let parsed;
        try {
           parsed = JSON.parse(data.reply.replace(/```json|```/g, "").trim());
        } catch {
           parsed = [
             { question: "What is 2 + 2?", options: ["3", "4", "5", "6"], correctAnswer: 1, explanation: "Basic math" },
             { question: "Which is a vowel?", options: ["B", "C", "A", "D"], correctAnswer: 2, explanation: "A E I O U are vowels" }
           ];
        }
        setQuestions(parsed);
      } catch (err) {
        console.error(err);
        setQuestions([
          { question: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Madrid"], correctAnswer: 2, explanation: "Paris is France's capital." }
        ]);
      } finally {
        setLoading(false);
      }
    }
    
    generateTest();
  }, [lastClass]);

  const handleSelect = (idx) => {
    setSelectedAnswers({ ...selectedAnswers, [currentQ]: idx });
  };

  const handleNext = async () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      // Calculate score
      let calculatedScore = 0;
      questions.forEach((q, i) => {
        if (selectedAnswers[i] === q.correctAnswer) calculatedScore++;
      });
      setScore(calculatedScore);
      setIsFinished(true);
      
      // Save Score Backend
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user && user._id) {
          await api.updateUserProfile(user._id, { aptitudeScore: calculatedScore });
        }
      } catch (err) { console.error('Failed to save score to DB', err); }
    }
  };

  const handleFinish = () => {
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-white">
         <Loader2 className="w-12 h-12 text-primary animate-spin mb-6" />
         <h2 className="text-2xl font-display font-bold">Generating Your AI Aptitude Test</h2>
         <p className="text-muted-foreground mt-2">Customizing questions for {lastClass} level...</p>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
         <Card glass neon className="max-w-md w-full border-white/10 text-center py-8">
            <CardContent className="flex flex-col items-center">
               <Award className="w-20 h-20 text-yellow-400 mb-4" />
               <h2 className="text-3xl font-bold font-display mb-2">Test Complete!</h2>
               <p className="text-muted-foreground mb-6">You scored {score} out of {questions.length}</p>
               
               <div className="w-full bg-background/50 h-3 rounded-full mb-8 overflow-hidden">
                 <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: `${(score / questions.length) * 100}%` }}
                   className="h-full bg-gradient-to-r from-primary to-blue-500 rounded-full"
                 />
               </div>
               
               <Button onClick={handleFinish} size="lg" className="w-full">
                 Go to Dashboard <ChevronRight className="ml-2 w-4 h-4" />
               </Button>
            </CardContent>
         </Card>
      </div>
    );
  }

  const q = questions[currentQ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-3xl">
        <div className="mb-8 flex items-center justify-between">
           <h2 className="text-2xl font-display font-bold">Conceptual Aptitude Test</h2>
           <span className="text-primary font-medium">Question {currentQ + 1} of {questions.length}</span>
        </div>
        
        <div className="w-full bg-white/5 h-2 rounded-full mb-8 overflow-hidden">
           <motion.div 
             className="h-full bg-primary rounded-full transition-all duration-300" 
             style={{ width: `${((currentQ) / questions.length) * 100}%` }} 
           />
        </div>

        <motion.div
           key={currentQ}
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
           exit={{ opacity: 0, x: -20 }}
        >
          <Card glass className="border-white/10">
            <CardHeader>
              <CardTitle className="text-xl leading-relaxed">{q.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {q.options.map((opt, idx) => (
                <div 
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  className={`p-4 rounded-xl border flex items-center cursor-pointer transition-all duration-200 ${
                    selectedAnswers[currentQ] === idx 
                      ? 'bg-primary/20 border-primary shadow-[0_0_15px_rgba(139,92,246,0.3)]' 
                      : 'bg-background/50 border-white/10 hover:border-white/30 hover:bg-white/5'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-4 flex-shrink-0 ${
                    selectedAnswers[currentQ] === idx ? 'border-primary' : 'border-muted'
                  }`}>
                    {selectedAnswers[currentQ] === idx && <div className="w-3 h-3 bg-primary rounded-full" />}
                  </div>
                  <span className="text-sm font-medium">{opt}</span>
                </div>
              ))}

              <div className="pt-6 flex justify-end">
                <Button 
                  onClick={handleNext} 
                  disabled={selectedAnswers[currentQ] === undefined}
                  className="px-8"
                >
                  {currentQ === questions.length - 1 ? 'Finish Test' : 'Next Question'}
                  <ChevronRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
