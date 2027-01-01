import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';

interface Props<K extends string> {
  label: string;
  kinds: readonly (readonly [id: K, name: string])[];
  selected: K;
  onChange: (kind: K) => void;
}

/** 一覧を種類で絞り込むボタン */
export function KindFilter<K extends string>({ label, kinds, selected, onChange }: Props<K>) {
  return (
    <ToggleButtonGroup
      className="kinds"
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[selected]}
      onSelectionChange={(keys) => {
        const [key] = keys;
        if (key !== undefined) onChange(key as K);
      }}
    >
      {kinds.map(([id, name]) => (
        <ToggleButton key={id} id={id}>
          {name}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
