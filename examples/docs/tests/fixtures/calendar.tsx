import { mount, Scroll, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { ArrowLeft, ArrowRight } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import { Calendar, type CalendarValue } from "nsh-neobrutalism/calendar";
import { applyPalette } from "nsh-neobrutalism/theme";

function formatCalendarValue(value: CalendarValue): string {
  if (value === null) return "none";
  if (Array.isArray(value)) {
    return `${value[0] ?? "null"}..${value[1] ?? "null"}`;
  }
  return value;
}

function CalendarFixture() {
  const singleValue = signal<CalendarValue>("2026-06-15");
  const rangeStartLog = signal("none");
  const rangeValue = signal<CalendarValue>(null);
  const keyboardValue = signal<CalendarValue>("2026-06-15");
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-4xl">
        <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
          <Text testID="cal-single-log" class="text-xs font-bold text-foreground">
            {`Single: ${formatCalendarValue(singleValue())}`}
          </Text>
          <Text testID="cal-range-start-log" class="text-xs font-bold text-foreground">
            {`RangeStart: ${rangeStartLog()}`}
          </Text>
          <Text testID="cal-range-log" class="text-xs font-bold text-foreground">
            {`Range: ${formatCalendarValue(rangeValue())}`}
          </Text>
          <Text testID="cal-kbd-log" class="text-xs font-bold text-foreground">
            {`Keyboard: ${formatCalendarValue(keyboardValue())}`}
          </Text>
          <Text testID="cal-palette-log" class="text-xs text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        <View class="flex flex-row flex-wrap items-start gap-6">
          <View class="gap-1.5 items-start">
            <Text class="text-sm font-bold text-foreground">
              Controlled Single Calendar
            </Text>
            <Calendar
              testID="cal-single"
              value={singleValue()}
              defaultMonth="2026-06-01"
              yearRange={[2020, 2030]}
              disabledMatcher={{ from: "2026-06-10", to: "2026-06-12" }}
              previousAccessibilityLabel="Previous month single"
              nextAccessibilityLabel="Next month single"
              onChange={({ value }) => {
                singleValue.set(value);
                keyboardValue.set(value);
              }}
            />
          </View>

          <View class="gap-1.5 items-start">
            <Text class="text-sm font-bold text-foreground">
              Range Calendar
            </Text>
            <Calendar
              testID="cal-range"
              range
              defaultMonth="2026-06-01"
              previousAccessibilityLabel="Previous month range"
              nextAccessibilityLabel="Next month range"
              onChangeStart={({ value }) => rangeStartLog.set(formatCalendarValue(value))}
              onChange={({ value }) => rangeValue.set(value)}
            />
          </View>
        </View>

        <View class="gap-1.5 items-start">
          <Text class="text-sm font-bold text-foreground">
            Two-Month Monday-First Calendar with Custom Icons
          </Text>
          <Calendar
            testID="cal-multi"
            numberOfMonths={2}
            firstDayOfWeek={1}
            defaultMonth="2026-06-01"
            previousAccessibilityLabel="Previous month multi"
            nextAccessibilityLabel="Next month multi"
            previousIcon={<Icon icon={ArrowLeft} size={16} />}
            nextIcon={<Icon icon={ArrowRight} size={16} />}
          />
        </View>

        <Button
          testID="cal-palette-emerald"
          label="Switch Emerald"
          size="sm"
          variant="neutral"
          onPress={() => {
            applyPalette("emerald");
            paletteLabel.set("emerald");
          }}
        />
      </View>
    </Scroll>
  );
}

applyPalette();
mount(CalendarFixture);
