import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Sparkles, GraduationCap, BookOpen, AlertTriangle } from 'lucide-react';
import { LearningMode } from '../../types/anatomy';

export const HumanverseLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-purple-600/25 border border-cyan-400/40 shadow-holo">
      <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none">
        <circle cx="20" cy="11" r="4" stroke="#00f0ff" strokeWidth="2" />
        <path
          d="M13 19c0-2.5 3-3.6 7-3.6s7 1.1 7 3.6v6.5l-2.8 9h-2.5L20 27.5 18.3 34.5h-2.5L13 25.5V19z"
          stroke="#60a5fa"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="21" r="1.7" fill="#00f0ff" />
      </svg>
    </div>
    {!compact && (
      <div className="leading-tight">
        <div className="font-display text-base font-bold tracking-wider bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
          HUMANVERSE
        </div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-300/70">
          3D Anatomy Lab
        </div>
      </div>
    )}
  </div>
);

export const HoloCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = '', onClick }) => (
  <div
    onClick={onClick}
    className={`glass-panel holo-border rounded-2xl transition-all duration-300 ${
      onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
    } ${className}`}
  >
    {children}
  </div>
);

export const GlowButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
  }
> = ({ variant = 'primary', size = 'md', className = '', children, ...props }) => {
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  const variants = {
    primary:
      'bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 text-white font-semibold shadow-holo hover:shadow-holo-strong hover:brightness-110 border border-cyan-300/30',
    secondary:
      'bg-cyan-500/10 text-cyan-200 border border-cyan-400/35 hover:bg-cyan-500/20 hover:border-cyan-300/60',
    ghost:
      'bg-slate-800/40 text-slate-200 border border-slate-700/60 hover:bg-slate-700/50 hover:border-cyan-400/35',
  };

  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export const ModeToggle: React.FC<{
  mode: LearningMode;
  onChange: (m: LearningMode) => void;
}> = ({ mode, onChange }) => (
  <div className="inline-flex items-center rounded-xl bg-slate-900/80 border border-cyan-500/25 p-0.5 text-xs">
    <button
      type="button"
      onClick={() => onChange('school')}
      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition ${
        mode === 'school'
          ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 shadow'
          : 'text-slate-300 hover:text-white'
      }`}
    >
      <BookOpen className="h-3.5 w-3.5" />
      <span>School</span>
    </button>
    <button
      type="button"
      onClick={() => onChange('college')}
      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition ${
        mode === 'college'
          ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow'
          : 'text-slate-300 hover:text-white'
      }`}
    >
      <GraduationCap className="h-3.5 w-3.5" />
      <span>College</span>
    </button>
  </div>
);

export const LoadingPulse: React.FC<{ label?: string; progress?: number }> = ({
  label = 'Initializing 3D Anatomy Subsystem...',
  progress,
}) => (
  <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
    <div className="relative h-12 w-12">
      <div className="absolute inset-0 rounded-full border-2 border-cyan-400/20" />
      <div className="absolute inset-0 rounded-full border-t-2 border-cyan-400 animate-spin" />
      <Sparkles className="absolute inset-0 m-auto h-5 w-5 text-cyan-300 animate-pulse" />
    </div>
    <p className="text-xs font-mono tracking-wider text-cyan-200/80 uppercase">{label}</p>
    {typeof progress === 'number' && (
      <div className="w-44 h-1.5 rounded-full bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-300"
          style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
        />
      </div>
    )}
  </div>
);

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode; fallbackLabel?: string }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('HUMANVERSE ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="glass-panel holo-border rounded-2xl p-6 text-center space-y-3">
          <AlertTriangle className="h-8 w-8 text-amber-400 mx-auto" />
          <h3 className="font-display text-base font-semibold text-white">
            {this.props.fallbackLabel || 'Module Recovery Mode'}
          </h3>
          <p className="text-xs text-slate-300 max-w-md mx-auto">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="px-4 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-xs text-cyan-200 hover:bg-cyan-500/30"
          >
            Retry Subsystem
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
