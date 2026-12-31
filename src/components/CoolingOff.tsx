import { useState } from 'react';
import { lastDay } from '../lib/solar';

const show = new Intl.DateTimeFormat('ja-JP', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

export default function CoolingOff() {
  const [day, setDay] = useState(''), end = lastDay(day);
  return (
    <div className="calc">
      <div className="in"><label>契約の書面を受け取った日<span><input type="date" value={day} onChange={(e) => setDay(e.target.value)} /></span></label></div>
      <div className="out" role="status"><p>この日までに通知を出す</p><p className="v">{end ? show.format(end) : '日付を入れてください'}</p><p className="s">受け取った日を1日目として数えた8日目です。法律で決められた内容の書面を受け取っていない場合や、うその説明やおどしがあった場合は、この日を過ぎても解除できることがあります。</p></div>
    </div>
  );
}
