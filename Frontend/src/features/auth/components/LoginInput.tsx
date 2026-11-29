interface LoginInputProps {
  autoComplete: string;
  id: string;
  label: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type: 'email' | 'password';
  value: string;
}

export function LoginInput({
  autoComplete,
  id,
  label,
  onChange,
  placeholder,
  type,
  value,
}: LoginInputProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-on-surface" htmlFor={id}>
        {label}
      </label>
      <input
        autoComplete={autoComplete}
        className="w-full rounded-lg bg-surface-container-low px-4 py-3.5 text-sm text-on-surface outline-none transition focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
        id={id}
        name={id}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required
        type={type}
        value={value}
      />
    </div>
  );
}
