import { useId } from 'react';
import { Button } from 'react-aria-components';
import { CheckBox } from '@/components/ui/CheckBox';
import { UiProvider } from '@/components/ui/UiProvider';

interface Section {
  name: string;
  items: string[];
}

/** 契約の前の確認表。印は保存しない */
export function Checklist({ sections }: { sections: Section[] }) {
  const id = useId();
  return (
    <UiProvider>
      <div className="checks">
        {sections.map(({ name, items }, i) => (
          <div key={name} role="group" aria-labelledby={`${id}-${i}`}>
            <p className="legend" id={`${id}-${i}`}>
              {name}
            </p>
            {items.map((item) => (
              <CheckBox key={item}>
                <span>{item}</span>
              </CheckBox>
            ))}
          </div>
        ))}
      </div>
      <Button className="btn line" onPress={() => window.print()}>
        このページを印刷する
      </Button>
    </UiProvider>
  );
}
