import React from 'react';
import { CustomSelect } from './CustomSelect';

const decades = [
  "1950s",
  "1960s",
  "1970s",
  "1980s",
  "1990s",
  "2000s",
  "2010s",
  "2020s",
];

interface DecadeSelectorProps {
  value: string;
  onChange: (decade: string) => void;
  disabled: boolean;
}

export const DecadeSelector: React.FC<DecadeSelectorProps> = ({ value, onChange, disabled }) => {
  // We need to add an option to represent the empty state.
  const EMPTY_OPTION_LABEL = "Any Decade";
  const options = [EMPTY_OPTION_LABEL, ...decades];
  
  const handleChange = (newValue: string) => {
    // When the user selects "Any Decade", we call onChange with an empty string.
    onChange(newValue === EMPTY_OPTION_LABEL ? "" : newValue);
  };
  
  // The value passed to CustomSelect should be the label.
  const selectedDisplayValue = value || EMPTY_OPTION_LABEL;

  return (
    <CustomSelect
      value={selectedDisplayValue}
      onChange={handleChange}
      options={options}
      disabled={disabled}
      ariaLabel="Select decade for recipe inspiration"
    />
  );
};
