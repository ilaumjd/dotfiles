import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { focused, run, props, closeOverlay, openOverlay, theme, hc, nextCommand, notify } from "herdr";

const shortcuts = [
  ["t", "New tab"], ["n", "New space"], ["x", "Close tab…"], ["w", "Close pane…"],
  ["\\", "Split right"], ["-", "Split down"], ["g", "Lazygit in a new tab"],
  ["s", "Space picker"], ["e", "Toggle sidebar"], ["f", "Files + nvim"], ["$", "Rename tab"], ["=", "Maximize / restore pane"], ["Ctrl+S", "Send Ctrl+S to terminal"],
];

export default class TmuxKeys extends View {
  init(_props, cx) {
    this.target = focused();
    this.handle = cx.focus_handle();
    this.handle.focus();
    cx.spawn(async (cx) => {
      for (;;) {
        const command = await nextCommand();
        if (command === "send-prefix") this.act("ctrl-s", cx);
        if (command === "clear") this.act("clear", cx);
      }
    });
  }

  act(key, cx) {
    const target = this.target;
    const close = () => closeOverlay(props().overlay);
    if (key === "escape") { close(); return; }
    if (key === "ctrl-s" || key === "clear") {
      const terminal = target?.terminal;
      if (!terminal) { close(); return; }
      hc(["keys", terminal, key === "ctrl-s" ? "ctrl+s" : "ctrl+l"])
        .catch((e) => notify({title: "Tmux shortcut", body: String(e), level: "error"}));
      close();
      return;
    }
    const commands = {
      t: ["tab.new", {space: target?.space, folder: target?.cwd}],
      n: ["space.new", {}],
      j: ["space.next", {}],
      k: ["space.prev", {}],
      e: ["layout.toggle", {id: "sidebar"}],
      f: ["mod.open", {name: "herdr-nvim"}],
      $: ["tab.rename", {id: target?.tab}],
      "=": ["pane.zoom", {pane: target?.pane}],
      "]": ["agent.next", {}],
      "[": ["agent.prev", {}],
      "\\": ["pane.split", {pane: target?.pane, direction: "right"}],
      "-": ["pane.split", {pane: target?.pane, direction: "down"}],
      g: ["tab.new", {space: target?.space, folder: target?.cwd, name: "lazygit", argv: ["lazygit"]}],
      s: ["mod.open", {name: "my-picker"}],
    };
    if (key === "x" || key === "w") {
      const pane = key === "w";
      if (!(pane ? target?.pane : target?.tab)) { close(); return; }
      close();
      openOverlay({mod: "confirm", kind: "dialog", width: 420, height: 180,
        props: {title: pane ? "Close pane?" : "Close tab?", detail: "This ends its running terminals.",
          command: {name: pane ? "pane.close" : "tab.close", args: pane ? {pane: target.pane} : {id: target.tab, confirmed: true}}}});
      return;
    }
    if (/^[1-9]$/.test(key)) { close(); run("tab.select", {index: Number(key)}); return; }
    const command = commands[key];
    if (command) { close(); run(command[0], command[1]); }
  }

  render(cx) {
    const t = theme();
    return v_flex().id("tmux-prefix").track_focus(this.handle)
      .on_key_down((e, cx) => {
        cx.stop_propagation();
        this.act(e.keystroke === "ctrl-s" ? "ctrl-s" : (e.key_char ?? e.key), cx);
      })
      .size_full().p(18).gap(7).bg(t.popover).text_color(t.foreground).text_size(13)
      .child(div().font_semibold().text_size(16).child("Ctrl+S · tmux shortcuts"))
      .child(div().text_color(t.muted).text_size(11).child("Choose a key · Esc cancels"))
      .children(shortcuts.map(([key, label]) => h_flex().id(`shortcut-${key}`).gap(14).px(8).py(3)
        .rounded(4).hover(s => s.bg(t.hover)).cursor_pointer()
        .on_click((_e, cx) => this.act(key === "Ctrl+S" ? "ctrl-s" : key, cx))
        .child(div().w(65).text_color(t.accent).child(key)).child(label)))
      .child(div().text_color(t.muted).text_size(11).child("j/k: spaces · ]/[: agents · 1–9: select tab"));
  }
}
