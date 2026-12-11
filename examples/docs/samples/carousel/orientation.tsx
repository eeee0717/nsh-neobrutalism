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
    <View class="w-full items-center py-12">
      <Carousel axis="vertical" class="w-full max-w-xs">
        <CarouselContent class="h-[270px]">
          {[1, 2, 3, 4, 5].map((number) => (
            <CarouselItem class="basis-1/2 p-1">
              <Card class="flex-1 p-0 shadow-none">
                <CardContent class="flex-1 items-center justify-center p-6">
                  <Text class="text-3xl font-bold">{number}</Text>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious class="absolute -top-12 left-1/2 -ml-4" />
        <CarouselNext class="absolute -bottom-12 left-1/2 -ml-4" />
      </Carousel>
    </View>
  );
}
