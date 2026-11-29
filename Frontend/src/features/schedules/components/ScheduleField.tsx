import type { InputHTMLAttributes } from 'react';

interface ScheduleFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  helperText?: string;
  inputProps?: Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'id' | 'name' | 'value' | 'onChange'
  >;
}

export function ScheduleField({
  id,
  label,
  value,
  onChange,
  helperText,
  inputProps,
}: ScheduleFieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-on-surface" htmlFor={id}>
        {label}
      </label>
      <input
        {...inputProps}
        className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface outline-none transition placeholder:text-outline focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
        id={id}
        name={id}
        onChange={(event) => onChange(event.target.value)}
        value={value}
      />
      {helperText && (
        <p className="mt-1.5 text-xs leading-5 text-on-surface-variant">
          {helperText}
        </p>
      )}
    </div>
  );
}
