import type {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

interface TicketFieldBaseProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  helperText?: string;
}

type TicketFieldProps =
  | (TicketFieldBaseProps & {
      multiline?: false;
      inputProps?: Omit<
        InputHTMLAttributes<HTMLInputElement>,
        'id' | 'name' | 'value' | 'onChange'
      >;
    })
  | (TicketFieldBaseProps & {
      multiline: true;
      textareaProps?: Omit<
        TextareaHTMLAttributes<HTMLTextAreaElement>,
        'id' | 'name' | 'value' | 'onChange'
      >;
    });

const fieldClassName =
  'w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface outline-none transition placeholder:text-outline focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20';

export function TicketField(props: TicketFieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-on-surface" htmlFor={props.id}>
        {props.label}
      </label>
      {props.multiline ? (
        <textarea
          {...props.textareaProps}
          className={`${fieldClassName} min-h-32 resize-y`}
          id={props.id}
          name={props.id}
          onChange={(event) => props.onChange(event.target.value)}
          value={props.value}
        />
      ) : (
        <input
          {...props.inputProps}
          className={fieldClassName}
          id={props.id}
          name={props.id}
          onChange={(event) => props.onChange(event.target.value)}
          value={props.value}
        />
      )}
      {props.helperText && (
        <p className="mt-1.5 text-xs leading-5 text-on-surface-variant">
          {props.helperText}
        </p>
      )}
    </div>
  );
}
