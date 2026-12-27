import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { SoftDateTimeField } from '@/widgets/soft-date-field/SoftDateTimeField';

export type Term = 'date' | 'forever';

type TermFieldsProps = {
  term: Term;
  onTermChange: (term: Term) => void;
  /** Дата окончания из формы: «2026-11-30» или пустая строка */
  endDate: string;
  onEndDateChange: (endDate: string) => void;
  error?: { message?: string };
  dateLabel: string;
};

const TERMS = [
  { value: 'date', label: 'До даты' },
  { value: 'forever', label: 'До отмены' },
] as const;

// Срок «до даты» / «до отмены» — общий для паузы и ограничения по суставу. Дата не раньше сегодняшней
export const TermFields = ({ term, onTermChange, endDate, onEndDateChange, error, dateLabel }: TermFieldsProps) => (
  <>
    <SoftTabs<Term> ariaLabel="Срок" options={TERMS} value={term} onValueChange={onTermChange} stretch />
    {term === 'date' && (
      <SoftDateTimeField
        mode="date"
        value={endDate}
        onChange={onEndDateChange}
        label={dateLabel}
        hideLabel
        error={error}
        minimumDate={new Date()}
      />
    )}
  </>
);
