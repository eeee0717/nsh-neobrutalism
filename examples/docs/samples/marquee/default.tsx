import { Marquee } from "nsh-neobrutalism";

export default function Example() {
  const items = ["Item 1", "Item 2", "Item 3", "Item 4", "Item 5"];

  return <Marquee items={items} duration={5000} />;
}
