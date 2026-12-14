import { mount, Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "nsh-neobrutalism/tabs";
import { applyPalette } from "nsh-neobrutalism/theme";

function ForceMountCounter() {
  const localCount = signal(0);
  return (
    <View class="rounded-(--radius) border-2 border-border bg-background p-4 gap-2">
      <Text testID="tabs-forcemount-count" class="text-sm text-foreground">
        {`Analytics forceMount panel: ${localCount()}`}
      </Text>
      <BaseButton
        testID="tabs-forcemount-inc"
        onPress={() => localCount.update((n) => n + 1)}
        class="self-start rounded-(--radius) border-2 border-border bg-secondary px-2.5 py-1 text-xs font-bold text-foreground"
      >
        Increment Panel
      </BaseButton>
    </View>
  );
}

function TabsFixture() {
  const controlledValue = signal("overview");
  const changeCount = signal(0);
  const paletteLabel = signal("green");
  const forceMountActive = () => controlledValue() === "analytics";

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-6 max-w-2xl">
        {/* Uncontrolled default horizontal Tabs with a disabled trigger */}
        <Tabs defaultValue="account" testID="tabs-uncontrolled">
          <TabsList testID="tabs-default-list" accessibilityLabel="Account settings">
            <TabsTrigger testID="tabs-default-account" value="account">
              Account
            </TabsTrigger>
            <TabsTrigger testID="tabs-default-password" value="password">
              Password
            </TabsTrigger>
            <TabsTrigger testID="tabs-default-disabled" value="billing" disabled>
              Billing
            </TabsTrigger>
          </TabsList>
          <TabsContent testID="tabs-default-panel-account" value="account">
            <View class="rounded-(--radius) border-2 border-border bg-background p-4">
              <Text class="text-sm text-foreground">Account settings panel</Text>
            </View>
          </TabsContent>
          <TabsContent testID="tabs-default-panel-password" value="password">
            <View class="rounded-(--radius) border-2 border-border bg-background p-4">
              <Text class="text-sm text-foreground">Password security panel</Text>
            </View>
          </TabsContent>
          <TabsContent testID="tabs-default-panel-billing" value="billing">
            <View class="rounded-(--radius) border-2 border-border bg-background p-4">
              <Text class="text-sm text-foreground">Billing disabled panel</Text>
            </View>
          </TabsContent>
        </Tabs>

        {/* Line variant + controlled state + forceMount */}
        <View class="gap-2">
          <Text testID="tabs-controlled-readout" class="text-xs font-bold text-foreground">
            {`Controlled: ${controlledValue()} (${changeCount()})`}
          </Text>
          <Tabs
            value={controlledValue()}
            onValueChange={(next) => {
              controlledValue.set(next);
              changeCount.update((n) => n + 1);
            }}
            testID="tabs-controlled"
          >
            <TabsList
              variant="line"
              testID="tabs-line-list"
              accessibilityLabel="Workspace views"
            >
              <TabsTrigger testID="tabs-line-overview" value="overview">
                Overview
              </TabsTrigger>
              <TabsTrigger testID="tabs-line-analytics" value="analytics">
                Analytics
              </TabsTrigger>
            </TabsList>
            <TabsContent testID="tabs-line-panel-overview" value="overview">
              <View class="rounded-(--radius) border-2 border-border bg-background p-4">
                <Text class="text-sm text-foreground">Overview summary panel</Text>
              </View>
            </TabsContent>
            <TabsContent
              testID="tabs-line-panel-analytics"
              value="analytics"
              forceMount
              accessibilityLabel={
                forceMountActive() ? "Analytics panel active" : "Analytics panel hidden"
              }
            >
              <ForceMountCounter />
            </TabsContent>
          </Tabs>
        </View>

        {/* Vertical orientation Tabs */}
        <Tabs
          defaultValue="general"
          orientation="vertical"
          testID="tabs-vertical"
        >
          <TabsList testID="tabs-vertical-list" accessibilityLabel="Vertical sections">
            <TabsTrigger testID="tabs-vertical-general" value="general">
              General
            </TabsTrigger>
            <TabsTrigger testID="tabs-vertical-security" value="security">
              Security
            </TabsTrigger>
            <TabsTrigger testID="tabs-vertical-tokens" value="tokens">
              Tokens
            </TabsTrigger>
          </TabsList>
          <TabsContent testID="tabs-vertical-panel-general" value="general">
            <View class="rounded-(--radius) border-2 border-border bg-background p-4">
              <Text class="text-sm text-foreground">General vertical panel</Text>
            </View>
          </TabsContent>
          <TabsContent testID="tabs-vertical-panel-security" value="security">
            <View class="rounded-(--radius) border-2 border-border bg-background p-4">
              <Text class="text-sm text-foreground">Security vertical panel</Text>
            </View>
          </TabsContent>
          <TabsContent testID="tabs-vertical-panel-tokens" value="tokens">
            <View class="rounded-(--radius) border-2 border-border bg-background p-4">
              <Text class="text-sm text-foreground">Tokens vertical panel</Text>
            </View>
          </TabsContent>
        </Tabs>

        <View class="flex flex-row items-center justify-between gap-3">
          <Text testID="tabs-palette-label" class="text-sm font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <BaseButton
            testID="tabs-palette-amber"
            onPress={() => {
              applyPalette("amber");
              paletteLabel.set("amber");
            }}
            class="rounded-(--radius) border-2 border-border bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
          >
            Switch Amber
          </BaseButton>
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(TabsFixture);
