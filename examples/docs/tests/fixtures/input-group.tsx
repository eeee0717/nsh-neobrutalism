import { mount, Scroll, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Search, Send, X } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "nsh-neobrutalism/input-group";
import { applyPalette } from "nsh-neobrutalism/theme";

function InputGroupFixture() {
  const searchQuery = signal("");
  const searchFocusCount = signal(0);
  const searchSubmitted = signal("none");
  const urlSlug = signal("");
  const urlFocusCount = signal(0);
  const comment = signal("");
  const commentFocusCount = signal(0);
  const sentCount = signal(0);
  const rtl = signal(false);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-5 max-w-lg">
        <Text testID="ig-log" class="text-sm font-bold text-foreground">
          {`Search: ${searchQuery()} | Focus: ${searchFocusCount()} | Submitted: ${searchSubmitted()}`}
        </Text>
        <Text testID="ig-url-log" class="text-sm font-medium text-foreground">
          {`URL: ${urlSlug()} | URLFocus: ${urlFocusCount()}`}
        </Text>
        <Text testID="ig-comment-log" class="text-sm font-medium text-foreground">
          {`Comment: ${comment()} | CommentFocus: ${commentFocusCount()} | Sent: ${sentCount()}`}
        </Text>
        <Text testID="ig-palette" class="text-sm font-medium text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        {/* Inline-start icon + inline-end button + text */}
        <InputGroup
          testID="ig-search-group"
          accessibilityLabel="Search input group"
          style={{ direction: rtl() ? "rtl" : "ltr" }}
        >
          <InputGroupAddon testID="ig-search-addon-start" align="inline-start">
            <Icon icon={Search} size={16} />
          </InputGroupAddon>
          <InputGroupInput
            testID="ig-search-input"
            accessibilityLabel="Search query"
            placeholder="Search components..."
            value={searchQuery()}
            onChange={(e) => searchQuery.set(e.value)}
            onFocus={() => searchFocusCount.update((n) => n + 1)}
            onSubmit={(e) => searchSubmitted.set(e.text)}
          />
          <InputGroupAddon testID="ig-search-addon-end" align="inline-end">
            <InputGroupText testID="ig-search-count">
              {`${searchQuery().length} chars`}
            </InputGroupText>
            <InputGroupButton
              testID="ig-search-clear"
              size="icon-xs"
              accessibilityLabel="Clear search"
              onPress={() => searchQuery.set("")}
            >
              <Icon icon={X} size={14} />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>

        {/* Inline-start text prefix + inline-end text suffix + sm button */}
        <InputGroup testID="ig-url-group">
          <InputGroupAddon testID="ig-url-addon-start" align="inline-start">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            testID="ig-url-input"
            accessibilityLabel="Domain slug"
            placeholder="my-app"
            value={urlSlug()}
            onChange={(e) => urlSlug.set(e.value)}
            onFocus={() => urlFocusCount.update((n) => n + 1)}
          />
          <InputGroupAddon testID="ig-url-addon-end" align="inline-end">
            <InputGroupText>.nsh.dev</InputGroupText>
            <InputGroupButton
              testID="ig-url-check"
              size="sm"
              variant="neutral"
              onPress={() => urlSlug.set("checked")}
            >
              Check
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>

        {/* Block-start + block-end addons with InputGroupTextarea */}
        <InputGroup testID="ig-textarea-group">
          <InputGroupAddon testID="ig-block-start" align="block-start">
            <InputGroupText>Message</InputGroupText>
            <InputGroupButton
              testID="ig-block-template"
              size="xs"
              variant="neutral"
              class="ms-auto"
              onPress={() => comment.set("LGTM")}
            >
              Template
            </InputGroupButton>
          </InputGroupAddon>
          <InputGroupTextarea
            testID="ig-textarea"
            accessibilityLabel="Comment textarea"
            placeholder="Write a comment..."
            value={comment()}
            onChange={(e) => comment.set(e.value)}
            onFocus={() => commentFocusCount.update((n) => n + 1)}
          />
          <InputGroupAddon testID="ig-block-end" align="block-end">
            <InputGroupText>{`${comment().length}/140`}</InputGroupText>
            <InputGroupButton
              testID="ig-send-btn"
              size="icon-sm"
              class="ms-auto"
              accessibilityLabel="Send comment"
              onPress={() => sentCount.update((n) => n + 1)}
            >
              <Icon icon={Send} size={14} />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>

        {/* Invalid InputGroup */}
        <InputGroup testID="ig-invalid-group" invalid>
          <InputGroupAddon align="inline-start">
            <InputGroupText>!</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            testID="ig-invalid-input"
            accessibilityLabel="Invalid grouped input"
            defaultValue="bad-input"
          />
        </InputGroup>

        {/* Block-start addon with single-line InputGroupInput */}
        <InputGroup testID="ig-block-input-group">
          <InputGroupAddon testID="ig-block-input-header" align="block-start">
            <InputGroupText>API Key</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            testID="ig-block-input"
            accessibilityLabel="API key input"
            placeholder="nsh_live_..."
          />
        </InputGroup>

        {/* Mixed block-start + inline-start + InputGroupInput + inline-end + block-end */}
        <InputGroup testID="ig-mixed-group">
          <InputGroupAddon testID="ig-mixed-block-start" align="block-start">
            <InputGroupText>Endpoint</InputGroupText>
          </InputGroupAddon>
          <InputGroupAddon testID="ig-mixed-inline-start" align="inline-start">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            testID="ig-mixed-input"
            accessibilityLabel="Endpoint host"
            placeholder="api.nsh.dev"
          />
          <InputGroupAddon testID="ig-mixed-inline-end" align="inline-end">
            <InputGroupButton testID="ig-mixed-btn" size="xs">
              Ping
            </InputGroupButton>
          </InputGroupAddon>
          <InputGroupAddon testID="ig-mixed-block-end" align="block-end">
            <InputGroupText>Production cluster</InputGroupText>
          </InputGroupAddon>
        </InputGroup>

        {/* Disabled InputGroup */}
        <InputGroup testID="ig-disabled-group" disabled>
          <InputGroupAddon testID="ig-disabled-addon" align="inline-start">
            <InputGroupText>Locked</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            testID="ig-disabled-input"
            accessibilityLabel="Disabled grouped input"
            defaultValue="readonly"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton testID="ig-disabled-btn" size="xs">
              Go
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>

        <View class="flex flex-row gap-3">
          <Button
            testID="ig-toggle-rtl"
            label={rtl() ? "RTL: On" : "RTL: Off"}
            size="sm"
            variant="neutral"
            onPress={() => rtl.update((v) => !v)}
          />
          <Button
            testID="ig-palette-emerald"
            label="Switch Emerald"
            size="sm"
            variant="neutral"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          />
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(InputGroupFixture);
