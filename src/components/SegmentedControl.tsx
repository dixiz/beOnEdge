import React, { useId } from 'react';
import './SegmentedControl.css';

export type SegmentedOption<T extends string> = {
  value: T;
  label: React.ReactNode;
};

type SegmentedControlProps<T extends string> = {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  name?: string;
  className?: string;
};

function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  name,
  className = '',
}: SegmentedControlProps<T>) {
  const generatedName = useId();
  const groupName = name ?? `segmented-${generatedName}`;

  return (
    <div className={`segmented ${className}`.trim()} role="radiogroup" aria-label={label}>
      {options.map(option => (
        <label key={option.value} className="segmented__option">
          <input
            type="radio"
            className="segmented__input"
            name={groupName}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span className="segmented__label">{option.label}</span>
        </label>
      ))}
    </div>
  );
}

export default SegmentedControl;
