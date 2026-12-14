import { mount, Scroll, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { ChevronLeft, ChevronRight } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import { Card, CardContent, CardHeader, CardTitle } from "nsh-neobrutalism/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPaginationItem,
  CarouselPrevious,
} from "nsh-neobrutalism/carousel";
import { applyPalette } from "nsh-neobrutalism/theme";

function CarouselFixture() {
  const uncontrolledIndex = signal(0);
  const controlledIndex = signal(1);
  const focusState = signal("blurred");
  const verticalIndex = signal(0);
  const rtlIndex = signal(0);
  const rtlFocus = signal("blurred");
  const pairIndex = signal(0);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-6 max-w-2xl">
        <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
          <Text testID="car-uncontrolled-log" class="text-xs font-bold text-foreground">
            {`Uncontrolled: ${uncontrolledIndex()}`}
          </Text>
          <Text testID="car-controlled-log" class="text-xs font-bold text-foreground">
            {`Controlled: ${controlledIndex()}`}
          </Text>
          <Text testID="car-focus-log" class="text-xs font-bold text-foreground">
            {`Focus: ${focusState()}`}
          </Text>
          <Text testID="car-vertical-log" class="text-xs font-bold text-foreground">
            {`Vertical: ${verticalIndex()}`}
          </Text>
          <Text testID="car-rtl-log" class="text-xs font-bold text-foreground">
            {`RTL: ${rtlIndex()} (${rtlFocus()})`}
          </Text>
          <Text testID="car-palette-log" class="text-xs text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        {/* 1. Uncontrolled horizontal carousel with bounds + pagination + shadowed cards */}
        <View class="gap-2">
          <Text class="text-sm font-bold text-foreground">
            Uncontrolled Horizontal (Non-Looping)
          </Text>
          <Carousel
            testID="car-uncontrolled"
            defaultIndex={0}
            accessibilityLabel="Featured slides"
            onChange={({ index }) => uncontrolledIndex.set(index)}
            onFocus={() => focusState.set("focused")}
            onBlur={() => focusState.set("blurred")}
          >
            <CarouselContent testID="car-uncontrolled-content" class="h-40">
              <CarouselItem testID="car-slide-0" accessibilityLabel="Slide 1 of 3">
                <Card testID="car-card-0" class="h-full bg-primary text-primary-foreground">
                  <CardHeader>
                    <CardTitle class="text-primary-foreground">Slide Alpha</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Text class="text-sm text-primary-foreground">First shadowed slide</Text>
                  </CardContent>
                </Card>
              </CarouselItem>
              <CarouselItem testID="car-slide-1" accessibilityLabel="Slide 2 of 3">
                <Card testID="car-card-1" class="h-full bg-secondary">
                  <CardHeader>
                    <CardTitle>Slide Beta</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Text class="text-sm text-foreground">Second shadowed slide</Text>
                  </CardContent>
                </Card>
              </CarouselItem>
              <CarouselItem testID="car-slide-2" accessibilityLabel="Slide 3 of 3">
                <Card testID="car-card-2" class="h-full bg-primary text-primary-foreground">
                  <CardHeader>
                    <CardTitle class="text-primary-foreground">Slide Gamma</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Text class="text-sm text-primary-foreground">Third shadowed slide</Text>
                  </CardContent>
                </Card>
              </CarouselItem>
            </CarouselContent>

            <View class="flex flex-row items-center justify-between">
              <CarouselPrevious testID="car-prev" />
              <CarouselPagination testID="car-pagination" accessibilityLabel="Slide selector">
                <CarouselPaginationItem testID="car-dot-0" index={0} />
                <CarouselPaginationItem testID="car-dot-1" index={1} />
                <CarouselPaginationItem testID="car-dot-2" index={2} />
              </CarouselPagination>
              <CarouselNext testID="car-next" />
            </View>
          </Carousel>
        </View>

        {/* 2. Controlled looping carousel with custom icon overrides & numbered pagination */}
        <View class="gap-2">
          <Text class="text-sm font-bold text-foreground">
            Controlled Looping + Custom Icons
          </Text>
          <Carousel
            testID="car-looping"
            index={controlledIndex()}
            looping
            accessibilityLabel="Looping slides"
            onChange={({ index }) => controlledIndex.set(index)}
          >
            <CarouselContent testID="car-looping-content" class="h-28">
              <CarouselItem testID="car-loop-0">
                <View class="h-full border-2 border-border rounded-(--radius) bg-background p-3 justify-center">
                  <Text class="font-bold text-foreground">Loop One</Text>
                </View>
              </CarouselItem>
              <CarouselItem testID="car-loop-1">
                <View class="h-full border-2 border-border rounded-(--radius) bg-primary p-3 justify-center">
                  <Text class="font-bold text-primary-foreground">Loop Two</Text>
                </View>
              </CarouselItem>
              <CarouselItem testID="car-loop-2">
                <View class="h-full border-2 border-border rounded-(--radius) bg-background p-3 justify-center">
                  <Text class="font-bold text-foreground">Loop Three</Text>
                </View>
              </CarouselItem>
            </CarouselContent>

            <View class="flex flex-row items-center justify-between">
              <CarouselPrevious
                testID="car-loop-prev"
                accessibilityLabel="Loop previous"
                icon={<Icon icon={ChevronLeft} size={16} />}
              />
              <CarouselPagination testID="car-loop-pagination">
                <CarouselPaginationItem testID="car-num-0" index={0}>
                  1
                </CarouselPaginationItem>
                <CarouselPaginationItem testID="car-num-1" index={1}>
                  2
                </CarouselPaginationItem>
                <CarouselPaginationItem testID="car-num-2" index={2}>
                  3
                </CarouselPaginationItem>
              </CarouselPagination>
              <CarouselNext
                testID="car-loop-next"
                accessibilityLabel="Loop next"
                icon={<Icon icon={ChevronRight} size={16} />}
              />
            </View>
          </Carousel>
        </View>

        {/* 3. Vertical carousel (via orientation="vertical" alias) */}
        <View class="gap-2">
          <Text class="text-sm font-bold text-foreground">
            Vertical Orientation
          </Text>
          <Carousel
            testID="car-vertical"
            orientation="vertical"
            accessibilityLabel="Vertical slides"
            onChange={({ index }) => verticalIndex.set(index)}
            onFocus={() => focusState.set("vertical")}
            onBlur={() => focusState.set("blurred")}
          >
            <CarouselContent testID="car-vertical-content" class="h-36">
              <CarouselItem testID="car-v-0" class="h-full">
                <View class="h-full border-2 border-border rounded-(--radius) bg-primary p-3 justify-center shadow-[4px_4px_0_0_var(--border)]">
                  <Text class="font-bold text-primary-foreground">Vertical Top</Text>
                </View>
              </CarouselItem>
              <CarouselItem testID="car-v-1" class="h-full">
                <View class="h-full border-2 border-border rounded-(--radius) bg-background p-3 justify-center shadow-[4px_4px_0_0_var(--border)]">
                  <Text class="font-bold text-foreground">Vertical Middle</Text>
                </View>
              </CarouselItem>
              <CarouselItem testID="car-v-2" class="h-full">
                <View class="h-full border-2 border-border rounded-(--radius) bg-primary p-3 justify-center shadow-[4px_4px_0_0_var(--border)]">
                  <Text class="font-bold text-primary-foreground">Vertical Bottom</Text>
                </View>
              </CarouselItem>
            </CarouselContent>

            <View class="flex flex-row items-center gap-2">
              <CarouselPrevious testID="car-v-prev" accessibilityLabel="Vertical previous" />
              <CarouselNext testID="car-v-next" accessibilityLabel="Vertical next" />
            </View>
          </Carousel>
        </View>

        {/* 4. Native RTL Carousel */}
        <View class="gap-2" style={{ direction: "rtl" }}>
          <Text class="text-sm font-bold text-foreground">RTL Carousel</Text>
          <Carousel
            testID="car-rtl"
            style={{ direction: "rtl" }}
            accessibilityLabel="RTL slides"
            onChange={({ index }) => rtlIndex.set(index)}
            onFocus={() => rtlFocus.set("focused")}
            onBlur={() => rtlFocus.set("blurred")}
          >
            <CarouselContent testID="car-rtl-content" class="h-24">
              <CarouselItem testID="car-rtl-0">
                <View class="h-full border-2 border-border rounded-(--radius) bg-background p-3 justify-center">
                  <Text class="font-bold text-foreground">RTL Slide 1</Text>
                </View>
              </CarouselItem>
              <CarouselItem testID="car-rtl-1">
                <View class="h-full border-2 border-border rounded-(--radius) bg-primary p-3 justify-center">
                  <Text class="font-bold text-primary-foreground">RTL Slide 2</Text>
                </View>
              </CarouselItem>
            </CarouselContent>
            <View class="flex flex-row items-center justify-between">
              <CarouselPrevious testID="car-rtl-prev" accessibilityLabel="RTL previous" />
              <CarouselNext testID="car-rtl-next" accessibilityLabel="RTL next" />
            </View>
          </Carousel>
        </View>

        <Button
          testID="car-palette-emerald"
          label="Switch Emerald"
          size="sm"
          variant="neutral"
          onPress={() => {
            applyPalette("emerald");
            paletteLabel.set("emerald");
          }}
        />
        <Carousel testID="rtl-pairs" style={{ direction: "rtl" }} index={pairIndex()} onChange={({ index }) => pairIndex.set(index)}>
          <Text testID="pair-index">{`Pair index: ${pairIndex()}`}</Text>
          <CarouselContent class="h-16">
            {[1, 2, 3, 4].map(page => <CarouselItem class="basis-1/2"><Text>{`Card ${page}`}</Text></CarouselItem>)}
          </CarouselContent>
          <CarouselNext testID="pair-next" />
          <CarouselPagination>
            {[0, 1, 2, 3].map(index => <CarouselPaginationItem index={index} testID={`pair-dot-${index}`} />)}
          </CarouselPagination>
        </Carousel>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(CarouselFixture);
