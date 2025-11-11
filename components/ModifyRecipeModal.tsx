import React, { useState } from 'react';
import { X, Wrench } from 'lucide-react';
import { Recipe } from '../types';
import { LoadingSpinner } from './LoadingSpinner';

interface ModifyRecipeModalProps {
  recipe: Recipe;
  onClose: () => void;
  onSubmit: (modificationRequest: string) => Promise<void>;
  isLoading: boolean;
}

export const ModifyRecipeModal: React.FC<ModifyRecipeModalProps> = ({ recipe, onClose, onSubmit, isLoading }) => {
  const [request, setRequest] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (request.trim() && !isLoading) {
      await onSubmit(request.trim());
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm"
      aria-modal="true"
      role="dialog"
    >
      <div className="bg-neon-panel border border-neon-border rounded-xl shadow-xl p-8 w-full max-w-2xl m-4 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neon-muted hover:text-white transition-colors"
          aria-label="Close modification modal"
          disabled={isLoading}
        >
          <X size={24} />
        </button>

        <h2 className="text-2xl font-bold text-neon-cyan mb-2">Modify Drink Recipe</h2>
        <p className="text-neon-muted mb-1">Original Drink: <span className="font-semibold text-neon-text">{recipe.recipeName}</span></p>
        <p className="text-neon-muted mb-6">Describe the changes you'd like to make. The AI will adjust the recipe while trying to adhere to the original constraints.</p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="modificationRequest" className="block text-sm font-medium text-neon-muted mb-2">
                Modification Request
              </label>
              <textarea
                id="modificationRequest"
                rows={4}
                value={request}
                onChange={(e) => setRequest(e.target.value)}
                placeholder="e.g., 'Swap the gin for a spicy tequila', 'Make this non-alcoholic', 'Add a smoky element'"
                className="w-full bg-black/50 border border-neon-border rounded-lg px-3 py-2 text-neon-text focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan transition"
                required
                disabled={isLoading}
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={!request.trim() || isLoading}
              className="w-full flex justify-center items-center gap-2 bg-neon-cyan text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 hover:shadow-glow-cyan-lg disabled:bg-neon-border/50 disabled:text-neon-muted disabled:cursor-not-allowed disabled:shadow-none"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner />
                  Updating Drink...
                </>
              ) : (
                <>
                  <Wrench size={18} />
                  Submit Modification
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};