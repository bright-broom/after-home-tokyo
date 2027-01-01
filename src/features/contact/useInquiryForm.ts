import { useEffect, useRef, useState } from 'react';
import {
  check,
  clean,
  empty,
  isKind,
  kinds,
  person,
  type Errors,
  type FieldKey,
  type Inquiry,
  type Kind,
} from '@shared/inquiry';
import { addAttachments } from './addAttachments';
import { failureMessage, submitInquiry } from './submitInquiry';

export const steps = { topics: 0, details: 1, person: 2, review: 3, done: 4 } as const;
export interface FormOptions {
  phone: string | null;
  paused: boolean;
  fixed?: Kind;
}

/** 段階ごとに確かめる項目。送信後に誤りが返ったときは、その項目のある段階へ戻る */
const stepKeys = (kind: Kind): (keyof Errors)[][] => [['topics'], [...kinds[kind].fields, 'files'], person, ['agree']];

/** 問い合わせフォームの入力と進み具合。見た目は持たない */
export function useInquiryForm({ phone, paused, fixed }: FormOptions) {
  const [inquiry, setInquiry] = useState<Inquiry>(() => empty(fixed ?? 'home'));
  const [step, setStep] = useState<number>(steps.topics);
  const [errors, setErrors] = useState<Errors>({});
  // 誤りが見つかった回数。入力中に動かないよう、フォーカスは errors ではなくこれが増えたときだけ移す
  const [rejections, setRejections] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [website, setWebsite] = useState('');
  const [failure, setFailure] = useState('');
  const [reading, setReading] = useState(false);
  const [sending, setSending] = useState(false);
  // 描き直しを待たずに二重の送信を止める
  const inFlight = useRef(false);

  // 各ページのボタンから用件を選んだ状態で開く（例：/contact/?kind=land）
  useEffect(() => {
    const kind = new URLSearchParams(location.search).get('kind');
    // ビルド時の HTML は用件を知らないので、表示したあとに切り替える
    // eslint-disable-next-line react/set-state-in-effect
    if (!fixed && isKind(kind)) setInquiry(empty(kind));
  }, [fixed]);

  const goTo = (target: number) => {
    setErrors({});
    setFailure('');
    setStep(target);
  };

  const reject = (found: Errors) => {
    setErrors(found);
    setRejections((count) => count + 1);
  };

  const chooseKind = (kind: Kind) => {
    setInquiry(empty(kind));
    setFiles([]);
    setErrors({});
  };
  const setTopics = (topics: string[]) => {
    setInquiry((now) => ({ ...now, topics }));
    setErrors({});
  };
  const setAgree = (agree: boolean) => {
    setInquiry((now) => ({ ...now, agree }));
    setErrors({});
  };
  const setValue = (key: FieldKey, value: string) => {
    // 自動入力は複数の欄を続けて変えるので、直前の値に重ねる
    setInquiry((now) => ({ ...now, values: { ...now.values, [key]: value } }));
    setErrors((now) => (now[key] ? { ...now, [key]: undefined } : now));
  };

  async function addFiles(picked: File[]) {
    if (!picked.length) return;
    setReading(true);
    const result = await addAttachments(files, picked);
    setFiles(result.files);
    setErrors((now) => ({ ...now, files: result.message }));
    setReading(false);
  }
  const removeFile = (index: number) => setFiles(files.filter((_, i) => i !== index));

  async function send() {
    if (paused || inFlight.current) return;
    inFlight.current = true;
    setSending(true);
    setFailure('');
    const result = await submitInquiry(clean(inquiry), kinds[inquiry.kind].files ? files : [], website);
    inFlight.current = false;
    setSending(false);
    if (result.status === 'sent') goTo(steps.done);
    else if (result.status === 'invalid') {
      const first = stepKeys(inquiry.kind).findIndex((keys) => keys.some((key) => result.errors[key]));
      setStep(Math.max(0, first));
      reject(result.errors);
    } else setFailure(failureMessage(result.status, phone));
  }

  /** 今の段階を確かめて、次へ進む。最後の段階では送信する */
  async function next() {
    const all = check(clean(inquiry));
    const keys = stepKeys(inquiry.kind)[step].filter((key) => all[key]);
    const here: Errors = Object.fromEntries(keys.map((key) => [key, all[key]]));
    if (keys.length) reject(here);
    else if (step < steps.review) goTo(step + 1);
    else await send();
  }

  return {
    inquiry,
    step,
    errors,
    rejections,
    files,
    website,
    failure,
    reading,
    sending,
    paused,
    fixed,
    chooseKind,
    setTopics,
    setAgree,
    setValue,
    setWebsite,
    addFiles,
    removeFile,
    next,
    back: () => goTo(step - 1),
  };
}

export type InquiryForm = ReturnType<typeof useInquiryForm>;
