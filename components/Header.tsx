import React from 'react';
import { User, LogIn, LogOut } from 'lucide-react';

interface HeaderProps {
  isLoggedIn: boolean;
  restaurantName: string;
  onLoginClick: () => void;
  onLogoutClick: () => void;
}

const Logo = () => (
  <svg width="220" height="32" viewBox="0 0 220 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="The Pour Plan Logo">
    <title>The Pour Plan</title>
    <text 
      x="0" 
      y="25" 
      fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif" 
      fontSize="24" 
      fontWeight="bold" 
      fill="#00E5FF" 
      letterSpacing="0.05em"
    >
      THE POUR PLAN
    </text>
  </svg>
);


export const Header: React.FC<HeaderProps> = ({ isLoggedIn, restaurantName, onLoginClick, onLogoutClick }) => {
  return (
    <header className="bg-neon-bg/60 backdrop-blur-sm border-b border-neon-border sticky top-0 z-30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
             <Logo />
          </div>
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <>
                <div className="flex items-center gap-2 text-sm text-neon-text">
                  <User size={16} className="text-neon-cyan" />
                  <span className="font-medium truncate hidden sm:inline">{restaurantName}</span>
                </div>
                <button
                  onClick={onLogoutClick}
                  className="flex items-center gap-2 text-sm font-medium text-neon-muted hover:text-white transition-colors p-2 rounded-md hover:bg-white/10"
                  aria-label="Logout"
                >
                  <LogOut size={16} />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <button
                onClick={onLoginClick}
                className="flex items-center gap-2 text-sm font-bold bg-neon-cyan text-black py-2 px-4 rounded-lg transition-all duration-300 hover:shadow-glow-cyan-lg"
              >
                <LogIn size={16} />
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};