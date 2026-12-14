import { mount, Scroll, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bell, ChevronRight, Folder, ShieldCheck } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import {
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
} from "nsh-neobrutalism/item";
import { applyPalette } from "nsh-neobrutalism/theme";

function ItemFixture() {
  const pressCount = signal(0);
  const disabledPressCount = signal(0);
  const paletteLabel = signal("green");

  return (
    <Scroll testID="item-scroll" class="flex-1 bg-background p-4">
      <View class="gap-3.5 max-w-2xl">
        <View class="flex flex-row flex-wrap items-center gap-4">
          <Text testID="item-press-log" class="text-xs font-bold text-foreground">
            {`Pressed: ${pressCount()}`}
          </Text>
          <Text testID="item-disabled-log" class="text-xs font-bold text-foreground">
            {`Disabled: ${disabledPressCount()}`}
          </Text>
          <Text testID="item-palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <Button
            testID="item-palette-emerald"
            size="sm"
            variant="neutral"
            label="Switch Emerald"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          />
        </View>

        {/* 1. Variants + Media + Actions + Separator inside ItemGroup */}
        <ItemGroup testID="item-group-variants" accessibilityLabel="Project items">
          <Item testID="item-variant-default" variant="default">
            <ItemMedia testID="item-media-default" variant="default">
              <Icon icon={Folder} size={20} class="text-foreground" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Default Variant</ItemTitle>
              <ItemDescription>Transparent surface with clean row spacing.</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button testID="item-default-action" size="sm" variant="neutral" label="Open" />
            </ItemActions>
          </Item>

          <ItemSeparator testID="item-separator-line" />

          <Item testID="item-variant-outline" variant="outline">
            <ItemMedia testID="item-media-icon" variant="icon">
              <Icon icon={ShieldCheck} size={18} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Outline Variant</ItemTitle>
              <ItemDescription>2px border, secondary surface, and 4px hard shadow.</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button testID="item-outline-action" size="sm" label="Verify" />
            </ItemActions>
          </Item>

          <Item testID="item-variant-muted" variant="muted">
            <ItemMedia testID="item-media-image" variant="image">
              <View class="size-full items-center justify-center bg-primary">
                <Text class="text-xs font-bold text-primary-foreground">NB</Text>
              </View>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Muted Variant</ItemTitle>
              <ItemDescription>Tinted palette background with crisp 2px border.</ItemDescription>
            </ItemContent>
          </Item>
        </ItemGroup>

        {/* 2. Sizes propagation via context() (default, sm, xs) */}
        <View class="gap-3">
          <Item testID="item-size-default" variant="outline" size="default">
            <ItemMedia testID="item-media-size-default" variant="icon">
              <Icon icon={Bell} size={16} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle testID="item-title-size-default">Default Size Item</ItemTitle>
              <ItemDescription>Full 16px padding and 36px icon frame.</ItemDescription>
            </ItemContent>
          </Item>

          <Item testID="item-size-sm" variant="outline" size="sm">
            <ItemMedia testID="item-media-size-sm" variant="icon">
              <Icon icon={Bell} size={15} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle testID="item-title-size-sm">Small Size Item</ItemTitle>
              <ItemDescription>Compact 12px/16px padding and 32px icon frame.</ItemDescription>
            </ItemContent>
          </Item>

          <Item testID="item-size-xs" variant="outline" size="xs">
            <ItemMedia testID="item-media-size-xs" variant="icon">
              <Icon icon={Bell} size={14} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle testID="item-title-size-xs">Extra-Small Size Item</ItemTitle>
              <ItemDescription>Dense 10px/12px padding and 28px icon frame.</ItemDescription>
            </ItemContent>
          </Item>
        </View>

        {/* 3. Header + Footer + Interactive Pressable + Disabled */}
        <Item
          testID="item-pressable"
          variant="outline"
          accessibilityLabel="Interactive notification item"
          onPress={() => pressCount.update((n) => n + 1)}
        >
          <ItemHeader testID="item-slot-header">
            <Text class="text-xs font-bold text-foreground">RELEASE NOTE</Text>
            <Text class="text-xs font-medium text-foreground">v0.3</Text>
          </ItemHeader>
          <ItemMedia variant="icon">
            <Icon icon={Bell} size={16} />
          </ItemMedia>
          <ItemContent testID="item-slot-content">
            <ItemTitle>Pressable Item with Header & Footer</ItemTitle>
            <ItemDescription>Click or press Enter/Space to trigger onPress.</ItemDescription>
          </ItemContent>
          <ItemActions testID="item-slot-actions">
            <Icon icon={ChevronRight} size={16} class="text-foreground" />
          </ItemActions>
          <ItemFooter testID="item-slot-footer">
            <Text class="text-xs text-foreground">Updated today</Text>
            <Text class="text-xs font-bold text-foreground">Ready</Text>
          </ItemFooter>
        </Item>

        <Item
          testID="item-disabled"
          variant="outline"
          disabled
          accessibilityLabel="Disabled interactive item"
          onPress={() => disabledPressCount.update((n) => n + 1)}
        >
          <ItemContent>
            <ItemTitle>Disabled Pressable Item</ItemTitle>
            <ItemDescription>Rejects pointer and keyboard activation.</ItemDescription>
          </ItemContent>
        </Item>

        {/* 4. Native RTL layout mirroring */}
        <Item
          testID="item-rtl"
          variant="outline"
          style={{ direction: "rtl" }}
          accessibilityLabel="RTL mirrored item"
        >
          <ItemMedia testID="item-rtl-media" variant="icon">
            <Icon icon={Folder} size={16} />
          </ItemMedia>
          <ItemContent testID="item-rtl-content">
            <ItemTitle>RTL Mirrored Row</ItemTitle>
            <ItemDescription>Media moves to the right and Actions move to the left.</ItemDescription>
          </ItemContent>
          <ItemActions testID="item-rtl-actions">
            <Button size="xs" variant="neutral" label="Go" />
          </ItemActions>
        </Item>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(ItemFixture);
