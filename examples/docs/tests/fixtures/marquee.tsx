import { createAnimatedValue, mount, Scroll, signal, Text, View } from "nsh";
import { Badge } from "nsh-neobrutalism/badge";
import { Button } from "nsh-neobrutalism/button";
import { Marquee } from "nsh-neobrutalism/marquee";
import { applyPalette } from "nsh-neobrutalism/theme";

function MarqueeFixture() {
  const paletteLabel = signal("green");
  const isRtl = signal(false);
  const reverse = signal(false);
  const speed = signal(60);
  const duration = signal<number | undefined>(3000);
  const hoverEvents = signal(0);
  const leaveEvents = signal(0);
  const hoverOffset = createAnimatedValue(0);
  const hoverOffsetReadout = signal("0");

  return (
    <Scroll class="flex-1 bg-background p-6">
      <View class="gap-6 max-w-2xl">
        <View class="flex flex-row flex-wrap items-center gap-3">
          <Text testID="marquee-palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <Text testID="marquee-hover-log" class="text-xs font-bold text-foreground">
            {`Hover: ${hoverEvents()}/${leaveEvents()}`}
          </Text>
          <Text testID="marquee-offset-log" class="text-xs font-bold text-foreground">
            {`Offset: ${hoverOffsetReadout()}`}
          </Text>
          <Button
            testID="marquee-outside-target"
            size="sm"
            variant="neutral"
            label="Switch Emerald"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          />
          <Button
            testID="marquee-toggle-rtl"
            size="sm"
            variant="neutral"
            label="Toggle RTL"
            onPress={() => isRtl.set(!isRtl())}
          />
          <Button
            testID="marquee-toggle-reverse"
            size="sm"
            variant="neutral"
            label="Toggle Reverse"
            onPress={() => reverse.set(!reverse())}
          />
          <Button
            testID="marquee-zero-speed"
            size="sm"
            variant="neutral"
            label="Zero Speed"
            onPress={() => {
              duration.set(undefined);
              speed.set(0);
            }}
          />
          <Button
            testID="marquee-read-offset"
            size="sm"
            variant="neutral"
            label="Read Offset"
            onPress={async () => {
              const val = await hoverOffset.getValue();
              hoverOffsetReadout.set((Math.round(val * 10) / 10).toFixed(1));
            }}
          />
        </View>

        {/* 1. items convenience prop + default gap (24) */}
        <Marquee
          testID="marquee-items"
          accessibilityLabel="Items ticker"
          items={["Alpha", "Beta", "Gamma"]}
        />

        {/* 2. Arbitrary JSX children take precedence over items, with custom gap & shadowed badges */}
        <Marquee
          testID="marquee-children"
          items={["IgnoredFallback"]}
          gap={32}
        >
          <Badge
            testID="marquee-shadow-badge"
            class="shadow-[4px_4px_0_0_var(--border)]"
            variant="default"
            onPress={() => {}}
          >
            ChipOne
          </Badge>
          <Badge variant="neutral" onPress={() => {}}>
            ChipTwo
          </Badge>
        </Marquee>

        {/* 3. pauseOnHover + duration/speed/reverse test target */}
        <Marquee
          testID="marquee-hover"
          pauseOnHover={true}
          offsetValue={hoverOffset}
          duration={duration()}
          speed={speed()}
          reverse={reverse()}
          gap={20}
          onMouseEnter={() => hoverEvents.set(hoverEvents() + 1)}
          onMouseLeave={() => leaveEvents.set(leaveEvents() + 1)}
        >
          <View
            testID="marquee-hover-item-1"
            class="px-4 py-1 border-2 border-border bg-primary"
          >
            <Text class="text-sm font-bold text-primary-foreground">Item-1</Text>
          </View>
          <View
            testID="marquee-hover-item-2"
            class="px-4 py-1 border-2 border-border bg-secondary"
          >
            <Text class="text-sm font-bold text-foreground">Item-2</Text>
          </View>
          <View
            testID="marquee-hover-item-3"
            class="px-4 py-1 border-2 border-border bg-primary"
          >
            <Text class="text-sm font-bold text-primary-foreground">Item-3</Text>
          </View>
        </Marquee>

        {/* 4. Custom class, trackClass, and RTL container */}
        <View
          testID="marquee-rtl-wrap"
          style={{ direction: isRtl() ? "rtl" : "ltr" }}
        >
          <Marquee
            testID="marquee-rtl"
            class="bg-primary"
            trackClass="py-1"
            gap={16}
          >
            <Text testID="marquee-rtl-first" class="text-sm font-bold text-primary-foreground">
              RTL-First
            </Text>
            <Text testID="marquee-rtl-second" class="text-sm font-bold text-primary-foreground">
              RTL-Second
            </Text>
            <Text testID="marquee-rtl-third" class="text-sm font-bold text-primary-foreground">
              RTL-Third
            </Text>
          </Marquee>
        </View>

        {/* 5. Narrow box for reducedMotion horizontal Scroll verification */}
        <View testID="marquee-narrow-wrap" class="w-48">
          <Marquee
            testID="marquee-narrow"
            gap={16}
          >
            <Badge testID="marquee-narrow-1" variant="default">
              Segment-One
            </Badge>
            <Badge testID="marquee-narrow-2" variant="neutral">
              Segment-Two
            </Badge>
            <Badge testID="marquee-narrow-3" variant="default">
              Segment-Three
            </Badge>
            <Badge testID="marquee-narrow-4" variant="neutral">
              Segment-Four
            </Badge>
          </Marquee>
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(MarqueeFixture);
