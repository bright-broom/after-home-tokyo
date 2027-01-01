import { FieldError, Input, Label, TextArea, TextField } from 'react-aria-components';

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  multiline?: boolean;
  type?: string;
  autoComplete?: string;
  maxLength?: number;
}

/** 1行または複数行の入力欄。error を渡すと、欄の下に出して読み上げにも伝える */
export function TextInput({
  label,
  value,
  onChange,
  error,
  required,
  multiline,
  type = 'text',
  autoComplete,
  maxLength,
}: Props) {
  return (
    <TextField
      className="ui-field"
      value={value}
      onChange={onChange}
      isInvalid={!!error}
      isRequired={required}
      validationBehavior="aria"
      type={type}
      autoComplete={autoComplete}
      maxLength={maxLength}
    >
      <Label className="ui-label">{label}</Label>
      {multiline ? <TextArea className="ui-input" rows={3} /> : <Input className="ui-input" />}
      <FieldError className="err">{error}</FieldError>
    </TextField>
  );
}
