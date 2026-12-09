# nsh-neobrutalism

A Native Shell (`longbridge/nsh`) port of [ekmas/neobrutalism-components](https://github.com/ekmas/neobrutalism-components) (`neobrutalism.dev`), layered on top of `nsh/base` and NSH's native Tailwind CSS v4 engine.

## Design System

- **Light-only Neobrutalism**: Faithful to upstream `ekmas/neobrutalism-components`, using crisp `2px` `#000000` borders (`border-2 border-border`), `4px 4px 0px 0px #000000` hard offset shadows, `5px` base radius (`--radius-base`), and `4px` hover/press displacement.
- **Semantic Tokens**: Uses upstream tokens `main`, `main-foreground`, `background`, `secondary-background`, `foreground`, `border`, `ring`, `overlay`, and `chart-1`–`chart-5` (plus compatibility aliases for `nsh/base`).
- **30 Built-in Palettes**:
  - **17 Monochromatic palettes**: `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue` (default), `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`.
  - **13 Duotone palettes**: `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `violet`, `fuchsia`, `rose`.

## Installation (`nshm`)

```sh
nsh add github:eeee0717/nsh-neobrutalism
```

For local development inside `examples/showcase`:

```sh
cd examples/showcase
nsh add --path ../..
```

## Usage

```tsx
import { mount, signal, Text, View } from "nsh";
import {
  applyPalette,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

function App() {
  const count = signal(0);
  return (
    <View class="flex-1 bg-secondary-background p-6">
      <Card>
        <CardHeader>
          <CardTitle>Neobrutalism Card</CardTitle>
          <CardDescription>Ported from ekmas/neobrutalism-components</CardDescription>
          <CardAction>
            <Button label="Emerald" size="xs" variant="neutral" onPress={() => applyPalette("emerald")} />
          </CardAction>
        </CardHeader>
        <CardContent>
          <Text class="text-foreground">{`Count: ${count()}`}</Text>
        </CardContent>
        <CardFooter>
          <Button label="Increment" onPress={() => count.update((n) => n + 1)} />
          <Button label="Reverse" variant="reverse" onPress={() => count.update((n) => n + 1)} />
        </CardFooter>
      </Card>
    </View>
  );
}

mount(App);
```

## Components Implemented

- `Button` (`default`, `neutral`, `noShadow`, `reverse` variants; `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg` sizes; `buttonVariants` helper)
- `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` (`default` and `sm` sizes)
- `theme` (`colors`, `colorModes`, `getPalette`, `defaultPalette`, `createNeobrutalismTheme`, `defaultTheme`, `applyPalette`)

## License & Attribution

MIT — see [LICENSE](./LICENSE).

Ported from [neobrutalism.dev](https://www.neobrutalism.dev/) ([`ekmas/neobrutalism-components`](https://github.com/ekmas/neobrutalism-components), MIT, Copyright (c) 2023 Samuel Breznjak) for [Native Shell (`longbridge/nsh`)](https://github.com/longbridge/nsh).
