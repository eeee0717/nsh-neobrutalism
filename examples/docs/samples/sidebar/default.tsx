import { Text, View, signal } from "nsh";
import { Icon } from "nsh-icon";
import {
  AudioWaveform, BadgeCheck, Bell, BookOpen, Bot, ChevronRight, ChevronsUpDown, Command,
  CreditCard, Folder, Forward, Frame, GalleryVerticalEnd, LogOut, Map, MoreHorizontal,
  PieChart, Plus, Settings2, Sparkles, SquareTerminal, Trash2,
} from "nsh-icon-lucide";
import {
  Avatar,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "nsh-neobrutalism";

const sections = [
  { title: "Playground", icon: SquareTerminal, pages: ["History", "Starred", "Settings"] },
  { title: "Models", icon: Bot, pages: ["Genesis", "Explorer", "Quantum"] },
  { title: "Documentation", icon: BookOpen, pages: ["Introduction", "Get Started", "Tutorials", "Changelog"] },
  { title: "Settings", icon: Settings2, pages: ["General", "Team", "Billing", "Limits"] },
];

const teams = [
  { name: "Acme Inc", icon: GalleryVerticalEnd, plan: "Enterprise" },
  { name: "Acme Corp.", icon: AudioWaveform, plan: "Startup" },
  { name: "Evil Corp.", icon: Command, plan: "Free" },
];

const projects = [
  { name: "Design Engineering", icon: Frame },
  { name: "Sales & Marketing", icon: PieChart },
  { name: "Travel", icon: Map },
];

const accountActions = [
  { label: "Account", icon: BadgeCheck },
  { label: "Billing", icon: CreditCard },
  { label: "Notifications", icon: Bell },
];

function UserAvatar() {
  return <Avatar name="CN" src="https://github.com/shadcn.png?size=40" class="size-8" fallbackClass="bg-secondary" />;
}

function SidebarDemo() {
  const sidebar = useSidebar();
  const compact = () => !sidebar.isMobile() && sidebar.state() === "collapsed";
  const team = signal(teams[0]);
  const menuSide = () => sidebar.isMobile() ? "bottom" : "right";
  const expanded = signal(new Set(["Playground"]));
  const cardRowWidth = signal(0);
  const cardWidth = () => sidebar.isMobile() ? cardRowWidth() : Math.max(0, (cardRowWidth() - 32) / 3);

  const toggle = (section: string) => expanded.update((current) => {
    const next = new Set(current);
    if (next.has(section)) next.delete(section);
    else next.add(section);
    return next;
  });

  return (
    <>
      <Sidebar collapsible="icon" showMobileCloseButton={false}>
        <SidebarHeader collapsedContent={<Icon icon={team().icon} size={16} />}>
          <DropdownMenu placement={menuSide()} offset={4} popupClass="min-w-56" trigger={
            <SidebarMenuButton size="lg">
              <View class="size-8 items-center justify-center"><Icon icon={team().icon} size={16} /></View>
              <View class="flex-1">
                <Text class="text-sm font-bold leading-tight">{team().name}</Text>
                <Text class="text-xs leading-tight">{team().plan}</Text>
              </View>
              <Icon icon={ChevronsUpDown} size={16} />
            </SidebarMenuButton>
          }>
            <DropdownMenuLabel>Teams</DropdownMenuLabel>
            {teams.map((entry, index) => (
              <DropdownMenuItem onSelect={() => team.set(entry)}>
                <Icon icon={entry.icon} size={16} /><Text>{entry.name}</Text>
                <DropdownMenuShortcut>{`⌘${index + 1}`}</DropdownMenuShortcut>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem><Icon icon={Plus} size={16} /><Text>Add team</Text></DropdownMenuItem>
          </DropdownMenu>
        </SidebarHeader>
        <SidebarSeparator class="mx-0" />
        <SidebarContent contentClass={compact() ? "gap-0 px-0 py-1" : "gap-0 p-0"}>
          <SidebarGroup class={compact() ? undefined : "p-2"}>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
              {sections.map((section) => (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    icon={<Icon icon={section.icon} size={16} />}
                    tooltip={section.title}
                    expanded={expanded().has(section.title)}
                    isActive={expanded().has(section.title)}
                    onPress={() => toggle(section.title)}
                  >
                    <Text class="flex-1 text-sm">{section.title}</Text>
                    <Icon icon={ChevronRight} size={16} class={expanded().has(section.title) ? "rotate-90" : undefined} />
                  </SidebarMenuButton>
                  <If when={expanded().has(section.title)}>
                    <SidebarMenuSub class="my-1">
                      {section.pages.map((page) => (
                        <SidebarMenuSubItem><SidebarMenuSubButton>{page}</SidebarMenuSubButton></SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </If>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <If when={!compact()}>
            <SidebarSeparator class="mx-0" />
            <SidebarGroup class="p-2">
              <SidebarGroupLabel>Projects</SidebarGroupLabel>
              <SidebarMenu>
                {projects.map((project) => (
                  <SidebarMenuItem>
                    <SidebarMenuButton icon={<Icon icon={project.icon} size={16} />} class="pe-8">{project.name}</SidebarMenuButton>
                    <DropdownMenu placement={menuSide()} popupClass="w-48" trigger={
                      <SidebarMenuAction accessibilityLabel={`More for ${project.name}`}><Icon icon={MoreHorizontal} size={16} /></SidebarMenuAction>
                    }>
                      <DropdownMenuItem><Icon icon={Folder} size={16} /><Text>View Project</Text></DropdownMenuItem>
                      <DropdownMenuItem><Icon icon={Forward} size={16} /><Text>Share Project</Text></DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem><Icon icon={Trash2} size={16} /><Text>Delete Project</Text></DropdownMenuItem>
                    </DropdownMenu>
                  </SidebarMenuItem>
                ))}
                <SidebarMenuItem>
                  <SidebarMenuButton icon={<Icon icon={MoreHorizontal} size={16} />}>More</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </If>
        </SidebarContent>
        <SidebarSeparator class="mx-0" />
        <SidebarFooter collapsedContent={<UserAvatar />}>
          <DropdownMenu placement={menuSide()} align="end" offset={4} popupClass="min-w-56" trigger={
            <SidebarMenuButton size="lg">
              <UserAvatar />
              <View class="flex-1">
                <Text class="text-sm font-bold leading-tight">shadcn</Text>
                <Text class="text-xs leading-tight">m@example.com</Text>
              </View>
              <Icon icon={ChevronsUpDown} size={16} />
            </SidebarMenuButton>
          }>
            <DropdownMenuLabel>shadcn</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem><Icon icon={Sparkles} size={16} /><Text>Upgrade to Pro</Text></DropdownMenuItem>
            <DropdownMenuSeparator />
            {accountActions.map((action) => (
              <DropdownMenuItem><Icon icon={action.icon} size={16} /><Text>{action.label}</Text></DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem><Icon icon={LogOut} size={16} /><Text>Log out</Text></DropdownMenuItem>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <View class={`flex-row items-center gap-2 px-4 ${compact() ? "h-12" : "h-16"}`}>
          <SidebarTrigger class="-ml-1" />
          <Breadcrumb>
            <BreadcrumbList>
              <If when={!sidebar.isMobile()}>
                <BreadcrumbItem><Text class="text-sm">Building Your Application</Text></BreadcrumbItem>
                <BreadcrumbSeparator />
              </If>
              <BreadcrumbItem><BreadcrumbPage>Data Fetching</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </View>
        <View class="flex-1 gap-4 p-4 pt-0">
          <View class={sidebar.isMobile() ? "gap-4" : "flex-row gap-4"} onLayout={({ bounds }) => cardRowWidth.set(bounds.size.width)}>
            {[1, 2, 3].map(() => (
              <View class="rounded-(--radius) border-2 border-border bg-background/50" style={{ width: cardWidth(), height: cardWidth() * 9 / 16 }} />
            ))}
          </View>
          <View class="flex-1 rounded-(--radius) border-2 border-border bg-background/50" />
        </View>
      </SidebarInset>
    </>
  );
}

export default function Example() {
  return (
    <View class="h-[720px] w-full">
      <SidebarProvider defaultOpen mobileBreakpoint={480}>
        <SidebarDemo />
      </SidebarProvider>
    </View>
  );
}
