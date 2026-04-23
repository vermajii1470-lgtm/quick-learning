import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, AlertCircle, CheckCircle2, ChevronRight, Trophy, ArrowRight, Loader2 } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import * as api from '../services/api';

const MOCK_QUESTIONS = [
  {
    id: 1,
    question: "Which hook should be used for data fetching in a modern React application?",
    options: ["useEffect", "useMemo", "useContext", "useReducer"],
    answer: "useEffect"
  },
  {
    id: 2,
    question: "In Python, which of the following is an immutable data structure?",
    options: ["List", "Dictionary", "Set", "Tuple"],
    answer: "Tuple"
  },
  {
    id: 3,
    question: "What is the primary purpose of a Convolutional Neural Network (CNN)?",
    options: ["Natural Language Processing", "Image Classification", "Time Series Forecasting", "Tabular Data Sorting"],
    answer: "Image Classification"
  }
];

export default function Quiz() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);

  useEffect(() => {
    async function loadQuiz() {
      try {
        const { data } = await api.getQuizzes();
        if (data && data.length > 0) {
          setQuestions(data);
        } else {
          setQuestions(MOCK_QUESTIONS);
        }
      } catch (err) {
        console.error("Failed to load quizzes", err);
        setQuestions(MOCK_QUESTIONS);
      } finally {
        setLoading(false);
      }
    }
    loadQuiz();
  }, []);

  useEffect(() => {
    if (timeLeft > 0 && !showResult && !loading && questions.length > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showResult) {
      handleCompleteQuiz();
    }
  }, [timeLeft, showResult, loading, questions.length]);

  if (loading) {
     return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const handleOptionSelect = (optionStr) => {
    if (isAnswered) return;
    setSelectedOption(optionStr);
    setIsAnswered(true);
    
    if (optionStr === questions[currentQuestion].answer) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      handleCompleteQuiz();
    }
  };

  const handleCompleteQuiz = () => {
    setShowResult(true);
  };

  const progressPercentage = ((currentQuestion + 1) / questions.length) * 100;

  if (showResult) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-md">
          <Card glass className="border-white/10 text-center p-8 neon-glow relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-transparent pointer-events-none" />
            <Trophy className="w-20 h-20 text-yellow-500 mx-auto mb-6" />
            <h2 className="text-3xl font-display font-bold mb-2">Quiz Completed!</h2>
            <p className="text-muted-foreground mb-6">You've successfully finished the assessment.</p>
            
            <div className="flex justify-center items-center space-x-2 mb-8">
              <span className="text-5xl font-bold text-primary">{score}</span>
              <span className="text-2xl text-muted-foreground">/ {questions.length}</span>
            </div>

            <div className="w-full bg-background/50 rounded-full h-3 mb-8 overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${(score / questions.length) * 100}%` }}
                 transition={{ duration: 1, ease: "easeOut" }}
                 className="h-full bg-primary"
               />
            </div>

            <Button onClick={() => window.location.reload()} className="w-full" size="lg">
              Return to Dashboard
            </Button>
          </Card>
        </motion.div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  if (!question) return null;

  return (
    <div className="max-w-3xl mx-auto py-8">
      {/* Header Info */}
      <div className="flex justify-between items-center mb-8 bg-card/50 p-4 rounded-xl border border-white/5 backdrop-blur-sm">
        <div>
          <p className="text-sm text-muted-foreground font-medium mb-1">Question {currentQuestion + 1} of {questions.length}</p>
          <div className="w-48 bg-background rounded-full h-1.5 overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
        
        <div className={`flex items-center px-4 py-2 rounded-lg font-mono font-medium ${timeLeft < 15 ? 'text-red-500 bg-red-500/10 animate-pulse' : 'text-primary bg-primary/10'}`}>
          <Clock className="w-4 h-4 mr-2" />
          00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card glass className="border-white/5">
            <CardContent className="p-8 md:p-12">
              <h2 className="text-2xl md:text-3xl font-display font-medium leading-tight mb-8">
                {question.question}
              </h2>

              <div className="space-y-4">
                {question.options.map((option, index) => {
                  const isSelected = selectedOption === option;
                  const isCorrect = option === question.answer;
                  
                  let optionClass = "bg-background/50 hover:bg-white/5 border-white/10 text-foreground cursor-pointer";
                  
                  if (isAnswered) {
                    if (isCorrect) optionClass = "bg-green-500/20 border-green-500/50 text-green-400 cursor-default";
                    else if (isSelected && !isCorrect) optionClass = "bg-red-500/20 border-red-500/50 text-red-500 cursor-default";
                    else optionClass = "bg-background/20 border-white/5 text-muted-foreground cursor-default opacity-50";
                  } else if (isSelected) {
                    optionClass = "bg-primary/20 border-primary text-primary shadow-[0_0_15px_rgba(139,92,246,0.3)]";
                  }

                  return (
                    <motion.button
                      whileHover={!isAnswered ? { scale: 1.01 } : {}}
                      whileTap={!isAnswered ? { scale: 0.99 } : {}}
                      key={index}
                      onClick={() => handleOptionSelect(option)}
                      disabled={isAnswered}
                      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between ${optionClass}`}
                    >
                      <span className="text-lg">{option}</span>
                      {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                      {isAnswered && isSelected && !isCorrect && <AlertCircle className="w-5 h-5 text-red-500" />}
                    </motion.button>
                  );
                })}
              </div>

              {/* Actions */}
              <div className="mt-10 flex justify-end">
                <Button 
                  onClick={handleNext} 
                  disabled={!isAnswered}
                  size="lg"
                  className={!isAnswered ? 'opacity-50' : 'neon-glow'}
                >
                  {currentQuestion < questions.length - 1 ? 'Next Question' : 'Finish Assessment'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}