import React, { useState } from 'react';
import { Check, ChevronDown, Wrench } from 'lucide-react';

const barTools = [
    "Cocktail Shaker (Boston)",
    "Cocktail Shaker (Cobbler)",
    "Jigger",
    "Bar Spoon",
    "Hawthorne Strainer",
    "Julep Strainer",
    "Fine Mesh Strainer",
    "Muddler",
    "Citrus Press/Juicer",
    "Mixing Glass",
    "Blender",
    "Ice Machine / Ice Well",
    "Ice Pick / Hammer",
    "Peeler / Channel Knife",
    "Atomizer / Spray Bottle",
    "Smoking Gun / Cloche",
    "Whipping Siphon (for foams)",
    "Carbonation System (e.g., SodaStream)"
];


interface EquipmentSelectorProps {
  selectedEquipment: string[];
  onChange: (selected: string[]) => void;
}

export const EquipmentSelector: React.FC<EquipmentSelectorProps> = ({ selectedEquipment, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = (equipment: string) => {
    const currentIndex = selectedEquipment.indexOf(equipment);
    const newSelected = [...selectedEquipment];

    if (currentIndex === -1) {
      newSelected.push(equipment);
    } else {
      newSelected.splice(currentIndex, 1);
    }
    onChange(newSelected);
  };

  const getButtonText = () => {
    if (selectedEquipment.length === 0) {
        return "Select bar tools...";
    }
    if (selectedEquipment.length === 1) {
        return selectedEquipment[0];
    }
    return `${selectedEquipment.length} tools selected`;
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
        <div className="absolute z-10 w-full mt-1 bg-neon-panel border border-neon-border rounded-md shadow-lg max-h-60 overflow-y-auto">
          <ul className="py-1">
            {barTools.map((equipment) => (
              <li
                key={equipment}
                onClick={() => handleToggle(equipment)}
                className="px-3 py-2 text-sm text-neon-muted cursor-pointer hover:bg-neon-cyan/10 hover:text-neon-text flex items-center justify-between"
              >
                <span>{equipment}</span>
                {selectedEquipment.includes(equipment) && <Check size={16} className="text-neon-cyan" />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};