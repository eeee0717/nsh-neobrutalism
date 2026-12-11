import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Tabs` covering default/line variants, controlled/uncontrolled state, disabled triggers, and horizontal/vertical orientations. */
export function TabsDemo() {
  const activeView = signal("overview");

  return (
    <View testID="demo-tabs" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Default Tabs (Uncontrolled)</CardTitle>
          <CardDescription>
            Bordered pill list with automatic arrow-key roving selection and disabled trigger support.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="account">
            <TabsList accessibilityLabel="Account settings">
              <TabsTrigger testID="demo-tabs-account" value="account">
                Account
              </TabsTrigger>
              <TabsTrigger testID="demo-tabs-password" value="password">
                Password
              </TabsTrigger>
              <TabsTrigger testID="demo-tabs-billing" value="billing" disabled>
                Billing (Disabled)
              </TabsTrigger>
            </TabsList>
            <TabsContent value="account">
              <View class="rounded-(--radius) border-2 border-border bg-secondary p-4 gap-1">
                <Text class="text-sm font-bold text-foreground">Account Profile</Text>
                <Text class="text-sm text-foreground">
                  Manage your display name, workspace handle, and public avatar settings.
                </Text>
              </View>
            </TabsContent>
            <TabsContent value="password">
              <View class="rounded-(--radius) border-2 border-border bg-secondary p-4 gap-1">
                <Text class="text-sm font-bold text-foreground">Password & Auth</Text>
                <Text class="text-sm text-foreground">
                  Rotate credentials and review active desktop/web sessions.
                </Text>
              </View>
            </TabsContent>
            <TabsContent value="billing">
              <View class="rounded-(--radius) border-2 border-border bg-secondary p-4">
                <Text class="text-sm text-foreground">Billing is disabled in preview mode.</Text>
              </View>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex-row items-start justify-between">
          <View class="gap-1.5 flex-1">
            <CardTitle>Line Variant & Controlled State</CardTitle>
            <CardDescription>
              Underlined TabsList with external state synchronization and forceMount support.
            </CardDescription>
          </View>
          <Button
            testID="demo-tabs-jump"
            label={activeView() === "overview" ? "Jump to Metrics" : "Jump to Overview"}
            size="xs"
            variant="neutral"
            onPress={() =>
              activeView.set(activeView() === "overview" ? "metrics" : "overview")
            }
          />
        </CardHeader>
        <CardContent>
          <Text testID="demo-tabs-active" class="text-xs font-bold text-foreground">
            {`Active controlled tab: ${activeView()}`}
          </Text>
          <Tabs value={activeView()} onValueChange={(next) => activeView.set(next)}>
            <TabsList variant="line" accessibilityLabel="Project sections">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="metrics">Metrics</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <View class="rounded-(--radius) border-2 border-border bg-secondary p-4">
                <Text class="text-sm text-foreground">
                  Overview panel: high-level summary of v0.1 component milestones.
                </Text>
              </View>
            </TabsContent>
            <TabsContent value="metrics" forceMount>
              <View class="rounded-(--radius) border-2 border-border bg-secondary p-4">
                <Text class="text-sm text-foreground">
                  Metrics panel (forceMount): stays mounted in tree while hidden.
                </Text>
              </View>
            </TabsContent>
            <TabsContent value="activity">
              <View class="rounded-(--radius) border-2 border-border bg-secondary p-4">
                <Text class="text-sm text-foreground">
                  Activity panel: recent Theme and Palette updates.
                </Text>
              </View>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vertical Orientation</CardTitle>
          <CardDescription>
            Stacked flex-col TabsList with Up/Down arrow-key roving focus.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="general" orientation="vertical">
            <TabsList accessibilityLabel="Vertical settings">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="tokens">Tokens</TabsTrigger>
            </TabsList>
            <TabsContent value="general">
              <View class="rounded-(--radius) border-2 border-border bg-secondary p-4">
                <Text class="text-sm text-foreground">
                  General configuration and default behavior options.
                </Text>
              </View>
            </TabsContent>
            <TabsContent value="security">
              <View class="rounded-(--radius) border-2 border-border bg-secondary p-4">
                <Text class="text-sm text-foreground">
                  Hardware key enforcement and session timeout policies.
                </Text>
              </View>
            </TabsContent>
            <TabsContent value="tokens">
              <View class="rounded-(--radius) border-2 border-border bg-secondary p-4">
                <Text class="text-sm text-foreground">
                  Built-in NSH zero-warning theme token mappings.
                </Text>
              </View>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </View>
  );
}
