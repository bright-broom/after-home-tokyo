import type { ReactNode } from 'react';
import { CheckboxButton, CheckboxField, type CheckboxFieldProps } from 'react-aria-components';

interface Props extends Omit<CheckboxFieldProps, 'children' | 'className'> {
  /** 押せる範囲（四角と文字）のクラス名 */
  className?: string;
  children?: ReactNode;
}

/** 印の付いた四角。children は四角の横に出す文字 */
export function CheckBox({ children, className = 'ui-check', ...props }: Props) {
  return (
    <CheckboxField {...props} className="ui-check-field">
      <CheckboxButton className={className}>
        <span className="ui-check-box">
          <svg viewBox="0 0 18 18" aria-hidden="true">
            <path d="M3.5 9.5l3.5 3.5 7.5-8" />
          </svg>
        </span>
        {children}
      </CheckboxButton>
    </CheckboxField>
  );
}
