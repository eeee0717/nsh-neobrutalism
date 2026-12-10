import { mount, signal, Text, View } from "nsh";
import { Button, Checkbox, DataTable } from "nsh/base";

function Probe() {
  const rows = [{ name: "Alpha" }, { name: "Beta" }];
  const columns = [
    { key: "select", title: "Select", width: 84, selectable: false, sortable: false, resizable: false, movable: false },
    { key: "name", title: "Name", width: 160 },
    { key: "action", title: "Action", width: 144, selectable: false },
  ];
  const selected = signal<boolean[]>([false, false]);
  const control = signal(false);
  const headers = signal(0);
  const checks = signal(0);
  const buttons = signal(0);
  const box = "size-4 rounded border border-black bg-white checked:bg-blue-400";
  return (
    <View class="flex-1 gap-4 p-6 bg-white">
      <Text>NSH 0.9.0 · bare DataTable custom cell hit test</Text>
      <Checkbox testID="control" class="size-4" indicatorClass={box} accessibilityLabel="Outside control" checked={control()} onChange={event => control.set(event.checked)} />
      <DataTable
        testID="grid"
        accessibilityLabel="Bare grid"
        class="w-[420px] h-48 border border-black"
        data={rows}
        columns={columns}
        rowCount={rows.length}
        renderHeaderCell={cell => cell.key === "select" ? (
          <Checkbox testID="all" class="size-4" indicatorClass={box} accessibilityLabel="Select all"
            checked={selected().every(Boolean)}
            indeterminate={selected().some(Boolean) && !selected().every(Boolean)}
            onChange={event => {
              headers.update(previous => previous + 1);
              selected.set([event.checked, event.checked]);
            }} />
        ) : <Text>{cell.key === "name" ? "Name" : "Action"}</Text>}
        renderCell={cell => {
          if (cell.key === "select") {
            return <Checkbox testID={`check-${cell.row}`} class="size-4" indicatorClass={box} accessibilityLabel={`Select ${cell.row}`}
              checked={selected()[cell.row]}
              onChange={event => {
                checks.update(previous => previous + 1);
                selected.update(previous => previous.map((value, index) => index === cell.row ? event.checked : value));
              }} />;
          }
          if (cell.key === "action") {
            return <Button testID={`action-${cell.row}`} class="h-6 bg-blue-200"
              onPress={() => buttons.update(previous => previous + 1)}>Run</Button>;
          }
          return <Text>{cell.text}</Text>;
        }}
      />
      <Text testID="result">{`control=${control()} headers=${headers()} checks=${checks()} buttons=${buttons()} selected=${selected().join(",")}`}</Text>
    </View>
  );
}

mount(Probe);
