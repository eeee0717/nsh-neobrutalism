import { Text, View } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Input,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Empty class="max-w-md">
      <EmptyHeader>
        <EmptyTitle>404 - Not Found</EmptyTitle>
        <EmptyDescription>
          The page you&apos;re looking for doesn&apos;t exist. Try searching for what you need
          below.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <View class="flex-row flex w-full items-center gap-2">
          <Input placeholder="Try searching for pages..." />
          <Button variant="noShadow" size="sm">
            Search
          </Button>
        </View>
        <EmptyDescription>
          Need help?
          <Text>Contact support</Text>
        </EmptyDescription>
      </EmptyContent>
    </Empty>
  );
}
