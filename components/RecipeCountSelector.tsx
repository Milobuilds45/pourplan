import React from 'react';
import { PlusCircle, Trash2, X } from 'lucide-react';
import { categorizedDrinkTypes } from '../utils/constants';
import { CustomSelect, SelectOptions } from './CustomSelect';

interface RecipeRequest {
  drinkType: string;
  count: number;
}

interface RecipeCountSelectorProps {
  requests: RecipeRequest[];
  onChange: (requests: RecipeRequest[]) => void;
}

export const RecipeCountSelector: React.FC<RecipeCountSelectorProps> = ({ requests, onChange }) => {
  const optionsForSelector: SelectOptions = {
    ...categorizedDrinkTypes,
    'Actions': ['Add Custom...'],
  };

  const handleAddRequest = () => {
    onChange([...requests, { drinkType: 'Cocktail (General)', count: 1 }]);
  };

  const handleRemoveRequest = (index: number) => {
    const newRequests = requests.filter((_, i) => i !== index);
    onChange(newRequests);
  };

  const handleUpdateRequest = (index: number, updatedRequest: RecipeRequest) => {
    const newRequests = [...requests];
    newRequests[index] = updatedRequest;
    onChange(newRequests);
  };

  const handleTypeChange = (index: number, newDrinkType: string) => {
    const request = requests[index];
    if (newDrinkType === 'Add Custom...') {
      handleUpdateRequest(index, { ...request, drinkType: '' });
    } else {
      handleUpdateRequest(index, { ...request, drinkType: newDrinkType });
    }
  };

  const commonInputClasses = "w-full bg-black/50 border border-neon-border rounded-lg px-3 py-2 text-neon-text focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan transition";

  return (
    <div className="space-y-3">
      {requests.map((request, index) => {
        const isPredefined = Object.values(categorizedDrinkTypes).flat().includes(request.drinkType);
        
        return (
            <div key={index} className="flex items-center gap-2">
            {isPredefined ? (
              <div className="flex-grow">
                <CustomSelect
                  value={request.drinkType}
                  onChange={(newValue) => handleTypeChange(index, newValue)}
                  options={optionsForSelector}
                  ariaLabel={`Drink type for request ${index + 1}`}
                />
              </div>
            ) : (
              <div className="flex-grow relative">
                <input
                  type="text"
                  value={request.drinkType}
                  onChange={(e) => handleUpdateRequest(index, { ...request, drinkType: e.target.value })}
                  placeholder="Enter custom drink type"
                  className={`${commonInputClasses} pr-8`}
                  aria-label={`Custom drink type for request ${index + 1}`}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => handleUpdateRequest(index, { ...request, drinkType: 'Cocktail (General)' })}
                  className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-neon-muted hover:text-white transition-colors rounded-full hover:bg-white/10"
                  aria-label="Cancel custom drink type"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            <input
                type="number"
                min="1"
                max="10"
                value={request.count}
                onChange={(e) => handleUpdateRequest(index, { ...request, count: parseInt(e.target.value, 10) || 1 })}
                className="w-20 bg-black/50 border border-neon-border rounded-lg px-3 py-2 text-neon-text focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan transition text-center"
                aria-label={`Number of drinks for ${request.drinkType || 'custom request'}`}
            />
            <button
                type="button"
                onClick={() => handleRemoveRequest(index)}
                className="p-2 text-neon-muted hover:text-red-400 rounded-md hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:text-neon-muted"
                aria-label="Remove drink type"
                disabled={requests.length <= 1}
            >
                <Trash2 size={18} />
            </button>
            </div>
        )
      })}
      <button
        type="button"
        onClick={handleAddRequest}
        className="w-full flex items-center justify-center gap-2 text-sm font-medium text-neon-cyan hover:text-white transition-colors py-2"
      >
        <PlusCircle size={16} />
        Add Drink Type
      </button>
    </div>
  );
};
