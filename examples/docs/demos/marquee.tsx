import { signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Marquee,
} from "nsh-neobrutalism";

const TICKER_ITEMS = [
  "NSH NEOBRUTALISM",
  "PURE TSX TICKER",
  "ZERO NPM DEPS",
  "60 PT/S DEFAULT",
  "REDUCE MOTION READY",
];

const FEATURE_BADGES = [
  { label: "2px Borders", variant: "default" as const },
  { label: "4px Hard Shadow", variant: "neutral" as const },
  { label: "30 Palettes", variant: "default" as const },
  { label: "Linear Pause/Resume", variant: "neutral" as const },
  { label: "Native RTL", variant: "default" as const },
];

/** Isolated showcase demo for `Marquee` covering text items, JSX badge children, hover pause, reverse, and speed controls. */
export function MarqueeDemo() {
  const reverse = signal(false);
  const speed = signal(60);
  const hovered = signal(false);

  return (
    <View testID="demo-marquee" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Text Items Ticker</CardTitle>
          <CardDescription>
            Dual-track infinite ticker over nsh Animated with seamless trailing gap and hidden cloned track for screen readers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Marquee items={TICKER_ITEMS} gap={32} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>JSX Children, Pause on Hover & Controls</CardTitle>
          <CardDescription>
            Hover the badge strip to pause in place via AnimatedValue.stop() and resume linearly without jumping to 0.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="flex flex-row flex-wrap items-center gap-3">
            <Text class="text-xs font-bold text-foreground">
              {`Speed: ${speed()} pt/s · Direction: ${reverse() ? "Reverse" : "Forward"} · ${hovered() ? "Paused" : "Running"}`}
            </Text>
            <Button
              size="xs"
              variant={reverse() ? "default" : "neutral"}
              label="Toggle Reverse"
              onPress={() => reverse.set(!reverse())}
            />
            <Button
              size="xs"
              variant={speed() === 110 ? "default" : "neutral"}
              label={speed() === 110 ? "Speed: 110" : "Boost 110"}
              onPress={() => speed.set(speed() === 110 ? 60 : 110)}
            />
          </View>

          <Marquee
            pauseOnHover={true}
            reverse={reverse()}
            speed={speed()}
            gap={20}
            class="bg-background"
            onMouseEnter={() => hovered.set(true)}
            onMouseLeave={() => hovered.set(false)}
          >
            {FEATURE_BADGES.map((badge) => (
              <Badge
                variant={badge.variant}
                class="shadow-[4px_4px_0_0_var(--border)] px-3 py-1"
              >
                {badge.label}
              </Badge>
            ))}
          </Marquee>
        </CardContent>
      </Card>
    </View>
  );
}
