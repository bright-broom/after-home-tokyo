import { useEffect, useRef, useState } from 'react';
import { check, clean, empty, isKind, kinds, limits, person, spec, type Errors, type FieldKey, type Inquiry, type Kind } from '../lib/contact';
import { prepare } from '../lib/photo';

const DONE = 4;

export default function ContactForm({ phone, paused, fixed }: { phone: string | null; paused: boolean; fixed?: Kind }) {
  const [v, setV] = useState<Inquiry>(() => empty(fixed ?? 'home')), [step, setStep] = useState(0), [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(''), [trap, setTrap] = useState('');
  const [files, setFiles] = useState<File[]>([]), [reading, setReading] = useState(false);
  const head = useRef<HTMLElement>(null), form = useRef<HTMLFormElement>(null), last = useRef(0);
  const kind = kinds[v.kind], steps: (FieldKey | 'topics' | 'agree' | 'files')[][] = [['topics'], [...kind.fields, 'files'], person, ['agree']];

  // 各ページのボタンから用件を選んだ状態で開く（例：/contact/?kind=land）
  useEffect(() => { const k = new URLSearchParams(location.search).get('kind'); if (!fixed && isKind(k)) setV(empty(k)); }, []);
  useEffect(() => { if (last.current !== step) { head.current?.focus({ preventScroll: true }); head.current?.scrollIntoView({ block: 'center' }); } last.current = step; }, [step]);
  useEffect(() => { if (Object.keys(errors).length) form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(); }, [errors]);

  const go = (n: number) => { setErrors({}); setFailed(''); setStep(n); };
  const put = (k: FieldKey, s: string) => { setV({ ...v, values: { ...v.values, [k]: s } }); if (errors[k]) setErrors({ ...errors, [k]: undefined }); };

  async function add(list: FileList | null) {
    if (!list?.length) return;
    setReading(true);
    const next = [...files], bad: string[] = [];
    let over = false;
    for (const f of list) {
      const ok = await prepare(f);
      if (!ok) bad.push(f.name);
      else if (next.length >= limits.count || next.reduce((n, x) => n + x.size, ok.size) > limits.total) over = true;
      else next.push(ok);
    }
    setFiles(next); setReading(false);
    const msg = [bad.length && `${bad.join('、')} は読み込めませんでした。JPEG、PNG、PDFでお試しください。`, over && `${limits.count}点、合計${limits.total / 1_000_000}MBまでです。入りきらないものは追加していません。`].filter(Boolean).join('');
    setErrors(msg ? { files: msg } : {});
  }

  async function submit(e: { preventDefault(): void }) {
    e.preventDefault();
    const all = check(clean(v)), here = Object.fromEntries(Object.entries(all).filter(([k]) => (steps[step] as string[]).includes(k))) as Errors;
    if (Object.keys(here).length) return setErrors(here);
    if (step < 3) return go(step + 1);
    if (paused) return;
    setBusy(true); setFailed('');
    try {
      const body = new FormData();
      body.set('data', JSON.stringify({ ...clean(v), website: trap }));
      if (kind.files) files.forEach((f) => body.append('files', f));
      const r = await fetch('/api/contact', { method: 'POST', body });
      if (r.ok) return go(DONE);
      if (r.status === 422) {
        const { errors: back } = (await r.json()) as { errors: Errors }, n = steps.findIndex((s) => s.some((k) => back[k]));
        setStep(Math.max(0, n)); setErrors(back); return;
      }
      setFailed(r.status === 429 ? '短い時間に続けて送信されています。1分ほど待ってから、もう一度お試しください。' : `送信できませんでした。入力した内容は残っています。時間をおいてもう一度お試しください。${phone ? `お急ぎの場合は ${phone} までお電話ください。` : ''}`);
    } catch { setFailed('通信できませんでした。入力した内容は残っています。接続を確かめて、もう一度お試しください。'); }
    finally { setBusy(false); }
  }

  const field = (k: FieldKey) => {
    const f = spec(k), bad = errors[k], common = { id: k, value: v.values[k] ?? '', 'aria-invalid': !!bad, 'aria-describedby': bad ? `${k}-e` : undefined, onChange: (e: { target: { value: string } }) => put(k, e.target.value) };
    return <div key={k}><label htmlFor={k}>{f.label}</label>
      {f.options ? <select {...common}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
        : f.long ? <textarea {...common} rows={3} maxLength={f.max} />
        : <input {...common} type={f.type ?? 'text'} autoComplete={f.auto} maxLength={f.max} required={!!f.required} />}
      {bad && <p className="err" id={`${k}-e`}>{bad}</p>}</div>;
  };
  const title = (s: string) => <h2 className="big" tabIndex={-1} ref={head as React.Ref<HTMLHeadingElement>}>{s}</h2>;
  if (step === DONE) return <div role="status">{title('お問い合わせを受け付けました')}<p>原則24時間以内に、メールでご返信します。休日にいただいた場合は、翌営業日より順次対応いたします。</p></div>;

  return (
    <form ref={form} onSubmit={submit} noValidate>
      {paused && <p className="paused">ただいま開設の準備中です。入力の流れはお試しいただけますが、まだ送信はできません。</p>}
      {!fixed && step === 0 && <div className="kind"><label htmlFor="kind">ご用件</label><select id="kind" value={v.kind} onChange={(e) => { setV(empty(e.target.value as Kind)); setFiles([]); setErrors({}); }}>{Object.entries(kinds).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}</select></div>}
      <p className="where">{step + 1} / 4{!fixed && step > 0 && `　${kind.label}`}</p>
      {step === 0 && <fieldset aria-describedby={errors.topics ? 'topics-e' : undefined}>
        <legend className="big" tabIndex={-1} ref={head as React.Ref<HTMLLegendElement>}>{kind.ask}</legend>
        <div className="topics">{kind.topics.map((t, n) => <label key={t}>{t}<input type="checkbox" checked={v.topics.includes(t)} aria-invalid={n === 0 && !!errors.topics} onChange={(e) => { setV({ ...v, topics: e.target.checked ? [...v.topics, t] : v.topics.filter((x) => x !== t) }); setErrors({}); }} /></label>)}</div>
        {errors.topics ? <p className="err" id="topics-e">{errors.topics}</p> : <p style={{ marginTop: 12, fontSize: 15 }}>複数選べます。</p>}
      </fieldset>}
      {step === 1 && <>{title(kind.about)}<div className="fields">{kind.fields.map(field)}{kind.files && <div className="files"><label htmlFor="files">{kind.files}</label>
        <input id="files" type="file" accept="image/*,application/pdf" multiple disabled={reading} aria-invalid={!!errors.files} aria-describedby="files-n" onChange={(e) => { const t = e.target; void add(t.files).then(() => { t.value = ''; }); }} />
        <p className="note" id="files-n">{limits.count}点、合計{limits.total / 1_000_000}MBまで。写真は小さくしてから添付し、撮影場所の記録は消します。表札、車のナンバー、人の顔は写さないようお願いします。</p>
        {reading && <p role="status">読み込んでいます</p>}{errors.files && <p className="err" role="alert">{errors.files}</p>}
        {files.length > 0 && <ul>{files.map((f, i) => <li key={i}><span>{f.name}</span><button type="button" aria-label={`${f.name}を外す`} onClick={() => setFiles(files.filter((_, n) => n !== i))}>外す</button></li>)}</ul>}</div>}</div></>}
      {step === 2 && <>{title('ご連絡先')}<div className="fields">{person.map(field)}</div></>}
      {step === 3 && <>{title('入力内容のご確認')}
        <dl className="review"><div><dt>ご用件</dt><dd>{kind.label}：{v.topics.join('、')}</dd></div>{[...kind.fields, ...person].map((k) => <div key={k}><dt>{spec(k).label.replace('（任意）', '')}</dt><dd>{v.values[k] || '記入なし'}</dd></div>)}{kind.files && <div><dt>添付</dt><dd>{files.length ? files.map((f) => f.name).join('、') : 'なし'}</dd></div>}</dl>
        <label className="agree"><input type="checkbox" checked={v.agree} aria-invalid={!!errors.agree} aria-describedby={errors.agree ? 'agree-e' : undefined} onChange={(e) => { setV({ ...v, agree: e.target.checked }); setErrors({}); }} /><span><a href="/privacy/" target="_blank" rel="noopener">個人情報保護方針（別のタブで開く）</a>に同意します</span></label>
        {errors.agree && <p className="err" id="agree-e">{errors.agree}</p>}</>}
      <div className="trap" aria-hidden="true"><label>この欄は空のままにしてください<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label></div>
      {failed && <p className="err" role="alert">{failed}</p>}
      <div className="go">{step > 0 && <button type="button" onClick={() => go(step - 1)} disabled={busy}>戻る</button>}<button type="submit" className="next" disabled={busy || reading || (paused && step === 3)}>{paused && step === 3 ? '準備中のため送信できません' : busy ? '送信しています' : step === 3 ? '送信する' : step === 2 ? '確認へ進む' : '次へ'}</button></div>
    </form>
  );
}
