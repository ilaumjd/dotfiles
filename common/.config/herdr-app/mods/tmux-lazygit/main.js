import { View, div } from "gpui-kit";
import { focused, run, props, closeOverlay, openOverlay } from "herdr";
export default class Shortcut extends View {
  init(_props, cx) {
    const target = focused();
    cx.timer.after(1, () => {
      closeOverlay(props().overlay);
      run("tab.new", {space: target?.space, folder: target?.cwd, name: "lazygit", argv: ["lazygit"]});
    });
  }
  render() { return div(); }
}
