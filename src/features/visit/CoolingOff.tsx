import { useState } from 'react';
import { DateInput } from '@/components/ui/DateInput';
import { UiProvider } from '@/components/ui/UiProvider';
import { lastDay } from './lastDay';

const format = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'short',
});

/** 書面を受け取った日から、解除の通知を出す期限を出す */
export function CoolingOff() {
  const [received, setReceived] = useState('');
  const deadline = lastDay(received);
  return (
    <UiProvider>
      <div className="calc">
        <div className="in">
          <DateInput label="契約の書面を受け取った日" value={received} onChange={setReceived} />
        </div>
        <div className="out" role="status">
          <p>この日までに通知を出す</p>
          <p className="v">{deadline ? format.format(deadline) : '日付を入れてください'}</p>
          <p className="s">
            受け取った日を1日目として数えた8日目です。法律で決められた内容の書面を受け取っていない場合や、うその説明やおどしがあった場合は、この日を過ぎても解除できることがあります。
          </p>
        </div>
      </div>
    </UiProvider>
  );
}
