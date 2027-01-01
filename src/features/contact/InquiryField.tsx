import { SelectField, sameLabel } from '@/components/ui/SelectField';
import { TextInput } from '@/components/ui/TextInput';
import { spec, type FieldKey } from '@shared/inquiry';
import type { InquiryForm } from './useInquiryForm';

/** 項目の決まり（shared/inquiry.ts の fields）に合わせて、入力欄か選択欄を出す */
export function InquiryField({ name, form }: { name: FieldKey; form: InquiryForm }) {
  const field = spec(name);
  const value = form.inquiry.values[name] ?? '';
  const onChange = (next: string) => form.setValue(name, next);
  if (field.options)
    return <SelectField label={field.label} value={value} options={sameLabel(field.options)} onChange={onChange} />;
  return (
    <TextInput
      label={field.label}
      value={value}
      onChange={onChange}
      error={form.errors[name]}
      required={!!field.required}
      multiline={field.long}
      type={field.type}
      autoComplete={field.auto}
      maxLength={field.max}
    />
  );
}
