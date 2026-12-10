import { signal, Text, View } from "nsh";
import {
  Button,
  Calendar,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  type CalendarValue,
} from "nsh-neobrutalism";

function formatRange(value: CalendarValue): string {
  if (value === null) return "(none)";
  if (Array.isArray(value)) {
    return `${value[0] ?? "?"} to ${value[1] ?? "?"}`;
  }
  return value;
}

/** Isolated showcase demo for `Calendar` covering single selection, range selection, disabled dates, and multi-month layout. */
export function CalendarDemo() {
  const selectedDate = signal<CalendarValue>("2026-06-15");
  const rangeDraft = signal<CalendarValue>(null);
  const selectedRange = signal<CalendarValue>(["2026-06-10", "2026-06-18"]);

  return (
    <View testID="demo-calendar" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Single & Range Date Selection</CardTitle>
          <CardDescription>
            Neobrutalist calendar with month/year view toggles, disabled weekend matching, and full keyboard navigation.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="flex flex-row flex-wrap items-start gap-6">
            <View class="gap-2 items-start">
              <Text class="text-sm font-bold text-foreground">
                {`Selected date: ${formatRange(selectedDate())}`}
              </Text>
              <Calendar
                testID="demo-calendar-single"
                value={selectedDate()}
                defaultMonth="2026-06-01"
                disabledMatcher={[0, 6]}
                onChange={({ value }) => selectedDate.set(value)}
              />
            </View>

            <View class="gap-2 items-start">
              <Text class="text-sm font-bold text-foreground">
                {`Range: ${formatRange(rangeDraft() ?? selectedRange())}`}
              </Text>
              <Calendar
                testID="demo-calendar-range"
                range
                value={selectedRange()}
                defaultMonth="2026-06-01"
                onChangeStart={({ value }) => rangeDraft.set(value)}
                onChange={({ value }) => {
                  rangeDraft.set(null);
                  selectedRange.set(value);
                }}
              />
            </View>
          </View>
        </CardContent>

        <CardFooter>
          <Button
            label="Reset Dates"
            size="sm"
            variant="neutral"
            onPress={() => {
              selectedDate.set("2026-06-15");
              rangeDraft.set(null);
              selectedRange.set(["2026-06-10", "2026-06-18"]);
            }}
          />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Two-Month Monday-First View</CardTitle>
          <CardDescription>
            Months wrap to fit the available space. Weeks start on Monday, with arrow-key and Page Up/Down navigation.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="items-start">
            <Calendar
              testID="demo-calendar-multi"
              numberOfMonths={2}
              firstDayOfWeek={1}
              defaultMonth="2026-06-01"
            />
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
