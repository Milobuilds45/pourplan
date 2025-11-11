import React, { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { drinkTypes } from '../utils/constants';

interface ExcludeCategorySelectorProps {
  selectedTypes: string[];
  onChange: (types: string[]) => void;
}

export const ExcludeCategorySelector: React.FC<ExcludeCategorySelectorProps> = ({ selectedTypes, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = (style: string) => {
    const newSelection = selectedTypes.includes(style)
      ? selectedTypes.filter(s => s !== style)
      : [...selectedTypes, style];
    onChange(newSelection);
  };

  const getButtonText = () => {
    if (selectedTypes.length === 0) return "Select types to exclude...";
    if (selectedTypes.length === 1) return selectedTypes[0];
    return `${selectedTypes.length} types excluded`;
  };


  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-black/50 border border-neon-border rounded-lg px-3 py-2 text-left text-neon-text focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan transition flex items-center justify-between"
      >
        <span className="truncate">{getButtonText()}</span>
        <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-20 w-full mt-1 bg-neon-panel border border-neon-border rounded-md shadow-lg max-h-60 overflow-y-auto">
          <ul className="py-1">
            {drinkTypes.map((type) => (
              <li
                key={type}
                onClick={() => handleToggle(type)}
                className="px-3 py-2 text-sm text-neon-muted cursor-pointer hover:bg-neon-cyan/10 hover:text-neon-text flex items-center justify-between"
              >
                <span>{type}</span>
                {selectedTypes.includes(type) && <Check size={16} className="text-neon-cyan" />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};