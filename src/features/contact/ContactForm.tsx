import { useEffect, useRef } from 'react';
import { Button, Form } from 'react-aria-components';
import { UiProvider } from '@/components/ui/UiProvider';
import { kinds } from '@shared/inquiry';
import { DetailsStep, KindSelect, PersonStep, ReviewStep, StepTitle, TopicsStep } from './FormSteps';
import { steps, useInquiryForm, type FormOptions, type InquiryForm } from './useInquiryForm';

const stepViews = [TopicsStep, DetailsStep, PersonStep, ReviewStep];

function nextLabel({ step, paused, sending }: InquiryForm) {
  if (step === steps.review) return paused ? '準備中のため送信できません' : sending ? '送信しています' : '送信する';
  return step === steps.person ? '確認へ進む' : '次へ';
}

/** 人には見えない欄。入力があれば機械による送信とみなす */
const Trap = ({ form }: { form: InquiryForm }) => (
  <div className="trap" aria-hidden="true">
    <label>
      この欄は空のままにしてください
      <input
        tabIndex={-1}
        autoComplete="off"
        value={form.website}
        onChange={(event) => form.setWebsite(event.target.value)}
      />
    </label>
  </div>
);

/** お問い合わせと応募のフォーム。fixed を渡すと用件を固定し、paused の間は送信しない */
export function ContactForm(options: FormOptions) {
  const form = useInquiryForm(options);
  const { step, errors, paused, fixed } = form;
  const root = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(step);

  // 段階が変わったら見出しへ、誤りがあれば最初の誤りへ移る
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    title.current?.focus({ preventScroll: true });
    title.current?.scrollIntoView({ block: 'center' });
  }, [step]);
  useEffect(() => {
    if (Object.values(errors).some(Boolean))
      root.current?.querySelector<HTMLElement>(':is(input, textarea)[aria-invalid=true]')?.focus();
  }, [errors]);

  if (step === steps.done)
    return (
      <div role="status">
        <StepTitle titleRef={title}>お問い合わせを受け付けました</StepTitle>
        <p>原則24時間以内に、メールでご返信します。休日にいただいた場合は、翌営業日より順次対応いたします。</p>
      </div>
    );

  const StepView = stepViews[step];
  const blocked = form.sending || form.reading || (paused && step === steps.review);
  return (
    <UiProvider>
      <Form
        ref={root}
        validationBehavior="aria"
        onSubmit={(event) => {
          event.preventDefault();
          void form.next();
        }}
      >
        {paused && (
          <p className="paused">ただいま開設の準備中です。入力の流れはお試しいただけますが、まだ送信はできません。</p>
        )}
        {!fixed && step === steps.topics && <KindSelect form={form} />}
        <p className="where">
          {`${step + 1} / ${stepViews.length}`}
          {!fixed && step > 0 && `　${kinds[form.inquiry.kind].label}`}
        </p>
        <StepView form={form} titleRef={title} />
        <Trap form={form} />
        {form.failure && (
          <p className="err" role="alert">
            {form.failure}
          </p>
        )}
        <div className="go">
          {step > 0 && (
            <Button onPress={form.back} isDisabled={form.sending}>
              戻る
            </Button>
          )}
          <Button type="submit" className="next" isDisabled={blocked}>
            {nextLabel(form)}
          </Button>
        </div>
      </Form>
    </UiProvider>
  );
}
