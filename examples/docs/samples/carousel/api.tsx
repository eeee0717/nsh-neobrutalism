import { Text, View, signal, windowSize } from "nsh";
import {
  Card,
  CardContent,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "nsh-neobrutalism";

export default function Example() {
  const slide = signal(0);
  return (
    <View class="w-full items-center px-12">
      <Carousel index={slide()} onChange={({ index }) => slide.set(index)} class="w-full" style={{ maxWidth: windowSize().width >= 600 ? 320 : 160 }}>
        <CarouselContent class="w-full aspect-square">
          {[1, 2, 3, 4, 5].map((number) => (
            <CarouselItem class="w-full p-1">
              <Card class="w-full aspect-square p-0 shadow-none">
                <CardContent class="flex-1 items-center justify-center p-6">
                  <Text class="text-4xl font-bold">{number}</Text>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious class="absolute top-1/2 -start-12 -mt-4" />
        <CarouselNext class="absolute top-1/2 -end-12 -mt-4" />
      </Carousel>
      <Text class="py-2 text-sm">{`Slide ${slide() + 1} of 5`}</Text>
    </View>
  );
}
