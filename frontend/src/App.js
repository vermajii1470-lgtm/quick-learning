import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Quiz from './pages/Quiz';
import Performance from './pages/Performance';
import Landing from './pages/Landing';
import Onboarding from './pages/Onboarding';
import AptitudeTest from './pages/AptitudeTest';
import AIChat from './pages/AIChat';
import { AppLayout } from './components/layout/AppLayout';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        
        {/* Independent Protected Routes */}
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/aptitude-test" element={<AptitudeTest />} />
        <Route path="/chat" element={<AIChat />} />
        
        {/* Protected Routes Wrapped in Navigation Sidebar/Topbar */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/recommendations" element={<Dashboard />} /> 
          <Route path="/settings" element={<Dashboard />} />
        </Route>
        
        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;







