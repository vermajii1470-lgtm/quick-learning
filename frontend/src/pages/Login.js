import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Lock, User, ArrowRight,
  BookOpen, Eye, EyeOff, CheckCircle2, Zap, Shield, TrendingUp,
  Star, Brain
} from 'lucide-react';
import * as api from '../services/api';

/* ─────────────────── Tiny helpers ─────────────────── */
const cn = (...classes) => classes.filter(Boolean).join(' ');

/* ─────────────────── Animated Orb ─────────────────── */
function Orb({ className, delay = 0, duration = 8 }) {
  return (
    <motion.div
      className={cn('absolute rounded-full pointer-events-none blur-[80px]', className)}
      animate={{ scale: [1, 1.3, 1], opacity: [0.25, 0.55, 0.25] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
    />
  );
}

/* ─────────────────── Floating Particle ─────────────────── */
function Particle({ x, y, size, delay }) {
  return (
    <motion.div
      className="absolute rounded-full bg-violet-400/30 pointer-events-none"
      style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }}
      animate={{ y: [0, -20, 0], opacity: [0, 1, 0] }}
      transition={{ duration: 4 + Math.random() * 3, repeat: Infinity, delay, ease: 'easeInOut' }}
    />
  );
}

/* ─────────────────── Feature Badge ─────────────────── */
function FeatureBadge({ icon: Icon, title, desc, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay }}
      className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/8 transition-all group"
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center group-hover:bg-violet-500/30 transition-colors">
        <Icon className="w-5 h-5 text-violet-400" />
      </div>
      <div>
        <p className="text-sm font-semibold text-white/90">{title}</p>
        <p className="text-xs text-white/50 mt-0.5">{desc}</p>
      </div>
    </motion.div>
  );
}

/* ─────────────────── Social Button ─────────────────── */
function SocialButton({ children, onClick, id }) {
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-2.5 w-full h-11 rounded-xl border border-white/10 bg-white/5 text-sm font-medium text-white/80 hover:bg-white/10 hover:border-white/20 hover:text-white active:scale-[0.98] transition-all duration-200"
    >
      {children}
    </button>
  );
}

/* ─────────────────── Input Field ─────────────────── */
function InputField({ id, label, type = 'text', icon: Icon, placeholder, value, onChange, name, required, hint, autoComplete }) {
  const [showPass, setShowPass] = useState(false);
  const [focused, setFocused] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPass ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-white/80">{label}</label>
        {hint && <span className="text-xs text-violet-400 hover:text-violet-300 cursor-pointer">{hint}</span>}
      </div>
      <div className={cn(
        'relative flex items-center rounded-xl border transition-all duration-200',
        focused
          ? 'border-violet-500/70 bg-violet-500/5 shadow-[0_0_0_3px_rgba(139,92,246,0.15)]'
          : 'border-white/10 bg-white/5 hover:border-white/20'
      )}>
        {Icon && <Icon className="absolute left-3.5 w-4 h-4 text-white/30" />}
        <input
          id={id}
          name={name}
          type={resolvedType}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className={cn(
            'w-full h-11 bg-transparent text-sm text-white placeholder:text-white/25 focus:outline-none',
            Icon ? 'pl-10 pr-4' : 'px-4',
            isPassword && 'pr-11'
          )}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPass(v => !v)}
            className="absolute right-3.5 text-white/30 hover:text-white/60 transition-colors"
          >
            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );
}

/* ─────────────────── Password Strength ─────────────────── */
function PasswordStrength({ password }) {
  if (!password) return null;
  const score = [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter(r => r.test(password)).length;
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-emerald-500'];
  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={cn('h-1 flex-1 rounded-full transition-all duration-300', i < score ? colors[score - 1] : 'bg-white/10')} />
        ))}
      </div>
      {score > 0 && <p className={cn('text-xs', score === 1 ? 'text-red-400' : score === 2 ? 'text-orange-400' : score === 3 ? 'text-yellow-400' : 'text-emerald-400')}>{labels[score - 1]}</p>}
    </div>
  );
}

/* ─────────────────── Main Component ─────────────────── */
export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const navigate = useNavigate();

  // Particles config (stable across renders)
  const particles = useRef(
    Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      delay: i * 0.4,
    }))
  ).current;

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError(null);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    if (!isLogin && !agreedTerms) {
      setError('Please agree to the Terms & Privacy Policy to continue.');
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      if (isLogin) {
        const { data } = await api.loginUser({ email: formData.email, password: formData.password });
        localStorage.setItem('user', JSON.stringify(data));
        setSuccess('Login successful! Redirecting…');
        setTimeout(() => navigate('/onboarding'), 800);
      } else {
        const { data } = await api.registerUser(formData);
        localStorage.setItem('user', JSON.stringify(data));
        setSuccess('Account created! Redirecting…');
        setTimeout(() => navigate('/onboarding'), 800);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(v => !v);
    setError(null);
    setSuccess(null);
    setFormData({ name: '', email: '', password: '' });
    setAgreedTerms(false);
  };

  const features = [
    { icon: Brain, title: 'AI-Powered Learning', desc: 'Personalized paths built just for you', delay: 0.5 },
    { icon: TrendingUp, title: 'Track Progress', desc: 'Real-time analytics & milestones', delay: 0.65 },
    { icon: Shield, title: 'Trusted & Secure', desc: 'Enterprise-grade data protection', delay: 0.8 },
  ];

  const stats = [
    { value: '50K+', label: 'Learners' },
    { value: '200+', label: 'Courses' },
    { value: '4.9', label: 'Rating', icon: Star },
  ];

  return (
    <div className="min-h-screen flex bg-[#070B14] text-white overflow-hidden relative">

      {/* Global ambient gradient */}
      <div className="fixed inset-0 pointer-events-none">
        <Orb className="w-[500px] h-[500px] bg-violet-600/30 top-[-10%] left-[-5%]" delay={0} duration={10} />
        <Orb className="w-[400px] h-[400px] bg-blue-600/20 bottom-[-10%] right-[-5%]" delay={3} duration={12} />
        <Orb className="w-[300px] h-[300px] bg-indigo-500/20 top-[40%] left-[30%]" delay={6} duration={9} />
      </div>

      {/* ── LEFT PANEL ── */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="hidden lg:flex w-[52%] flex-col justify-between p-12 relative overflow-hidden border-r border-white/5"
      >
        {/* Particles */}
        {particles.map((p, i) => <Particle key={i} {...p} />)}

        {/* Grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}
        />

        {/* Logo */}
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold font-display bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">QuickLearn</span>
              <div className="text-[10px] text-violet-400 font-medium tracking-widest uppercase">AI Platform</div>
            </div>
          </motion.div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 space-y-10">
          <div className="space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-medium mb-6">
                <Zap className="w-3 h-3" />
                Next-Gen Learning Platform
              </div>
              <h1 className="text-5xl font-display font-bold leading-[1.1] tracking-tight">
                Learn Smarter.<br />
                <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  Grow Faster.
                </span>
              </h1>
              <p className="text-white/50 text-lg mt-5 leading-relaxed max-w-md">
                Join thousands of learners mastering new skills with AI-curated content and real-time progress tracking.
              </p>
            </motion.div>
          </div>

          {/* Feature Badges */}
          <div className="space-y-3">
            {features.map((f, i) => <FeatureBadge key={i} {...f} />)}
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1 }}
            className="flex items-center gap-8 pt-4"
          >
            {stats.map(({ value, label, icon: SIcon }, i) => (
              <div key={i} className="text-center">
                <div className="flex items-center justify-center gap-1">
                  {SIcon && <SIcon className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
                  <span className="text-2xl font-bold font-display text-white">{value}</span>
                </div>
                <span className="text-xs text-white/40">{label}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Bottom quote */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.2 }}
          className="relative z-10"
        >
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/8">
            <div className="flex -space-x-2">
              {['V', 'J', 'A'].map((l, i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-[#070B14] bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center text-xs font-bold">
                  {l}
                </div>
              ))}
            </div>
            <div>
              <p className="text-xs text-white/70 italic">"QuickLearn gave me the tools to switch careers in 3 months."</p>
              <p className="text-[10px] text-white/30 mt-0.5">— Verified Learner</p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative z-10">
        <div className="w-full max-w-[440px] space-y-6">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold font-display">QuickLearn</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={isLogin ? 'login' : 'register'}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-full"
            >
              {/* Card */}
              <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl shadow-black/40 overflow-hidden">

                {/* Card header gradient strip */}
                <div className="h-1 w-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-500" />

                <div className="p-8 space-y-6">

                  {/* Heading */}
                  <div className="text-center space-y-1">
                    <h2 className="text-2xl font-display font-bold tracking-tight">
                      {isLogin ? 'Welcome back 👋' : 'Create your account'}
                    </h2>
                    <p className="text-sm text-white/45">
                      {isLogin
                        ? 'Sign in to continue your learning journey'
                        : 'Start your AI-powered learning journey today'}
                    </p>
                  </div>

                  {/* Social Login Buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <SocialButton id="btn-google-auth">
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                      Google
                    </SocialButton>
                    <SocialButton id="btn-github-auth">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                      </svg>
                      GitHub
                    </SocialButton>
                  </div>

                  {/* Divider */}
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-px bg-white/10" />
                    <span className="text-xs text-white/30 font-medium">or continue with email</span>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>

                  {/* Form */}
                  <form id="auth-form" onSubmit={handleAuth} className="space-y-4" noValidate>

                    {/* Error / Success alerts */}
                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex items-start gap-2.5 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-sm"
                        >
                          <span className="flex-shrink-0 mt-0.5">⚠️</span>
                          <span>{error}</span>
                        </motion.div>
                      )}
                      {success && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex items-center gap-2.5 p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-sm"
                        >
                          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                          <span>{success}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Name field (register only) */}
                    <AnimatePresence>
                      {!isLogin && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <InputField
                            id="input-name"
                            label="Full Name"
                            name="name"
                            icon={User}
                            placeholder="Jane Doe"
                            value={formData.name}
                            onChange={handleInputChange}
                            required={!isLogin}
                            autoComplete="name"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Email */}
                    <InputField
                      id="input-email"
                      label="Email address"
                      type="email"
                      name="email"
                      icon={Mail}
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      autoComplete="email"
                    />

                    {/* Password */}
                    <div className="space-y-2">
                      <InputField
                        id="input-password"
                        label="Password"
                        type="password"
                        name="password"
                        icon={Lock}
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                        hint={isLogin ? 'Forgot password?' : undefined}
                        autoComplete={isLogin ? 'current-password' : 'new-password'}
                      />
                      {!isLogin && <PasswordStrength password={formData.password} />}
                    </div>

                    {/* Terms (register only) */}
                    <AnimatePresence>
                      {!isLogin && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="flex items-start gap-2.5"
                        >
                          <input
                            id="chk-terms"
                            type="checkbox"
                            checked={agreedTerms}
                            onChange={e => setAgreedTerms(e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded border-white/20 bg-white/5 accent-violet-500 cursor-pointer flex-shrink-0"
                          />
                          <label htmlFor="chk-terms" className="text-xs text-white/45 leading-relaxed cursor-pointer">
                            I agree to the{' '}
                            <a href="#" className="text-violet-400 hover:text-violet-300">Terms of Service</a>
                            {' '}and{' '}
                            <a href="#" className="text-violet-400 hover:text-violet-300">Privacy Policy</a>
                          </label>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Submit */}
                    <button
                      id="btn-submit-auth"
                      type="submit"
                      disabled={loading}
                      className={cn(
                        'relative w-full h-12 rounded-xl font-semibold text-sm text-white transition-all duration-200 overflow-hidden',
                        'bg-gradient-to-r from-violet-600 to-blue-600',
                        'hover:from-violet-500 hover:to-blue-500 hover:shadow-[0_8px_30px_rgba(139,92,246,0.4)]',
                        'active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 group'
                      )}
                    >
                      {/* Shimmer */}
                      {!loading && (
                        <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                      )}

                      <span className="relative flex items-center justify-center gap-2">
                        {loading ? (
                          <>
                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                            </svg>
                            {isLogin ? 'Signing in…' : 'Creating account…'}
                          </>
                        ) : (
                          <>
                            {isLogin ? 'Sign In' : 'Create Account'}
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </span>
                    </button>
                  </form>

                  {/* Switch mode */}
                  <p className="text-center text-sm text-white/40">
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                    <button
                      id="btn-toggle-auth-mode"
                      type="button"
                      onClick={switchMode}
                      className="text-violet-400 hover:text-violet-300 font-semibold transition-colors"
                    >
                      {isLogin ? 'Sign up free' : 'Sign in'}
                    </button>
                  </p>
                </div>
              </div>

              {/* Trust badges */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center justify-center gap-6 mt-5 text-xs text-white/25"
              >
                {['🔒 SSL Secure', '🛡 GDPR Ready', '⚡ 99.9% Uptime'].map((b, i) => (
                  <span key={i} className="flex items-center gap-1">{b}</span>
                ))}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}