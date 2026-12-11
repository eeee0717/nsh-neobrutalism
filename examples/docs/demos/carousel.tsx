import { signal, Text, View } from "nsh";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPaginationItem,
  CarouselPrevious,
} from "nsh-neobrutalism";

const SLIDES = [
  { title: "01 / Bold Borders", body: "Crisp 2px black outlines with zero-blur hard offset shadows." },
  { title: "02 / Live Palettes", body: "Switch across all 30 monochromatic and duotone palettes live." },
  { title: "03 / Native Gestures", body: "Swipe, wheel, keyboard arrows, Home/End, and auto-disabling bounds." },
  { title: "04 / Shadow Clearance", body: "CarouselContent reserves >= 4px inner clearance so slide shadows never clip." },
];

/** Isolated showcase demo for `Carousel` covering horizontal pagination, looping multi-slide view, and vertical axis. */
export function CarouselDemo() {
  const activeSlide = signal(0);
  const loopSlide = signal(0);

  return (
    <View testID="demo-carousel" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Horizontal Carousel with Pagination</CardTitle>
          <CardDescription>
            Non-looping slide deck with auto-disabled bounds, pagination dots, and unclipped 4px shadowed cards.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text class="text-xs font-bold text-foreground">
            {`Active slide: ${activeSlide() + 1} of ${SLIDES.length}`}
          </Text>
          <Carousel
            testID="demo-carousel-basic"
            index={activeSlide()}
            accessibilityLabel="Feature highlights"
            onChange={({ index }) => activeSlide.set(index)}
          >
            <CarouselContent class="h-36">
              {SLIDES.map((slide, idx) => (
                <CarouselItem accessibilityLabel={`Slide ${idx + 1} of ${SLIDES.length}`}>
                  <Card
                    class={
                      idx % 2 === 0
                        ? "h-full bg-primary text-primary-foreground"
                        : "h-full bg-secondary"
                    }
                  >
                    <CardHeader>
                      <CardTitle class={idx % 2 === 0 ? "text-primary-foreground" : undefined}>
                        {slide.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Text
                        class={
                          idx % 2 === 0
                            ? "text-sm text-primary-foreground"
                            : "text-sm text-foreground"
                        }
                      >
                        {slide.body}
                      </Text>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>

            <View class="flex flex-row items-center justify-between">
              <CarouselPrevious />
              <CarouselPagination>
                {SLIDES.map((_, idx) => (
                  <CarouselPaginationItem index={idx} />
                ))}
              </CarouselPagination>
              <CarouselNext />
            </View>
          </Carousel>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Looping Multi-Slide Deck & Numbered Pagination</CardTitle>
          <CardDescription>
            Continuous wrap-around navigation with numbered pagination buttons and 2-per-view basis-1/2 slides.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Carousel
            testID="demo-carousel-looping"
            index={loopSlide()}
            looping
            accessibilityLabel="Looping cards"
            onChange={({ index }) => loopSlide.set(index)}
          >
            <CarouselContent class="h-28">
              {[1, 2, 3, 4].map((num) => (
                <CarouselItem class="basis-1/2">
                  <View class="h-full border-2 border-border rounded-(--radius) bg-background p-3 justify-center shadow-[4px_4px_0_0_var(--border)]">
                    <Text class="text-sm font-bold text-foreground">{`Card #${num}`}</Text>
                  </View>
                </CarouselItem>
              ))}
            </CarouselContent>
            <View class="flex flex-row items-center justify-between">
              <CarouselPrevious />
              <CarouselPagination>
                {[0, 1, 2, 3].map((idx) => (
                  <CarouselPaginationItem index={idx}>{idx + 1}</CarouselPaginationItem>
                ))}
              </CarouselPagination>
              <CarouselNext />
            </View>
          </Carousel>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vertical Axis</CardTitle>
          <CardDescription>
            Vertical carousel with ArrowUp/ArrowDown Chrome Icons and keyboard Up/Down paging.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Carousel
            testID="demo-carousel-vertical"
            axis="vertical"
            accessibilityLabel="Vertical steps"
          >
            <CarouselContent class="h-32">
              {["Step 1: Define Tokens", "Step 2: Compose Slots", "Step 3: Verify Tier 1"].map(
                (label, idx) => (
                  <CarouselItem class="h-full">
                    <View
                      class={
                        idx % 2 === 0
                          ? "h-full border-2 border-border rounded-(--radius) bg-primary p-4 justify-center shadow-[4px_4px_0_0_var(--border)]"
                          : "h-full border-2 border-border rounded-(--radius) bg-secondary p-4 justify-center shadow-[4px_4px_0_0_var(--border)]"
                      }
                    >
                      <Text
                        class={
                          idx % 2 === 0
                            ? "text-sm font-bold text-primary-foreground"
                            : "text-sm font-bold text-foreground"
                        }
                      >
                        {label}
                      </Text>
                    </View>
                  </CarouselItem>
                ),
              )}
            </CarouselContent>
            <View class="flex flex-row items-center gap-2">
              <CarouselPrevious />
              <CarouselNext />
            </View>
          </Carousel>
        </CardContent>
      </Card>
    </View>
  );
}
