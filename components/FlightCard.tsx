import React from 'react';
import { Flight } from '../types';
import { GitCommitHorizontal, List, Martini, Bookmark } from 'lucide-react';

interface FlightCardProps {
  flight: Flight;
  onSave?: () => void;
  isSaved?: boolean;
  disabled: boolean;
}

const MiniRecipeCard: React.FC<{ recipe: Flight['recipes'][0] }> = ({ recipe }) => {
    return (
        <div className="bg-neon-bg/50 border border-neon-border/50 rounded-lg p-4">
            <h4 className="font-bold text-neon-cyan">{recipe.recipeName}</h4>
            <p className="text-xs font-semibold uppercase tracking-wider text-neon-violet mt-1">{recipe.drinkType}</p>
            <p className="text-sm text-neon-muted mt-2">{recipe.description}</p>
            
            <div className="mt-4">
                 <h5 className="flex items-center gap-2 text-sm font-semibold text-white mb-2">
                    <List className="h-4 w-4 text-neon-cyan" />
                    Ingredients
                </h5>
                <ul className="space-y-1 pl-2">
                {recipe.ingredients.map((ingredient, index) => (
                    <li key={index} className="text-sm text-neon-muted list-disc marker:text-neon-cyan/50 ml-4">
                    {ingredient}
                    </li>
                ))}
                </ul>
            </div>
             <div className="mt-4">
                 <h5 className="flex items-center gap-2 text-sm font-semibold text-white mb-2">
                    <Martini className="h-4 w-4 text-neon-cyan" />
                    Build
                </h5>
                <ol className="space-y-2 pl-2">
                    {recipe.instructions.map((instruction, index) => (
                    <li key={index} className="text-sm text-neon-muted flex">
                        <span className="mr-2 font-bold text-neon-cyan/80">{index + 1}.</span>
                        <span>{instruction}</span>
                    </li>
                    ))}
                </ol>
            </div>
        </div>
    );
};


export const FlightCard: React.FC<FlightCardProps> = ({ flight, onSave, isSaved, disabled }) => {
  return (
    <div className="bg-neon-panel border border-neon-border rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:border-neon-cyan/50 hover:shadow-glow-cyan">
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="bg-neon-cyan/10 p-3 rounded-lg flex-shrink-0">
            <GitCommitHorizontal className="h-6 w-6 text-neon-cyan" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-neon-cyan">{flight.flightName}</h3>
            <p className="text-neon-muted mt-2 max-w-2xl">{flight.flightDescription}</p>
          </div>
        </div>
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {flight.recipes.map((recipe, index) => (
                <MiniRecipeCard key={index} recipe={recipe} />
            ))}
        </div>

        {onSave && (
            <div className="mt-6 border-t border-neon-border pt-4 flex justify-end gap-3">
                <button
                onClick={onSave}
                disabled={disabled || isSaved}
                className="flex items-center gap-2 text-sm font-bold bg-neon-border/50 text-neon-cyan py-2 px-4 rounded-lg hover:bg-neon-border transition-colors disabled:bg-neon-border/20 disabled:text-neon-muted disabled:cursor-not-allowed"
                >
                <Bookmark size={16} />
                {isSaved ? 'Flight Saved' : 'Save Flight'}
                </button>
            </div>
        )}
      </div>
    </div>
  );
};
