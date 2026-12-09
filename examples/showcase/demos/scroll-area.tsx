import { signal, Text, View } from "nsh";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ScrollArea,
} from "nsh-neobrutalism";

const CHANGELOG_TAGS = [
  "v0.3.0-alpha.1 — Core Primitives",
  "v0.3.0-alpha.2 — Toggle & ToggleGroup",
  "v0.3.0-alpha.3 — InputOTP & Calendar",
  "v0.3.0-alpha.4 — Combobox & Command",
  "v0.3.0-alpha.5 — ButtonGroup & InputGroup",
  "v0.3.0-alpha.6 — Carousel & Sidebar",
  "v0.3.0-alpha.7 — ScrollArea & ScrollBar",
  "v0.3.0-alpha.8 — Resizable Split Panes",
  "v0.3.0-beta.1 — Accessibility Audit",
  "v0.3.0-beta.2 — macOS Snapshot Review",
];

const ARTWORKS = [
  { title: "Brutalist Grid", artist: "Studio A", accent: true },
  { title: "Offset Shadow", artist: "Studio B", accent: false },
  { title: "Hard Border", artist: "Studio C", accent: true },
  { title: "Monochrome", artist: "Studio D", accent: false },
  { title: "Duotone Mint", artist: "Studio E", accent: true },
];

/** Isolated showcase demo for `ScrollArea` and `ScrollBar`. */
export function ScrollAreaDemo() {
  const verticalY = signal(0);
  const horizontalX = signal(0);

  return (
    <View testID="demo-scroll-area" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Vertical ScrollArea</CardTitle>
          <CardDescription>
            Linked Neobrutalism ScrollBar over nsh Scroll with &gt;= 4px inner clearance so shadowed cards never clip.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text class="text-xs font-bold text-foreground">
            {`Scroll offset Y: ${Math.round(verticalY())}px`}
          </Text>
          <ScrollArea
            testID="demo-scroll-area-vertical"
            class="h-60 w-full max-w-md bg-background"
            contentClass="gap-2.5"
            onScroll={(e) => verticalY.set(e.offset.y)}
          >
            {CHANGELOG_TAGS.map((tag, idx) => (
              <View
                class={
                  idx % 2 === 0
                    ? "rounded-(--radius) border-2 border-border bg-primary p-3 shadow-[4px_4px_0_0_var(--border)]"
                    : "rounded-(--radius) border-2 border-border bg-secondary p-3 shadow-[4px_4px_0_0_var(--border)]"
                }
              >
                <Text
                  class={
                    idx % 2 === 0
                      ? "text-xs font-bold text-primary-foreground"
                      : "text-xs font-bold text-foreground"
                  }
                >
                  {tag}
                </Text>
              </View>
            ))}
          </ScrollArea>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Horizontal ScrollArea</CardTitle>
          <CardDescription>
            Horizontal ScrollArea with bottom-docked ScrollBar and unclipped 4px shadowed gallery cards.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text class="text-xs font-bold text-foreground">
            {`Scroll offset X: ${Math.round(horizontalX())}px`}
          </Text>
          <ScrollArea
            testID="demo-scroll-area-horizontal"
            orientation="horizontal"
            class="h-40 w-full max-w-lg bg-background"
            contentClass="gap-3"
            onScroll={(e) => horizontalX.set(e.offset.x)}
          >
            {ARTWORKS.map((art) => (
              <View
                class={
                  art.accent
                    ? "w-44 h-28 shrink-0 rounded-(--radius) border-2 border-border bg-primary p-3 justify-between shadow-[4px_4px_0_0_var(--border)]"
                    : "w-44 h-28 shrink-0 rounded-(--radius) border-2 border-border bg-secondary p-3 justify-between shadow-[4px_4px_0_0_var(--border)]"
                }
              >
                <Badge variant={art.accent ? "neutral" : "default"}>{art.artist}</Badge>
                <Text
                  class={
                    art.accent
                      ? "text-sm font-bold text-primary-foreground"
                      : "text-sm font-bold text-foreground"
                  }
                >
                  {art.title}
                </Text>
              </View>
            ))}
          </ScrollArea>
        </CardContent>
      </Card>
    </View>
  );
}
