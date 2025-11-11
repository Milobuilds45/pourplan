import React, { useState } from 'react';
import { X } from 'lucide-react';

interface LoginModalProps {
  onLogin: (barName: string) => void;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onLogin, onClose }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onLogin(name.trim());
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm"
      aria-modal="true"
      role="dialog"
    >
      <div className="bg-neon-panel border border-neon-border rounded-xl shadow-xl p-8 w-full max-w-md m-4 relative">
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-neon-muted hover:text-white transition-colors"
          aria-label="Close login modal"
        >
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-bold text-neon-cyan mb-2">Welcome to The Pour Plan</h2>
        <p className="text-neon-muted mb-6">Enter your bar's name to create or load your profile.</p>
        
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="barName" className="block text-sm font-medium text-neon-muted mb-2">
                Bar Name
              </label>
              <input
                type="text"
                id="barName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., The Tipsy Turtle"
                className="w-full bg-black/50 border border-neon-border rounded-lg px-3 py-2 text-neon-text focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan transition"
                required
              />
            </div>
            <button
              type="submit"
              disabled={!name.trim()}
              className="w-full flex justify-center items-center gap-2 bg-neon-cyan text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 hover:shadow-glow-cyan-lg disabled:bg-neon-border/50 disabled:text-neon-muted disabled:cursor-not-allowed disabled:shadow-none"
            >
              Login / Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};