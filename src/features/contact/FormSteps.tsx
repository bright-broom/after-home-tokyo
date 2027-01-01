import type { ReactNode, Ref } from 'react';
import { CheckboxGroup, FieldError } from 'react-aria-components';
import { CheckBox } from '@/components/ui/CheckBox';
import { SelectField } from '@/components/ui/SelectField';
import { kinds, person, spec, type Kind } from '@shared/inquiry';
import { Attachments } from './Attachments';
import { InquiryField } from './InquiryField';
import type { InquiryForm } from './useInquiryForm';

interface StepProps {
  form: InquiryForm;
  titleRef: Ref<HTMLHeadingElement>;
}

const kindOptions = (Object.keys(kinds) as Kind[]).map((kind) => ({ value: kind, label: kinds[kind].label }));
const titleId = 'form-title';

/** 段階の見出し。段階が変わると、ここにフォーカスを移す */
export const StepTitle = ({ titleRef, children }: { titleRef: Ref<HTMLHeadingElement>; children: ReactNode }) => (
  <h2 className="big" id={titleId} tabIndex={-1} ref={titleRef}>
    {children}
  </h2>
);

export const KindSelect = ({ form }: { form: InquiryForm }) => (
  <div className="kind">
    <SelectField label="ご用件" value={form.inquiry.kind} options={kindOptions} onChange={form.chooseKind} />
  </div>
);

export function TopicsStep({ form, titleRef }: StepProps) {
  const kind = kinds[form.inquiry.kind];
  const error = form.errors.topics;
  return (
    <>
      <StepTitle titleRef={titleRef}>{kind.ask}</StepTitle>
      <CheckboxGroup
        aria-labelledby={titleId}
        value={form.inquiry.topics}
        onChange={form.setTopics}
        isInvalid={!!error}
        validationBehavior="aria"
      >
        <div className="topics">
          {kind.topics.map((topic) => (
            <CheckBox key={topic} className="topic" value={topic}>
              {topic}
            </CheckBox>
          ))}
        </div>
        <FieldError className="err">{error}</FieldError>
      </CheckboxGroup>
      {!error && <p className="hint">複数選べます。</p>}
    </>
  );
}

export function DetailsStep({ form, titleRef }: StepProps) {
  const kind = kinds[form.inquiry.kind];
  return (
    <>
      <StepTitle titleRef={titleRef}>{kind.about}</StepTitle>
      <div className="fields">
        {kind.fields.map((name) => (
          <InquiryField key={name} name={name} form={form} />
        ))}
        {kind.files && <Attachments label={kind.files} form={form} />}
      </div>
    </>
  );
}

export function PersonStep({ form, titleRef }: StepProps) {
  return (
    <>
      <StepTitle titleRef={titleRef}>ご連絡先</StepTitle>
      <div className="fields">
        {person.map((name) => (
          <InquiryField key={name} name={name} form={form} />
        ))}
      </div>
    </>
  );
}

function Agreement({ form }: { form: InquiryForm }) {
  const error = form.errors.agree;
  return (
    <>
      <div className="agree">
        <CheckBox
          id="agree"
          aria-labelledby="agree-label"
          aria-describedby={error ? 'agree-error' : undefined}
          isSelected={form.inquiry.agree}
          onChange={form.setAgree}
          isInvalid={!!error}
          validationBehavior="aria"
        />
        <label id="agree-label" htmlFor="agree">
          <a href="/privacy/" target="_blank" rel="noopener">
            個人情報保護方針（別のタブで開く）
          </a>
          に同意します
        </label>
      </div>
      {error && (
        <p className="err" id="agree-error">
          {error}
        </p>
      )}
    </>
  );
}

export function ReviewStep({ form, titleRef }: StepProps) {
  const { inquiry, files } = form;
  const kind = kinds[inquiry.kind];
  const rows = [
    ['ご用件', `${kind.label}：${inquiry.topics.join('、')}`],
    ...[...kind.fields, ...person].map((name) => [
      spec(name).label.replace('（任意）', ''),
      inquiry.values[name] || '記入なし',
    ]),
    ...(kind.files ? [['添付', files.length ? files.map((file) => file.name).join('、') : 'なし']] : []),
  ];
  return (
    <>
      <StepTitle titleRef={titleRef}>入力内容のご確認</StepTitle>
      <dl className="review">
        {rows.map(([term, text]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <Agreement form={form} />
    </>
  );
}
