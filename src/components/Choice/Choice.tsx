import { forwardRef, type InputHTMLAttributes } from 'react';
import { FormField, type FormFieldProps } from '../FormField';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children' | 'size'>,
    Pick<FormFieldProps, 'hint' | 'error' | 'requiredLabel'> {
  label: string;
}

export interface RadioProps extends CheckboxProps {
  name: string;
  value: string;
}

const Choice = forwardRef<HTMLInputElement, CheckboxProps & { type: 'checkbox' | 'radio' }>(
  ({ label, hint, error, required, requiredLabel, ...input }, ref) => (
    <FormField
      inlineControl
      label={label}
      hint={hint}
      error={error}
      required={required}
      requiredLabel={requiredLabel}
    >
      <input {...input} ref={ref} />
    </FormField>
  ),
);
Choice.displayName = 'Choice';

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>((props, ref) => (
  <Choice {...props} ref={ref} type="checkbox" />
));
Checkbox.displayName = 'Checkbox';

export const Radio = forwardRef<HTMLInputElement, RadioProps>((props, ref) => (
  <Choice {...props} ref={ref} type="radio" />
));
Radio.displayName = 'Radio';
