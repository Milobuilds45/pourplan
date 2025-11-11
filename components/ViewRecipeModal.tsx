import React from 'react';
import { X } from 'lucide-react';
import { Recipe } from '../types';
import { RecipeCard } from './RecipeCard';

interface ViewRecipeModalProps {
  recipe: Recipe;
  onClose: () => void;
}

export const ViewRecipeModal: React.FC<ViewRecipeModalProps> = ({ recipe, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm"
      aria-modal="true"
      role="dialog"
      onClick={onClose} // Close on backdrop click
    >
      <div
        className="bg-neon-bg border border-neon-border rounded-lg shadow-xl w-full max-w-4xl m-4 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neon-muted hover:text-white transition-colors z-10"
          aria-label="Close recipe view modal"
        >
          <X size={24} />
        </button>
        <div className="p-4">
            <RecipeCard recipe={recipe} disabled={false} />
        </div>
      </div>
    </div>
  );
};