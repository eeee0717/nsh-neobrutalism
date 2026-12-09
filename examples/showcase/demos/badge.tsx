import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Check, Sparkles } from "nsh-icon-lucide";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Badge` covering static variants, Content Icons, and interactive button/link modes. */
export function BadgeDemo() {
  const clicks = signal(0);
  const lastLink = signal("None");

  return (
    <View testID="demo-badge" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Static & Icon Badges</CardTitle>
          <CardDescription>
            Compact default and neutral tags with open JSX children and Content Icons.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="flex flex-row flex-wrap items-center gap-3">
            <Badge testID="demo-badge-default">Default</Badge>
            <Badge testID="demo-badge-neutral" variant="neutral">
              Neutral
            </Badge>
            <Badge>
              <Icon icon={Sparkles} size={12} />
              <Text>New Release</Text>
            </Badge>
            <Badge variant="neutral">
              <Icon icon={Check} size={12} />
              <Text>Verified</Text>
            </Badge>
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interactive Badges</CardTitle>
          <CardDescription>
            Press and link badges with focus-visible ring-offset-2 and zero transition-all.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text testID="demo-badge-clicks" class="text-sm font-bold text-foreground">
            {`Interactive clicks: ${clicks()}`}
          </Text>
          <Text class="text-xs text-foreground">
            {`Last opened link: ${lastLink()}`}
          </Text>
          <View class="flex flex-row flex-wrap items-center gap-3">
            <Badge
              testID="demo-badge-btn"
              onPress={() => clicks.update((n) => n + 1)}
            >
              Press Badge
            </Badge>
            <Badge
              variant="neutral"
              href="https://neobrutalism.dev"
              openWith="app"
              onOpen={({ href }) => lastLink.set(href)}
              onPress={() => clicks.update((n) => n + 1)}
            >
              Documentation
            </Badge>
            <Badge disabled onPress={() => clicks.update((n) => n + 1)}>
              Disabled
            </Badge>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
