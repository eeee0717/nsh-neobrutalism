import { signal, Text, token, View, windowSize, type TextStyle, type ViewStyle } from "nsh";
import { Icon } from "nsh-icon";
import { Bell, CheckCircle2, ChevronsUpDown, GitPullRequest, Search, Send, Star } from "nsh-icon-lucide";
import {
  Alert, AlertDescription, AlertTitle, Avatar, Button, Checkbox,
  Collapsible, CollapsibleContent, CollapsibleTrigger, InputGroup, InputGroupAddon, InputGroupButton,
  InputGroupInput, InputGroupText, InputGroupTextarea, Item, ItemActions, ItemContent, ItemDescription,
  ItemGroup, ItemMedia, ItemTitle, Kbd, ScrollArea, Slider, Switch,
} from "nsh-neobrutalism";
import { ChartExampleCard } from "../charts/example";
import { type StylingSettings } from "./settings";

const panel = "w-full rounded-(--radius) border-2 border-border bg-secondary";

export function stylingPreviewStyles(settings: StylingSettings) {
  return {
    shadow: { boxShadow: `${settings.shadowX}px ${settings.shadowY}px 0 0 ${token("border")}` } satisfies ViewStyle,
    heading: { fontWeight: settings.heading } satisfies TextStyle,
    base: { fontWeight: settings.base } satisfies TextStyle,
  };
}

type PreviewProps = { styling: StylingSettings };

export function StylingControlsPreview(props: PreviewProps) {
  const styles = () => stylingPreviewStyles(props.styling);
  const volume = signal(40);
  const rows = [
    { title: "Notifications", description: "Get notified when someone mentions you.", enabled: true },
    { title: "Sounds", description: "Play a sound for new messages.", enabled: false },
  ];
  const prompt = signal("");
  const repository = (name: string) => (
    <View class={`${panel} px-4 py-3`}>
      <Text class="font-mono text-sm leading-5" style={styles().base}>{name}</Text>
    </View>
  );
  return (
    <View class="w-full gap-5">
      <View testID="styling-settings" class={`${panel} gap-5 p-4`}>
        {rows.map(row => (
          <View class="flex-row items-start justify-between gap-3">
            <View class="min-w-0 flex-1 gap-0.5">
              <Text class="text-sm leading-5" style={styles().heading}>{row.title}</Text>
              <Text class="text-sm leading-5" style={styles().base}>{row.description}</Text>
            </View>
            <Switch accessibilityLabel={row.title} defaultChecked={row.enabled} />
          </View>
        ))}
        <View class="flex-row items-start gap-2">
          <Checkbox accessibilityLabel="Subscribe to newsletter" defaultChecked />
          <View class="min-w-0 flex-1 gap-0.5">
            <Text class="text-sm leading-5" style={styles().heading}>Subscribe to newsletter</Text>
            <Text class="text-sm leading-5" style={styles().base}>Receive weekly updates about new components.</Text>
          </View>
        </View>
      </View>
      <InputGroup class="h-10 w-full">
        <InputGroupAddon class="pl-2">
          <Icon icon={Search} size={16} />
        </InputGroupAddon>
        <InputGroupInput class="px-1.5" style={styles().base} accessibilityLabel="Search components" placeholder="Search components..." />
        <InputGroupAddon align="inline-end" class="pr-2">
          <Kbd>⌘K</Kbd>
        </InputGroupAddon>
      </InputGroup>
      <Collapsible class="w-full">
        <View class="gap-2">
          <View class={`${panel} flex-row items-center justify-between gap-4 px-4 py-2`}>
            <Text class="shrink text-sm leading-5" style={styles().heading}>@peduarte starred 3 repositories</Text>
            <CollapsibleTrigger accessibilityLabel="Toggle repositories"
              class="h-9 w-9 bg-secondary p-0 shadow-none hover:translate-x-0 hover:translate-y-0 active:translate-x-0 active:translate-y-0">
              <Icon icon={ChevronsUpDown} size={16} />
            </CollapsibleTrigger>
          </View>
          {repository("@radix-ui/primitives")}
        </View>
        <CollapsibleContent class="gap-2 pt-2">
          {repository("@radix-ui/colors")}
          {repository("@stitches/react")}
        </CollapsibleContent>
      </Collapsible>
      <View class="w-full gap-2">
        <View class="flex-row items-center justify-between">
          <Text class="text-sm leading-5" style={styles().heading}>Volume</Text>
          <Text class="text-sm leading-5" style={styles().base}>{`${volume()}%`}</Text>
        </View>
        <Slider accessibilityLabel="Volume" value={volume()} onChange={({ value }) => { if (typeof value === "number") volume.set(value); }}
          max={100} step={1} class="px-0 py-0" trackClass="h-4" />
      </View>
      <Alert testID="styling-alert" class="bg-secondary" style={styles().shadow} icon={<Icon icon={CheckCircle2} size={16} />}>
        <AlertTitle style={styles().heading}>Success! Your changes have been saved</AlertTitle>
        <AlertDescription style={styles().base}>This is an alert with icon, title and description.</AlertDescription>
      </Alert>
      <InputGroup class="w-full flex-col flex-nowrap">
        <InputGroupTextarea class="h-20 min-h-0 w-full" style={styles().base} accessibilityLabel="Ask anything"
          placeholder="Ask anything..." value={prompt()} onChange={({ value }) => prompt.set(value)} />
        <InputGroupAddon align="block-end" class="justify-between border-t-2 border-border px-2.5 py-2">
          <InputGroupText><Text class="text-sm" style={styles().base}>Markdown supported</Text></InputGroupText>
          <InputGroupButton size="icon-sm" variant="noShadow" accessibilityLabel="Send prompt"
            onPress={() => prompt.set("")}>
            <Icon icon={Send} size={16} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}

const teammate = "\u004dia";
const conversation = [
  {
    name: teammate, time: "10:24 AM", initials: "MI",
    message: "I checked the latest deployment and the build failed while installing dependencies. Can you share the error from the logs?",
  },
  {
    name: "You", time: "10:26 AM", initials: "ME",
    message: "Sure, sending it over now. It looks like a peer dependency issue.",
  },
  {
    name: teammate, time: "10:31 AM", initials: "MI",
    message: "Got it. Pinning the version should fix it, I will push a patch in a minute.",
  },
];
const updates = [
  { icon: GitPullRequest, title: "Pull request opened", description: "Mia opened #128: pin peer dependency versions" },
  { icon: Star, title: "New star", description: "Your repository reached 1,000 stars" },
  { icon: Bell, title: "Reminder", description: "Release notes are due tomorrow" },
];

export function StylingMessagesPreview(props: PreviewProps) {
  const styles = () => stylingPreviewStyles(props.styling);
  return (
    <View class="w-full gap-5">
      <View class={`${panel} gap-5 p-4`} style={styles().shadow}>
        {conversation.map(row => {
          const sent = row.name === "You";
          return (
            <View class={sent ? "flex-row-reverse items-start gap-2" : "flex-row items-start gap-2"}>
              <Avatar class="outline-0 border-2 border-border" fallbackClass="bg-background" name={row.initials}
                fallback={<Text class="text-sm" style={styles().base}>{row.initials}</Text>} />
              <View class={sent ? "min-w-0 flex-1 items-end gap-2.5" : "min-w-0 flex-1 items-start gap-2.5"}>
                <Text class="px-3 text-xs leading-4" style={styles().base}>{row.name}</Text>
                <View class={`max-w-[80%] rounded-(--radius) border-2 border-border px-3 py-2.5 ${sent ? "bg-primary" : "bg-background"}`}>
                  <Text class="text-sm leading-5" style={styles().base}>{row.message}</Text>
                </View>
                <Text class="px-3 text-xs leading-4" style={styles().base}>{row.time}</Text>
              </View>
            </View>
          );
        })}
      </View>
      <ItemGroup class="w-full gap-3">
        {updates.map(row => (
          <Item class="w-full bg-secondary">
            <ItemMedia class="self-start"><Icon icon={row.icon} size={20} /></ItemMedia>
            <ItemContent>
              <ItemTitle style={styles().base}>{row.title}</ItemTitle>
              <ItemDescription style={styles().base}>{row.description}</ItemDescription>
            </ItemContent>
            <ItemActions><Button size="sm" variant="noShadow"><Text style={styles().base}>View</Text></Button></ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </View>
  );
}

const scrollText = "Jokester began sneaking into the castle in the middle of the night and leaving jokes all over the place: under the king's pillow, in his soup, even in the royal toilet. The king was furious, but he couldn't seem to stop Jokester. And then, one day, the people of the kingdom discovered that the jokes left by Jokester were so funny that they couldn't help but laugh. And once they started laughing, they couldn't stop.";
const barExample = { id: "styling-bar", family: "bar", variant: "multiple", title: "Bar Chart - Multiple" };

export function StylingChartPreview(props: PreviewProps) {
  const styles = () => stylingPreviewStyles(props.styling);
  return (
    <ChartExampleCard example={barExample} height={Math.round((windowSize().width - 8) * 0.5625 + 151)}
      appearance={styles()} />
  );
}

export function StylingScrollPreview(props: PreviewProps) {
  const styles = () => stylingPreviewStyles(props.styling);
  return (
    <ScrollArea class={`${panel} h-[300px]`} contentClass="p-4 pr-6" style={styles().shadow}>
      <Text class="text-base leading-6" style={styles().base}>{`${scrollText} ${scrollText}`}</Text>
    </ScrollArea>
  );
}
