import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';

export type Color = readonly [name: string, hex: string];

/** 色の見本から1つ選ぶ。選んだ番号を返す */
export function ColorSwatches({
  label,
  colors,
  selected,
  onChange,
}: {
  label: string;
  colors: readonly Color[];
  selected: number;
  onChange: (index: number) => void;
}) {
  return (
    <ToggleButtonGroup
      className="ui-swatches"
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[String(selected)]}
      onSelectionChange={(keys) => {
        const [key] = keys;
        if (key !== undefined) onChange(Number(key));
      }}
    >
      {colors.map(([name, hex], i) => (
        <ToggleButton key={hex} id={String(i)} aria-label={name} style={{ background: hex }}>
          <span title={name} />
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
