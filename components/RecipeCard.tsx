import React from 'react';
import { Recipe } from '../types';
import { BookMarked, List, Martini, Sparkles, Users, Utensils, Clock, Megaphone, Wrench, Bookmark, GlassWater } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
  onModify?: () => void;
  onSave?: () => void;
  isSaved?: boolean;
  disabled: boolean;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onModify, onSave, isSaved, disabled }) => {
  return (
    <div className="bg-neon-panel border border-neon-border rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:border-neon-cyan/50 hover:shadow-glow-cyan">
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="bg-neon-cyan/10 p-3 rounded-lg flex-shrink-0">
            <BookMarked className="h-6 w-6 text-neon-cyan" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-neon-cyan">{recipe.recipeName}</h3>
            {recipe.drinkType && (
              <p className="text-sm font-semibold uppercase tracking-wider text-neon-violet mt-2">{recipe.drinkType}</p>
            )}
            <p className="text-neon-muted mt-2">{recipe.description}</p>
            <div className="flex items-center gap-3 mt-3 text-sm text-neon-cyan/80">
                <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span className="font-medium">{recipe.yield}</span>
                </div>
                {recipe.glassware && (
                    <>
                    <span className="text-neon-border">|</span>
                    <div className="flex items-center gap-2">
                        <GlassWater className="h-4 w-4" />
                        <span className="font-medium">{recipe.glassware}</span>
                    </div>
                    </>
                )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mt-6">
          {/* Ingredients */}
          <div className="md:col-span-2">
            <h4 className="flex items-center gap-2 text-lg font-semibold text-white mb-3">
              <List className="h-5 w-5 text-neon-cyan" />
              Ingredients
            </h4>
            <ul className="space-y-2 pl-4">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index} className="text-neon-muted list-disc marker:text-neon-cyan">
                  {ingredient}
                </li>
              ))}
            </ul>
          </div>

          {/* Prep & Instructions Column */}
          <div className="md:col-span-3 space-y-6">
            {/* Garnish Prep */}
            {recipe.prep && recipe.prep.length > 0 && (
              <div>
                <h4 className="flex items-center gap-2 text-lg font-semibold text-white mb-3">
                  <Utensils className="h-5 w-5 text-neon-muted" />
                  Garnish Prep
                </h4>
                <ul className="space-y-2 pl-4">
                  {recipe.prep.map((step, index) => (
                    <li key={index} className="text-neon-muted list-disc marker:text-neon-muted/50">
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Batching Prep */}
            {recipe.bulkPrep && recipe.bulkPrep.length > 0 && (
              <div>
                <h4 className="flex items-center gap-2 text-lg font-semibold text-white mb-3">
                  <Clock className="h-5 w-5 text-neon-violet" />
                  Batching Prep
                </h4>
                <ul className="space-y-2 pl-4">
                  {recipe.bulkPrep.map((step, index) => (
                    <li key={index} className="text-neon-muted list-disc marker:text-neon-violet">
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Instructions */}
            <div>
              <h4 className="flex items-center gap-2 text-lg font-semibold text-white mb-3">
                <Martini className="h-5 w-5 text-neon-cyan" />
                Build Instructions
              </h4>
              <ol className="space-y-3 pl-4">
                {recipe.instructions.map((instruction, index) => (
                  <li key={index} className="text-neon-muted flex">
                    <span className="mr-3 font-bold text-neon-cyan">{index + 1}.</span>
                    <span>{instruction}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
        
        {recipe.mixologistNotes && (
             <div className="mt-6 border-t border-neon-border pt-4">
                <h4 className="flex items-center gap-2 text-md font-semibold text-white mb-2">
                    <Sparkles className="h-5 w-5 text-neon-violet" />
                    Mixologist's Notes
                </h4>
                <p className="text-neon-muted text-sm italic">{recipe.mixologistNotes}</p>
            </div>
        )}

        {recipe.socialMediaPost && (
             <div className="mt-6 border-t border-neon-border pt-4">
                <h4 className="flex items-center gap-2 text-md font-semibold text-white mb-2">
                    <Megaphone className="h-5 w-5 text-neon-cyan" />
                    Social Media Post
                </h4>
                <p className="text-neon-muted text-sm whitespace-pre-wrap bg-neon-bg p-3 rounded-md border border-neon-border font-mono">{recipe.socialMediaPost}</p>
            </div>
        )}

        {(onSave || onModify) && (
            <div className="mt-6 border-t border-neon-border pt-4 flex justify-end gap-3">
                {onSave && (
                    <button
                    onClick={onSave}
                    disabled={disabled || isSaved}
                    className="flex items-center gap-2 text-sm font-bold bg-neon-border/50 text-neon-cyan py-2 px-4 rounded-lg hover:bg-neon-border transition-colors disabled:bg-neon-border/20 disabled:text-neon-muted disabled:cursor-not-allowed"
                    >
                    <Bookmark size={16} />
                    {isSaved ? 'Saved' : 'Save Drink'}
                    </button>
                )}
                {onModify && (
                    <button
                    onClick={onModify}
                    disabled={disabled}
                    className="flex items-center gap-2 text-sm font-bold bg-neon-border/50 text-neon-muted py-2 px-4 rounded-lg hover:bg-neon-border hover:text-white transition-colors disabled:bg-neon-border/20 disabled:text-neon-muted disabled:cursor-not-allowed"
                    >
                    <Wrench size={16} />
                    Modify Drink
                    </button>
                )}
            </div>
        )}
      </div>
    </div>
  );
};