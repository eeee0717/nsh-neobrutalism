import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import {
  ChevronRight,
  Folder,
  Home,
  Inbox,
  Keyboard,
  Plus,
  Search,
  Settings,
} from "nsh-icon-lucide";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Kbd,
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
} from "nsh-neobrutalism";

function DemoShellStatus() {
  const { state, isMobile } = useSidebar();
  return (
    <Badge variant="neutral" class="font-bold">
      {`${isMobile() ? "mobile" : "desktop"} / ${state()}`}
    </Badge>
  );
}

/** Isolated showcase demo for `Sidebar` covering variants, sides, collapse modes, menus, and submenus. */
export function SidebarDemo() {
  const side = signal<SidebarSide>("left");
  const variant = signal<SidebarVariant>("sidebar");
  const collapsible = signal<SidebarCollapsible>("icon");
  const activeRoute = signal("overview");
  const activeSubRoute = signal("billing");
  const filterQuery = signal("");
  const quickAddCount = signal(0);

  const renderSidebar = () => (
    <Sidebar
      side={side()}
      variant={variant()}
      collapsible={collapsible()}
      mobileTitle="Workspace Navigation"
    >
      <SidebarHeader collapsedContent={<Icon icon={Home} size={16} accessibilityLabel="Acme Shell" />}>
        <View class="flex-row items-center justify-between gap-2">
          <Text class="text-sm font-bold text-foreground">Acme Shell</Text>
          <Badge class="px-1.5 py-0 font-bold">v0.3</Badge>
        </View>
        <SidebarInput
          placeholder="Filter routes..."
          value={filterQuery()}
          onChange={(e) => filterQuery.set(e.value)}
        />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupAction
            accessibilityLabel="Add route"
            onPress={() => quickAddCount.update((n) => n + 1)}
          >
            <Icon icon={Plus} size={14} />
          </SidebarGroupAction>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={activeRoute() === "overview"}
                  icon={<Icon icon={Home} size={16} />}
                  tooltip="Overview"
                  onPress={() => activeRoute.set("overview")}
                >
                  Overview
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={activeRoute() === "inbox"}
                  icon={<Icon icon={Inbox} size={16} />}
                  tooltip="Inbox"
                  onPress={() => activeRoute.set("inbox")}
                >
                  Inbox
                </SidebarMenuButton>
                <SidebarMenuBadge>12</SidebarMenuBadge>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  variant="outline"
                  isActive={activeRoute() === "projects"}
                  icon={<Icon icon={Folder} size={16} />}
                  tooltip="Projects"
                  onPress={() => activeRoute.set("projects")}
                >
                  Projects
                </SidebarMenuButton>
                <SidebarMenuAction
                  accessibilityLabel="Project options"
                  onPress={() => quickAddCount.update((n) => n + 1)}
                >
                  <Icon icon={ChevronRight} size={14} />
                </SidebarMenuAction>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton
                      isActive={activeSubRoute() === "roadmap"}
                      onPress={() => activeSubRoute.set("roadmap")}
                    >
                      <Text>Roadmap</Text>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton
                      size="sm"
                      isActive={activeSubRoute() === "billing"}
                      onPress={() => activeSubRoute.set("billing")}
                    >
                      <Text>Billing</Text>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                </SidebarMenuSub>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="sm"
                  isActive={activeRoute() === "search"}
                  icon={<Icon icon={Search} size={16} />}
                  tooltip="Search"
                  onPress={() => activeRoute.set("search")}
                >
                  Search
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="sm"
                  isActive={activeRoute() === "settings"}
                  icon={<Icon icon={Settings} size={16} />}
                  tooltip="Settings"
                  onPress={() => activeRoute.set("settings")}
                >
                  Settings
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuSkeleton showIcon />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter collapsedContent={<Icon icon={Keyboard} size={16} accessibilityLabel="Toggle sidebar with Cmd+B" />}>
        <View class="flex-row items-center justify-between gap-2">
          <Text class="text-xs font-medium text-foreground">Shortcut</Text>
          <Kbd>Cmd+B</Kbd>
        </View>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );

  const renderInset = () => (
    <SidebarInset class="p-4 gap-4">
      <View class="flex-row flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-border">
        <View class="flex-row items-center gap-2">
          <SidebarTrigger />
          <Text class="text-sm font-bold text-foreground">
            {`Route: ${activeRoute()} / ${activeSubRoute()}`}
          </Text>
        </View>
        <DemoShellStatus />
      </View>

      <View class="gap-2">
        <Text class="text-xs font-bold uppercase tracking-wider text-foreground">
          Side
        </Text>
        <View class="flex-row flex-wrap gap-2">
          {(["left", "right"] as const).map((s) => (
            <Button
              size="xs"
              variant={side() === s ? "default" : "neutral"}
              label={s}
              onPress={() => side.set(s)}
            />
          ))}
        </View>
      </View>

      <View class="gap-2">
        <Text class="text-xs font-bold uppercase tracking-wider text-foreground">
          Variant
        </Text>
        <View class="flex-row flex-wrap gap-2">
          {(["sidebar", "floating", "inset"] as const).map((v) => (
            <Button
              size="xs"
              variant={variant() === v ? "default" : "neutral"}
              label={v}
              onPress={() => variant.set(v)}
            />
          ))}
        </View>
      </View>

      <View class="gap-2">
        <Text class="text-xs font-bold uppercase tracking-wider text-foreground">
          Collapsible
        </Text>
        <View class="flex-row flex-wrap gap-2">
          {(["icon", "offcanvas", "none"] as const).map((c) => (
            <Button
              size="xs"
              variant={collapsible() === c ? "default" : "neutral"}
              label={c}
              onPress={() => collapsible.set(c)}
            />
          ))}
        </View>
      </View>

      <Text class="text-xs font-medium text-foreground">
        {`Filter: "${filterQuery()}" | Quick actions triggered: ${quickAddCount()}`}
      </Text>
    </SidebarInset>
  );

  return (
    <View testID="demo-sidebar" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Application Shell</CardTitle>
          <CardDescription>
            23-part Neobrutalist Sidebar supporting left/right docking, sidebar/floating/inset variants, offcanvas/icon/none collapse modes, Mod+B toggle, and mobile Sheet fallback.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="h-[460px] w-full rounded-(--radius) border-2 border-border overflow-hidden bg-secondary">
            <SidebarProvider defaultOpen={true}>
              <If when={side() === "right"}>{renderInset()}</If>
              {renderSidebar()}
              <If when={side() === "left"}>{renderInset()}</If>
            </SidebarProvider>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
