import { Calendar } from "nsh-neobrutalism";

export default function Example() {
  const today = new Date().toISOString().slice(0, 10);
  const year = today.slice(0, 4);
  const start = `${year}-01-12`;
  const end = `${year}-02-11`;
  return (
    <Calendar
      range
      numberOfMonths={2}
      defaultMonth={start}
      defaultValue={[start, end]}
      disabledMatcher={{ before: "1900-01-01", after: today }}
      accessibilityLabel="Choose a date range"
    />
  );
}
