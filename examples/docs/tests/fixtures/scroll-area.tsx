import { mount, Scroll, signal, Text, View, type ScrollRef } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { Card, CardContent, CardHeader, CardTitle } from "nsh-neobrutalism/card";
import { ScrollArea, ScrollBar } from "nsh-neobrutalism/scroll-area";
import { applyPalette } from "nsh-neobrutalism/theme";

const VERTICAL_ITEMS = Array.from({ length: 12 }, (_, idx) => ({
  id: `v-item-${idx + 1}`,
  title: `Release v0.3.${idx + 1}`,
  note: `Changelog entry #${idx + 1} inside vertical ScrollArea.`,
}));

const HORIZONTAL_ITEMS = Array.from({ length: 8 }, (_, idx) => ({
  id: `h-item-${idx + 1}`,
  title: `Card ${idx + 1}`,
  note: `Horizontal panel #${idx + 1}`,
}));

function ScrollAreaFixture() {
  let verticalRef: ScrollRef | undefined;
  const standaloneScrollRef = signal<ScrollRef | undefined>(undefined);
  const verticalOffset = signal(0);
  const horizontalOffset = signal(0);
  const paletteLabel = signal("green");

  return (
    <View class="flex-1 bg-secondary p-6 gap-5">
      <View class="flex flex-row flex-wrap items-center gap-4">
        <Text testID="sa-vertical-log" class="text-xs font-bold text-foreground">
          {`VerticalY: ${Math.round(verticalOffset())}`}
        </Text>
        <Text testID="sa-horizontal-log" class="text-xs font-bold text-foreground">
          {`HorizontalX: ${Math.round(horizontalOffset())}`}
        </Text>
        <Text testID="sa-palette-log" class="text-xs font-bold text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>
        <Button
          testID="sa-scroll-top"
          label="Scroll Top"
          size="sm"
          variant="neutral"
          onPress={() => verticalRef?.scrollTo({ y: 0, animated: false })}
        />
        <Button
          testID="sa-palette-emerald"
          label="Switch Emerald"
          size="sm"
          variant="neutral"
          onPress={() => {
            applyPalette("emerald");
            paletteLabel.set("emerald");
          }}
        />
      </View>

      {/* 1. Vertical ScrollArea with shadowed Card children & always-visible ScrollBar */}
      <View class="gap-2">
        <Text class="text-sm font-bold text-foreground">Vertical ScrollArea</Text>
        <ScrollArea
          testID="sa-vertical"
          viewportTestID="sa-vertical-viewport"
          scrollbarTestID="sa-vertical-bar"
          ref={(node) => {
            verticalRef = node;
          }}
          class="h-56 w-80 bg-background"
          contentClass="gap-3"
          onScroll={(e) => verticalOffset.set(e.offset.y)}
        >
          {VERTICAL_ITEMS.map((item, idx) => (
            <Card
              testID={`sa-${item.id}`}
              size="sm"
              class={idx === 0 ? "bg-primary text-primary-foreground" : "bg-secondary"}
            >
              <CardHeader>
                <CardTitle class={idx === 0 ? "text-primary-foreground" : undefined}>
                  {item.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Text
                  class={
                    idx === 0
                      ? "text-xs text-primary-foreground"
                      : "text-xs text-foreground"
                  }
                >
                  {item.note}
                </Text>
              </CardContent>
            </Card>
          ))}
        </ScrollArea>
      </View>

      {/* 2. Horizontal ScrollArea with shadowed cards */}
      <View class="gap-2">
        <Text class="text-sm font-bold text-foreground">Horizontal ScrollArea</Text>
        <ScrollArea
          testID="sa-horizontal"
          viewportTestID="sa-horizontal-viewport"
          scrollbarTestID="sa-horizontal-bar"
          orientation="horizontal"
          class="h-36 w-96 bg-background"
          contentClass="gap-3"
          onScroll={(e) => horizontalOffset.set(e.offset.x)}
        >
          {HORIZONTAL_ITEMS.map((item, idx) => (
            <View
              testID={`sa-${item.id}`}
              class={
                idx % 2 === 0
                  ? "w-36 h-24 shrink-0 rounded-(--radius) border-2 border-border bg-primary p-3 justify-between shadow-[4px_4px_0_0_var(--border)]"
                  : "w-36 h-24 shrink-0 rounded-(--radius) border-2 border-border bg-secondary p-3 justify-between shadow-[4px_4px_0_0_var(--border)]"
              }
            >
              <Text
                class={
                  idx % 2 === 0
                    ? "text-sm font-bold text-primary-foreground"
                    : "text-sm font-bold text-foreground"
                }
              >
                {item.title}
              </Text>
              <Text
                class={
                  idx % 2 === 0
                    ? "text-xs text-primary-foreground"
                    : "text-xs text-foreground"
                }
              >
                {item.note}
              </Text>
            </View>
          ))}
        </ScrollArea>
      </View>

      {/* 3. Hidden default scrollbar + RTL ScrollArea + standalone ScrollBar placement */}
      <View class="flex flex-row gap-4">
        <ScrollArea
          testID="sa-no-bar"
          scrollbarTestID="sa-no-bar-track"
          showScrollbar={false}
          class="h-28 w-40 bg-background"
          contentClass="gap-2"
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <View class="rounded-(--radius) border-2 border-border bg-secondary p-2">
              <Text class="text-xs font-medium text-foreground">{`Row ${n}`}</Text>
            </View>
          ))}
        </ScrollArea>

        <ScrollArea
          testID="sa-rtl-area"
          scrollbarTestID="sa-rtl-bar"
          scrollbarAccessibilityLabel="Custom RTL scrollbar"
          thumbClass="bg-foreground"
          style={{ direction: "rtl" }}
          class="h-28 w-44 bg-background"
          contentClass="gap-2"
        >
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <View
              testID={`sa-rtl-row-${n}`}
              class="rounded-(--radius) border-2 border-border bg-primary p-2"
            >
              <Text class="text-xs font-bold text-primary-foreground">
                {`RTL Item ${n}`}
              </Text>
            </View>
          ))}
        </ScrollArea>

        <View class="relative h-28 w-44 rounded-(--radius) border-2 border-border bg-background overflow-hidden">
          <Scroll
            ref={(node) => standaloneScrollRef.set(node)}
            scrollbar={false}
            class="flex-1 min-h-0"
            contentClass="gap-2 p-2 pe-5"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <View class="rounded-(--radius) border-2 border-border bg-secondary p-2">
                <Text class="text-xs font-medium text-foreground">{`Standalone ${n}`}</Text>
              </View>
            ))}
          </Scroll>
          <ScrollBar
            testID="sa-standalone-bar"
            scroll={standaloneScrollRef()}
            orientation="vertical"
            accessibilityLabel="Standalone scrollbar"
          />
        </View>
      </View>
    </View>
  );
}

applyPalette();
mount(ScrollAreaFixture);
