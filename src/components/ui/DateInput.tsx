import { parseDate } from '@internationalized/date';
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  DateInput as Segments,
  DatePicker,
  DateSegment,
  Dialog,
  Group,
  Heading,
  Label,
  Popover,
} from 'react-aria-components';

interface Props {
  label: string;
  /** 2027-01-31 の形。未入力は空文字 */
  value: string;
  onChange: (value: string) => void;
}

/** 日付の欄。直接打つことも、カレンダーから選ぶこともできる */
export function DateInput({ label, value, onChange }: Props) {
  return (
    <DatePicker
      className="ui-field"
      value={value ? parseDate(value) : null}
      onChange={(date) => onChange(date?.toString() ?? '')}
    >
      <Label className="ui-label">{label}</Label>
      <Group className="ui-date">
        <Segments className="ui-segments">
          {(segment) => <DateSegment segment={segment} className="ui-segment" />}
        </Segments>
        <Button>選ぶ</Button>
      </Group>
      <Popover className="ui-popover">
        <Dialog className="ui-dialog">
          <Calendar className="ui-calendar">
            <header>
              <Button slot="previous">←</Button>
              <Heading />
              <Button slot="next">→</Button>
            </header>
            <CalendarGrid>{(date) => <CalendarCell date={date} className="ui-day" />}</CalendarGrid>
          </Calendar>
        </Dialog>
      </Popover>
    </DatePicker>
  );
}
