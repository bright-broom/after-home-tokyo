import { useEffect, useRef, useState } from 'react';
import { ages, check, clean, empty, limits, topics, type Errors, type Inquiry } from '../lib/contact';

const steps: (keyof Inquiry)[][] = [['topics'], ['city', 'age', 'message'], ['name', 'email', 'tel']];
const DONE = 3;

export default function ContactForm({ phone, paused }: { phone: string | null; paused: boolean }) {
  const [v, setV] = useState<Inquiry>(empty), [step, setStep] = useState(0), [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(''), [trap, setTrap] = useState('');
  const head = useRef<HTMLElement>(null), form = useRef<HTMLFormElement>(null), moved = useRef(false);

  useEffect(() => { if (moved.current) { head.current?.focus({ preventScroll: true }); head.current?.scrollIntoView({ block: 'nearest' }); } moved.current = true; }, [step]);
  useEffect(() => { if (Object.keys(errors).length) form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(); }, [errors]);

  const put = (k: keyof Inquiry) => (e: { target: { value: string } }) => { setV({ ...v, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: undefined }); };
  const go = (n: number) => { setErrors({}); setFailed(''); setStep(n); };

  async function submit(e: { preventDefault(): void }) {
    e.preventDefault();
    const all = check(clean(v)), here = Object.fromEntries(Object.entries(all).filter(([k]) => steps[step].includes(k as keyof Inquiry))) as Errors;
    if (Object.keys(here).length) return setErrors(here);
    if (step < 2) return go(step + 1);
    if (paused) return;
    setBusy(true); setFailed('');
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...clean(v), website: trap }) });
      if (r.ok) return go(DONE);
      if (r.status === 422) {
        const { errors: back } = (await r.json()) as { errors: Errors }, n = steps.findIndex((s) => s.some((k) => back[k]));
        setStep(Math.max(0, n)); setErrors(back); return;
      }
      setFailed(r.status === 429 ? '短い時間に続けて送信されています。1分ほど待ってから、もう一度お試しください。' : `送信できませんでした。入力した内容は残っています。時間をおいてもう一度お試しください。${phone ? `お急ぎの場合は ${phone} までお電話ください。` : ''}`);
    } catch { setFailed('通信できませんでした。入力した内容は残っています。接続を確かめて、もう一度お試しください。'); }
    finally { setBusy(false); }
  }

  const field = (k: 'city' | 'name' | 'email' | 'tel', label: string, type: string, auto: string) => (
    <div><label htmlFor={k}>{label}</label><input id={k} type={type} autoComplete={auto} maxLength={limits[k]} value={v[k]} onChange={put(k)} required={k !== 'tel'} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-e` : undefined} />{errors[k] && <p className="err" id={`${k}-e`}>{errors[k]}</p>}</div>
  );
  if (step === DONE) return <div role="status"><h2 className="big" tabIndex={-1} ref={head as React.Ref<HTMLHeadingElement>}>お問い合わせを<br />受け付けました</h2><p>原則24時間以内に、メールでご返信します。休日にいただいた場合は、翌営業日より順次対応いたします。</p></div>;

  return (
    <form ref={form} onSubmit={submit} noValidate>
      {paused && <p className="paused">ただいま開設の準備中です。入力の流れはお試しいただけますが、まだ送信はできません。</p>}
      <p className="where">{step + 1} / 3</p>
      {step === 0 && <fieldset aria-describedby={errors.topics ? 'topics-e' : undefined}>
        <legend className="big" tabIndex={-1} ref={head as React.Ref<HTMLLegendElement>}>ご相談の内容をお選びください</legend>
        <div className="topics">{topics.map((t, n) => <label key={t}>{t}<input type="checkbox" checked={v.topics.includes(t)} aria-invalid={n === 0 && !!errors.topics} onChange={(e) => { setV({ ...v, topics: e.target.checked ? [...v.topics, t] : v.topics.filter((x) => x !== t) }); setErrors({}); }} /></label>)}</div>
        {errors.topics ? <p className="err" id="topics-e">{errors.topics}</p> : <p style={{ marginTop: 12, fontSize: 15 }}>複数選べます。</p>}
      </fieldset>}
      {step === 1 && <><h2 className="big" tabIndex={-1} ref={head as React.Ref<HTMLHeadingElement>}>お住まいについて</h2><div className="fields">
        {field('city', '市区町村', 'text', 'address-level2')}
        <div><label htmlFor="age">築年数（おおよそ）</label><select id="age" value={v.age} onChange={put('age')}>{ages.map((a) => <option key={a}>{a}</option>)}</select></div>
        <div><label htmlFor="message">ご相談内容（任意）</label><textarea id="message" rows={3} maxLength={limits.message} value={v.message} onChange={put('message')} aria-invalid={!!errors.message} />{errors.message && <p className="err">{errors.message}</p>}</div>
      </div></>}
      {step === 2 && <><h2 className="big" tabIndex={-1} ref={head as React.Ref<HTMLHeadingElement>}>ご連絡先</h2><div className="fields">
        {field('name', 'お名前', 'text', 'name')}{field('email', 'メールアドレス', 'email', 'email')}{field('tel', '電話番号（任意）', 'tel', 'tel')}
        <p className="small">ご入力いただいた情報は、お問い合わせへの回答とサービス向上のために使用します。<a href="/privacy/" target="_blank" rel="noopener">個人情報保護方針（別のタブで開く）</a></p>
      </div></>}
      <div className="trap" aria-hidden="true"><label>この欄は空のままにしてください<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label></div>
      {failed && <p className="err" role="alert">{failed}</p>}
      <div className="go">{step > 0 && <button type="button" onClick={() => go(step - 1)} disabled={busy}>戻る</button>}<button type="submit" className="next" disabled={busy || (paused && step === 2)}>{paused && step === 2 ? '準備中のため送信できません' : busy ? '送信しています' : step === 2 ? '送信する' : '次へ'}</button></div>
    </form>
  );
}
