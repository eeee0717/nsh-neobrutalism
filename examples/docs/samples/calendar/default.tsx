import { Calendar } from "nsh-neobrutalism";

export default function Example() {
  const today = new Date().toISOString().slice(0, 10);
  return <Calendar defaultValue={today} defaultMonth={today} accessibilityLabel="Choose a date" />;
}
