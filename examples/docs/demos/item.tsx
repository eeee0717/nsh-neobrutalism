import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { BadgeCheck, ChevronRight, Folder, ShieldAlert, Sparkles } from "nsh-icon-lucide";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Item` covering variants, sizes, media, header/footer slots, and pressable rows. */
export function ItemDemo() {
  const selectedItem = signal("None");

  return (
    <View testID="demo-item" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Variants & Group Composition</CardTitle>
          <CardDescription>
            Structured list rows in default, outline, and muted variants with ItemSeparator and actions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ItemGroup>
            <Item variant="default">
              <ItemMedia variant="icon">
                <Icon icon={Folder} size={18} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Design Tokens</ItemTitle>
                <ItemDescription>
                  Built-in NSH slots with zero unknown-class warnings.
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button size="sm" variant="neutral" label="Inspect" />
              </ItemActions>
            </Item>

            <ItemSeparator />

            <Item variant="outline">
              <ItemMedia variant="icon">
                <Icon icon={BadgeCheck} size={18} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Two-Factor Authentication</ItemTitle>
                <ItemDescription>
                  Outline variant pairs 2px borders with a 4px hard offset shadow.
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Badge variant="default">Enabled</Badge>
              </ItemActions>
            </Item>

            <Item variant="muted">
              <ItemMedia variant="image">
                <View class="size-full items-center justify-center bg-primary">
                  <Text class="text-xs font-bold text-primary-foreground">NB</Text>
                </View>
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Palette Surface</ItemTitle>
                <ItemDescription>
                  Muted variant uses the active palette background tint.
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button size="sm" label="Edit" />
              </ItemActions>
            </Item>
          </ItemGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sizes & Interactive Pressable Items</CardTitle>
          <CardDescription>
            Size context propagates to media, spacing, and typography across default, sm, and xs presets.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text class="text-xs font-bold text-foreground">
            {`Last activated item: ${selectedItem()}`}
          </Text>

          <View class="gap-3">
            <Item
              variant="outline"
              size="default"
              onPress={() => selectedItem.set("Release v0.3")}
            >
              <ItemHeader>
                <Text class="text-xs font-bold text-foreground">CHANGELOG</Text>
                <Badge variant="neutral">New</Badge>
              </ItemHeader>
              <ItemMedia variant="icon">
                <Icon icon={Sparkles} size={16} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Interactive Release Item (default)</ItemTitle>
                <ItemDescription>
                  Supports Header, Media, Content, Actions, and Footer slots.
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Icon icon={ChevronRight} size={16} class="text-foreground" />
              </ItemActions>
              <ItemFooter>
                <Text class="text-xs text-foreground">17 new components</Text>
                <Text class="text-xs font-bold text-foreground">Open →</Text>
              </ItemFooter>
            </Item>

            <Item
              variant="outline"
              size="sm"
              onPress={() => selectedItem.set("Security Alert (sm)")}
            >
              <ItemMedia variant="icon">
                <Icon icon={ShieldAlert} size={15} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Compact Alert Row (sm)</ItemTitle>
                <ItemDescription>Propagates sm scale to icon frame and spacing.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Icon icon={ChevronRight} size={16} class="text-foreground" />
              </ItemActions>
            </Item>

            <Item variant="outline" size="xs">
              <ItemMedia variant="icon">
                <Icon icon={Folder} size={14} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Dense Metadata Row (xs)</ItemTitle>
                <ItemDescription>Tightest padding and typography scale.</ItemDescription>
              </ItemContent>
            </Item>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
