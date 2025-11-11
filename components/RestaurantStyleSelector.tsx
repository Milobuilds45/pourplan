import React, { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

const barStyles = [
    "Brewery / Taproom",
    "Brunch Spot / Daytime Cafe",
    "Casual Dining Bar",
    "Cocktail Lounge / Speakeasy",
    "Dive Bar",
    "Gastropub",
    "Hotel Bar",
    "Neighborhood Bar",
    "Nightclub",
    "Pub (British/Irish)",
    "Restaurant Bar",
    "Sports Bar",
    "Tiki Bar",
    "Whiskey Bar",
    "Wine Bar",
];

interface RestaurantStyleSelectorProps {
  selectedStyles: string[];
  onChange: (styles: string[]) => void;
}

export const RestaurantStyleSelector: React.FC<RestaurantStyleSelectorProps> = ({ selectedStyles, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = (style: string) => {
    const newSelection = selectedStyles.includes(style)
      ? selectedStyles.filter(s => s !== style)
      : [...selectedStyles, style];
    onChange(newSelection);
  };

  const getButtonText = () => {
    if (selectedStyles.length === 0) return "Select bar style(s)...";
    if (selectedStyles.length === 1) return selectedStyles[0];
    return `${selectedStyles.length} styles selected`;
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
            {barStyles.map((style) => (
              <li
                key={style}
                onClick={() => handleToggle(style)}
                className="px-3 py-2 text-sm text-neon-muted cursor-pointer hover:bg-neon-cyan/10 hover:text-neon-text flex items-center justify-between"
              >
                <span>{style}</span>
                {selectedStyles.includes(style) && <Check size={16} className="text-neon-cyan" />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};