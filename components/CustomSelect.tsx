import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

// Type for options: can be a simple array of strings or grouped options
export type SelectOptions = string[] | { [group: string]: string[] };

interface CustomSelectProps {
  options: SelectOptions;
  value: string;
  onChange: (newValue: string) => void;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  disabled = false,
  ariaLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const displayValue = value || placeholder;

  const renderOptions = () => {
    const renderOption = (option: string, isGrouped: boolean = false) => (
        <li
          key={option}
          onClick={() => handleSelect(option)}
          className={`px-3 py-2 text-sm text-neon-muted cursor-pointer hover:bg-neon-cyan/10 hover:text-neon-text flex items-center justify-between ${isGrouped ? 'pl-5' : ''}`}
          role="option"
          aria-selected={value === option}
        >
          <span>{option}</span>
          {value === option && <Check size={16} className="text-neon-cyan" />}
        </li>
    );

    if (Array.isArray(options)) {
      return options.map(option => renderOption(option));
    } else {
      return Object.entries(options).map(([group, groupOptions]) => (
        <React.Fragment key={group}>
          <li className="px-3 pt-2 pb-1 text-xs font-bold text-neon-cyan uppercase tracking-wider select-none">{group}</li>
          {groupOptions.map(option => renderOption(option, true))}
        </React.Fragment>
      ));
    }
  };

  return (
    <div className="relative" ref={selectRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className="w-full bg-black/50 border border-neon-border rounded-lg px-3 py-2 text-left text-neon-text focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan transition flex items-center justify-between disabled:bg-neon-border/20 disabled:text-neon-muted disabled:cursor-not-allowed"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        <span className={`truncate ${!value ? 'text-neon-muted' : ''}`}>{displayValue}</span>
        <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-20 w-full mt-1 bg-neon-panel border border-neon-border rounded-md shadow-lg max-h-60 overflow-y-auto">
          <ul className="py-1" role="listbox" aria-label={ariaLabel}>
            {renderOptions()}
          </ul>
        </div>
      )}
    </div>
  );
};
