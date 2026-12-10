import { Text } from "nsh";
import { Button, ButtonGroup, ButtonGroupText } from "nsh-neobrutalism";

export default function Example() {
  return (
    <ButtonGroup>
      <ButtonGroupText>Text</ButtonGroupText>
      <Button variant="neutral">Another Button</Button>
    </ButtonGroup>
  );
}
