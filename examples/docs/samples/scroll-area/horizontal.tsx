import { Image, Text, View } from "nsh";
import { ScrollArea } from "nsh-neobrutalism";

const photos = [
  {
    name: "Mountain landscape",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=320",
  },
  { name: "Forest", url: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=320" },
  { name: "Lake", url: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=320" },
];
export default function Example() {
  return (
    <ScrollArea orientation="horizontal" class="h-56 w-full max-w-sm rounded-(--radius) border-2 border-border bg-background shadow-[4px_4px_0_0_var(--border)]">
      <View class="flex-row gap-3 p-3">
        {photos.map((photo) => (
          <View class="gap-2">
            <Image
              src={photo.url}
              accessibilityLabel={photo.name}
              class="w-40 h-36 rounded-(--radius)"
            />
            <Text>{photo.name}</Text>
          </View>
        ))}
      </View>
    </ScrollArea>
  );
}
