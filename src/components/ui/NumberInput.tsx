import { Input, Label, Text, TextField } from 'react-aria-components';

interface Props {
  label: string;
  unit: string;
  /** 空の欄も表せるように、文字のまま受け渡す */
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  decimal?: boolean;
  hint?: string;
}

/** 単位の付いた数字の欄。打つたびに計算へ反映したいので、確定を待つ NumberField ではなく TextField を使う */
export function NumberInput({ label, unit, value, onChange, min, max, decimal = false, hint }: Props) {
  return (
    <TextField
      className="ui-field"
      type="number"
      inputMode={decimal ? 'decimal' : 'numeric'}
      value={value}
      onChange={onChange}
    >
      <Label className="ui-label">{label}</Label>
      <span className="ui-measure">
        <Input min={min} max={max} step={decimal ? 'any' : undefined} />
        {unit}
      </span>
      {hint && (
        <Text slot="description" elementType="small">
          {hint}
        </Text>
      )}
    </TextField>
  );
}
