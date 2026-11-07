import { View, div } from "gpui-kit";
import { focused, run, props, closeOverlay, openOverlay } from "herdr";
export default class Shortcut extends View {
  init(_props, cx) {
    const target = focused();
    cx.timer.after(1, () => {
      closeOverlay(props().overlay);
      if (!target?.tab) return;
        openOverlay({mod: "confirm", kind: "dialog", width: 420, height: 180,
          props: {title: "Close tab?", detail: "This ends its running terminals.",
            command: {name: "tab.close", args: {id: target.tab, confirmed: true}}}});
    });
  }
  render() { return div(); }
}
