import { mount, Scroll, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import {
  ChevronRight,
  Folder,
  Home,
  Inbox,
  Menu as MenuIcon,
  Plus,
  Search,
  Settings,
} from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
  type SidebarCollapsible,
  type SidebarSide,
  type SidebarVariant,
} from "nsh-neobrutalism/sidebar";
import { applyPalette } from "nsh-neobrutalism/theme";

function SidebarStatusReadout() {
  const { state, open, openMobile, isMobile, toggleSidebar } = useSidebar();
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Text testID="sidebar-state-log" class="text-xs font-bold text-foreground">
        {`State: ${state()} (${open() ? "open" : "closed"})`}
      </Text>
      <Text testID="sidebar-mobile-log" class="text-xs font-bold text-foreground">
        {`Mobile: ${isMobile() ? "yes" : "no"} (${openMobile() ? "open" : "closed"})`}
      </Text>
      <Button
        testID="sidebar-hook-toggle"
        size="xs"
        variant="neutral"
        label="Hook Toggle"
        onPress={toggleSidebar}
      />
    </View>
  );
}

function SidebarFixture() {
  const controlledOpen = signal(true);
  const side = signal<SidebarSide>("left");
  const variant = signal<SidebarVariant>("sidebar");
  const collapsible = signal<SidebarCollapsible>("icon");
  const activeItem = signal("home");
  const activeSub = signal("general");
  const searchValue = signal("");
  const actionClicks = signal(0);
  const groupActionClicks = signal(0);
  const paletteLabel = signal("green");
  const mountShortcutShell = signal(true);

  return (
    <View class="flex-1 bg-secondary">
      {/* Uncontrolled Provider with collapsible="icon" (or configurable side/variant/collapsible) */}
      <View class="h-[460px] w-full border-b-2 border-border">
        <SidebarProvider defaultOpen={true} mobileBreakpoint={520}>
          <If when={side() === "right"}>
            <SidebarInset testID="sidebar-inset" class="flex-1">
              <View class="p-3 gap-2 border-b-2 border-border bg-background">
                <View class="flex-row flex-wrap items-center gap-2">
                  <SidebarTrigger testID="sidebar-trigger" />
                  <SidebarStatusReadout />
                  <Text testID="sidebar-active-log" class="text-xs font-bold text-foreground">
                    {`Active: ${activeItem()} / ${activeSub()}`}
                  </Text>
                  <Text testID="sidebar-actions-log" class="text-xs font-bold text-foreground">
                    {`GroupActions: ${groupActionClicks()} | ItemActions: ${actionClicks()}`}
                  </Text>
                  <Text testID="sidebar-palette-log" class="text-xs font-bold text-foreground">
                    {`Palette: ${paletteLabel()}`}
                  </Text>
                </View>

                <View class="flex-row flex-wrap items-center gap-1.5">
                  <Button
                    testID="mode-side-left"
                    size="xs"
                    variant={side() === "left" ? "default" : "neutral"}
                    label="Left"
                    onPress={() => side.set("left")}
                  />
                  <Button
                    testID="mode-side-right"
                    size="xs"
                    variant={side() === "right" ? "default" : "neutral"}
                    label="Right"
                    onPress={() => side.set("right")}
                  />
                  <Button
                    testID="mode-variant-sidebar"
                    size="xs"
                    variant={variant() === "sidebar" ? "default" : "neutral"}
                    label="Sidebar"
                    onPress={() => variant.set("sidebar")}
                  />
                  <Button
                    testID="mode-variant-floating"
                    size="xs"
                    variant={variant() === "floating" ? "default" : "neutral"}
                    label="Floating"
                    onPress={() => variant.set("floating")}
                  />
                  <Button
                    testID="mode-variant-inset"
                    size="xs"
                    variant={variant() === "inset" ? "default" : "neutral"}
                    label="Inset"
                    onPress={() => variant.set("inset")}
                  />
                  <Button
                    testID="mode-collapsible-icon"
                    size="xs"
                    variant={collapsible() === "icon" ? "default" : "neutral"}
                    label="Icon"
                    onPress={() => collapsible.set("icon")}
                  />
                  <Button
                    testID="mode-collapsible-offcanvas"
                    size="xs"
                    variant={collapsible() === "offcanvas" ? "default" : "neutral"}
                    label="Offcanvas"
                    onPress={() => collapsible.set("offcanvas")}
                  />
                  <Button
                    testID="mode-collapsible-none"
                    size="xs"
                    variant={collapsible() === "none" ? "default" : "neutral"}
                    label="None"
                    onPress={() => collapsible.set("none")}
                  />
                  <Button
                    testID="switch-palette"
                    size="xs"
                    variant="neutral"
                    label="Emerald"
                    onPress={() => {
                      applyPalette("emerald");
                      paletteLabel.set("emerald");
                    }}
                  />
                  <Button
                    testID="toggle-shortcut-shell"
                    size="xs"
                    variant="neutral"
                    label={mountShortcutShell() ? "Unmount Controlled" : "Mount Controlled"}
                    onPress={() => mountShortcutShell.update((v) => !v)}
                  />
                </View>
              </View>

              <Scroll class="flex-1" contentClass="p-3 gap-2">
                <Text testID="sidebar-search-log" class="text-xs font-medium text-foreground">
                  {`Search: ${searchValue()}`}
                </Text>
                <Text class="text-xs text-foreground">
                  Main workspace content inside SidebarInset.
                </Text>
              </Scroll>
            </SidebarInset>
          </If>

          <Sidebar
            testID="sidebar-panel"
            accessibilityValue={{ text: "nav-panel" }}
            side={side()}
            variant={variant()}
            collapsible={collapsible()}
            mobileTitle="Navigation Drawer"
          >
            <SidebarHeader testID="sidebar-header">
              <Text class="text-sm font-bold text-foreground">Workspace</Text>
              <SidebarInput
                testID="sidebar-input"
                placeholder="Filter menu..."
                value={searchValue()}
                onChange={(e) => searchValue.set(e.value)}
              />
            </SidebarHeader>

            <SidebarContent testID="sidebar-content">
              <SidebarGroup testID="sidebar-group">
                <SidebarGroupLabel testID="sidebar-group-label">
                  Navigation
                </SidebarGroupLabel>
                <SidebarGroupAction
                  testID="sidebar-group-action"
                  accessibilityLabel="Add group item"
                  onPress={() => groupActionClicks.update((n) => n + 1)}
                >
                  <Icon icon={Plus} size={14} />
                </SidebarGroupAction>
                <SidebarGroupContent>
                  <SidebarMenu testID="sidebar-menu">
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        testID="menu-home"
                        isActive={activeItem() === "home"}
                        tooltip="Home Tooltip"
                        tooltipTestID="menu-home-tooltip"
                        onPress={() => activeItem.set("home")}
                      >
                        <Icon icon={Home} size={16} />
                        <Text>Home</Text>
                      </SidebarMenuButton>
                      <SidebarMenuBadge testID="menu-home-badge">3</SidebarMenuBadge>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <SidebarMenuButton
                        testID="menu-inbox"
                        variant="outline"
                        isActive={activeItem() === "inbox"}
                        tooltip="Inbox Tooltip"
                        tooltipTestID="menu-inbox-tooltip"
                        onPress={() => activeItem.set("inbox")}
                      >
                        <Icon icon={Inbox} size={16} />
                        <Text>Inbox</Text>
                      </SidebarMenuButton>
                      <SidebarMenuAction
                        testID="menu-inbox-action"
                        accessibilityLabel="Inbox options"
                        onPress={() => actionClicks.update((n) => n + 1)}
                      >
                        <Icon icon={ChevronRight} size={14} />
                      </SidebarMenuAction>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <SidebarMenuButton
                        testID="menu-projects"
                        isActive={activeItem() === "projects"}
                        onPress={() => activeItem.set("projects")}
                      >
                        <Icon icon={Folder} size={16} />
                        <Text>Projects</Text>
                      </SidebarMenuButton>
                      <SidebarMenuAction
                        testID="menu-projects-action"
                        showOnHover
                        accessibilityLabel="Project options"
                        onPress={() => actionClicks.update((n) => n + 1)}
                      >
                        <Icon icon={ChevronRight} size={14} />
                      </SidebarMenuAction>
                      <SidebarMenuSub testID="menu-sub">
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton
                            testID="submenu-general"
                            isActive={activeSub() === "general"}
                            onPress={() => activeSub.set("general")}
                          >
                            <Text>General</Text>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton
                            testID="submenu-billing"
                            size="sm"
                            isActive={activeSub() === "billing"}
                            onPress={() => activeSub.set("billing")}
                          >
                            <Text>Billing</Text>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </SidebarMenuSub>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <SidebarMenuButton
                        testID="menu-disabled"
                        disabled
                        onPress={() => activeItem.set("disabled")}
                      >
                        <Icon icon={Settings} size={16} />
                        <Text>Disabled</Text>
                      </SidebarMenuButton>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                      <SidebarMenuSkeleton testID="menu-skeleton" showIcon />
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>

              <SidebarSeparator testID="sidebar-separator" />

              <SidebarGroup>
                <SidebarGroupLabel>Utilities</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        testID="menu-search"
                        size="sm"
                        isActive={activeItem() === "search"}
                        onPress={() => activeItem.set("search")}
                      >
                        <Icon icon={Search} size={16} />
                        <Text>Search</Text>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>

            <SidebarFooter testID="sidebar-footer">
              <Text class="text-xs font-medium text-foreground">v0.3 Shell</Text>
            </SidebarFooter>

            <SidebarRail testID="sidebar-rail" />
          </Sidebar>

          <If when={side() === "left"}>
            <SidebarInset testID="sidebar-inset" class="flex-1">
              <View class="p-3 gap-2 border-b-2 border-border bg-background">
                <View class="flex-row flex-wrap items-center gap-2">
                  <SidebarTrigger testID="sidebar-trigger" />
                  <SidebarStatusReadout />
                  <Text testID="sidebar-active-log" class="text-xs font-bold text-foreground">
                    {`Active: ${activeItem()} / ${activeSub()}`}
                  </Text>
                  <Text testID="sidebar-actions-log" class="text-xs font-bold text-foreground">
                    {`GroupActions: ${groupActionClicks()} | ItemActions: ${actionClicks()}`}
                  </Text>
                  <Text testID="sidebar-palette-log" class="text-xs font-bold text-foreground">
                    {`Palette: ${paletteLabel()}`}
                  </Text>
                </View>

                <View class="flex-row flex-wrap items-center gap-1.5">
                  <Button
                    testID="mode-side-left"
                    size="xs"
                    variant={side() === "left" ? "default" : "neutral"}
                    label="Left"
                    onPress={() => side.set("left")}
                  />
                  <Button
                    testID="mode-side-right"
                    size="xs"
                    variant={side() === "right" ? "default" : "neutral"}
                    label="Right"
                    onPress={() => side.set("right")}
                  />
                  <Button
                    testID="mode-variant-sidebar"
                    size="xs"
                    variant={variant() === "sidebar" ? "default" : "neutral"}
                    label="Sidebar"
                    onPress={() => variant.set("sidebar")}
                  />
                  <Button
                    testID="mode-variant-floating"
                    size="xs"
                    variant={variant() === "floating" ? "default" : "neutral"}
                    label="Floating"
                    onPress={() => variant.set("floating")}
                  />
                  <Button
                    testID="mode-variant-inset"
                    size="xs"
                    variant={variant() === "inset" ? "default" : "neutral"}
                    label="Inset"
                    onPress={() => variant.set("inset")}
                  />
                  <Button
                    testID="mode-collapsible-icon"
                    size="xs"
                    variant={collapsible() === "icon" ? "default" : "neutral"}
                    label="Icon"
                    onPress={() => collapsible.set("icon")}
                  />
                  <Button
                    testID="mode-collapsible-offcanvas"
                    size="xs"
                    variant={collapsible() === "offcanvas" ? "default" : "neutral"}
                    label="Offcanvas"
                    onPress={() => collapsible.set("offcanvas")}
                  />
                  <Button
                    testID="mode-collapsible-none"
                    size="xs"
                    variant={collapsible() === "none" ? "default" : "neutral"}
                    label="None"
                    onPress={() => collapsible.set("none")}
                  />
                  <Button
                    testID="switch-palette"
                    size="xs"
                    variant="neutral"
                    label="Emerald"
                    onPress={() => {
                      applyPalette("emerald");
                      paletteLabel.set("emerald");
                    }}
                  />
                  <Button
                    testID="toggle-shortcut-shell"
                    size="xs"
                    variant="neutral"
                    label={mountShortcutShell() ? "Unmount Controlled" : "Mount Controlled"}
                    onPress={() => mountShortcutShell.update((v) => !v)}
                  />
                </View>
              </View>

              <Scroll class="flex-1" contentClass="p-3 gap-2">
                <Text testID="sidebar-search-log" class="text-xs font-medium text-foreground">
                  {`Search: ${searchValue()}`}
                </Text>
                <Text class="text-xs text-foreground">
                  Main workspace content inside SidebarInset.
                </Text>
              </Scroll>
            </SidebarInset>
          </If>
        </SidebarProvider>
      </View>

      {/* Controlled Provider + custom trigger icon + unmount shortcut disposal check */}
      <If when={mountShortcutShell()}>
        <View class="h-[220px] w-full p-2">
          <SidebarProvider
            open={controlledOpen()}
            onOpenChange={(next) => controlledOpen.set(next)}
            shortcut="mod+shift+b"
          >
            <Sidebar testID="controlled-sidebar" collapsible="offcanvas">
              <SidebarHeader>
                <Text class="text-xs font-bold text-foreground">Controlled Nav</Text>
              </SidebarHeader>
              <SidebarContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton testID="controlled-item" isActive>
                      <Text>Controlled Item</Text>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarContent>
            </Sidebar>
            <SidebarInset class="p-3 gap-2">
              <View class="flex-row items-center gap-2">
                <SidebarTrigger
                  testID="controlled-trigger"
                  icon={<Icon testID="custom-trigger-icon" icon={MenuIcon} size={16} />}
                />
                <Text testID="controlled-log" class="text-xs font-bold text-foreground">
                  {`Controlled: ${controlledOpen() ? "open" : "closed"}`}
                </Text>
              </View>
            </SidebarInset>
          </SidebarProvider>
        </View>
      </If>
    </View>
  );
}

applyPalette();
mount(SidebarFixture);
