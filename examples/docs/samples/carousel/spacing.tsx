import { Text, View, windowSize } from "nsh";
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
  const wide = () => windowSize().width >= 600;
  return (
    <View class="w-full items-center px-12">
      <Carousel class="w-full" style={{ maxWidth: wide() ? 384 : 192 }}>
        <CarouselContent class="w-full">
          {[1, 2, 3, 4, 5].map((number) => (
            <CarouselItem class={wide() ? "basis-1/3 py-1 ps-2 pe-1" : "basis-1/2 py-1 ps-2 pe-1"}>
              <Card class="w-full aspect-square p-0 shadow-none">
                <CardContent class="flex-1 items-center justify-center p-0">
                  <Text class="text-2xl font-bold">{number}</Text>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious class="absolute top-1/2 -start-12 -mt-4" />
        <CarouselNext class="absolute top-1/2 -end-12 -mt-4" />
      </Carousel>
    </View>
  );
}
