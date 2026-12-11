import { Text, View } from "nsh";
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
  return (
    <View class="w-full items-center px-12">
      <Carousel class="w-full max-w-[200px]">
        <CarouselContent class="w-full aspect-square">
          {[1, 2, 3, 4, 5].map((number) => (
            <CarouselItem class="w-full p-2.5">
              <Card class="w-full aspect-square p-0">
                <CardContent class="flex-1 items-center justify-center p-4">
                  <Text class="text-3xl font-medium">{number}</Text>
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
