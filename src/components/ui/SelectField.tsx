import { Button, Label, ListBox, ListBoxItem, Popover, Select, SelectValue } from 'react-aria-components';
import { classes } from '@/lib/classes';

export interface Option<V extends string> {
  value: V;
  label: string;
}
interface Props<V extends string> {
  label: string;
  /** 文の中に置くときなど、見出しを読み上げだけにする */
  labelHidden?: boolean;
  value: V;
  options: readonly Option<V>[];
  onChange: (value: V) => void;
  className?: string;
}

/** 値と表示が同じ選択肢を作る */
export const sameLabel = <V extends string>(values: readonly V[]): Option<V>[] =>
  values.map((value) => ({ value, label: value }));

export function SelectField<V extends string>({ label, labelHidden, value, options, onChange, className }: Props<V>) {
  return (
    <Select
      className={classes('ui-select', className)}
      value={value}
      onChange={(key) => {
        if (key !== null) onChange(key as V);
      }}
    >
      <Label className={labelHidden ? 'sr' : 'ui-label'}>{label}</Label>
      <Button className="ui-select-button">
        <SelectValue />
      </Button>
      <Popover className="ui-popover">
        <ListBox className="ui-listbox">
          {options.map((option) => (
            <ListBoxItem key={option.value} id={option.value} textValue={option.label} className="ui-option">
              {option.label}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </Select>
  );
}
