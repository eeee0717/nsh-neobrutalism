import { mount, Scroll, signal } from "nsh";
import { applyPalette, Button } from "nsh-neobrutalism";
import { DrawerDemo } from "../../demos/drawer";
import { SheetDemo } from "../../demos/sheet";

function ShortWindowDemos() {
  const sheet = signal(false);
  return <Scroll class="flex-1">
    <Button testID="switch-to-sheet" label="Sheet" onPress={() => sheet.set(true)} />
    {() => sheet() ? <SheetDemo /> : <DrawerDemo />}
  </Scroll>;
}

applyPalette();
mount(ShortWindowDemos);
