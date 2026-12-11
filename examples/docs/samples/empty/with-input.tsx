import { Text, View, windowSize } from "nsh";
import { Link } from "nsh/base";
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
    <Empty class={windowSize().width >= 480 ? "max-w-md p-12" : "max-w-md"}>
      <EmptyHeader>
        <EmptyTitle>404 - Not Found</EmptyTitle>
        <EmptyDescription>
          The page you&apos;re looking for doesn&apos;t exist. Try searching for what you need
          below.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <View class="flex-row flex w-full items-center gap-2">
          <Input class="w-auto min-w-0 flex-1" placeholder="Try searching for pages..." />
          <Button class="shrink-0" variant="noShadow" size="sm">
            Search
          </Button>
        </View>
        <EmptyDescription>
          Need help?{" "}
          <Link href="#" openWith="app">
            <Text class="text-sm underline underline-offset-4">Contact support</Text>
          </Link>
        </EmptyDescription>
      </EmptyContent>
    </Empty>
  );
}
