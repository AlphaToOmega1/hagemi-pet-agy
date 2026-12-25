// Every colour of her bubble, menus, settings and chat is light-dark(light, dark): pet.js sets
// data-theme on the host, and the matching color-scheme picks one (dark form controls included).
HAGEMI.css = `
:host { all: initial; color-scheme: light; }
:host([data-theme="dark"]) { color-scheme: dark; }
.stage { position: fixed; left: 0; top: 0; pointer-events: none; will-change: transform; }
.layer { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.webm-layer { position: absolute; pointer-events: none; object-fit: contain; opacity: 0; visibility: hidden; transition: opacity 0.14s ease; }
.webm-layer.active { opacity: 1; visibility: visible; }
/* Clipped to her outline (rig.js), so clicks anywhere else pass straight through to the app. */
.hit { position: absolute; pointer-events: auto; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; clip-path: polygon(0 0, 0 0, 0 0); }
.hit:active { cursor: grabbing; }

.bubble {
  position: fixed; left: 0; top: 0; box-sizing: border-box; max-width: min(calc(248px * var(--bubble-scale, 1)), calc(100vw - 16px)); min-width: 40px;
  padding: calc(9px * var(--bubble-scale, 1)) calc(13px * var(--bubble-scale, 1)) calc(10px * var(--bubble-scale, 1));
  background: light-dark(#fffdfb, #221b33); color: light-dark(#2a1b3d, #e9e3f8); border: 2px solid light-dark(#a78bfa, #7d64c8); border-radius: calc(15px * var(--bubble-scale, 1));
  font: 500 calc(13px * var(--bubble-scale, 1))/1.5 "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif;
  box-shadow: 0 6px 22px light-dark(rgba(46, 24, 104, 0.28), rgba(0, 0, 0, 0.5)); pointer-events: auto; cursor: pointer;
  opacity: 0; visibility: hidden; transition: opacity 0.16s ease, visibility 0.16s; word-break: break-word; white-space: pre-wrap;
}
.bubble.show { opacity: 1; visibility: visible; }
.bubble::after {
  content: ''; position: absolute; width: 11px; height: 11px; background: inherit;
  border-right: 2px solid light-dark(#a78bfa, #7d64c8); border-bottom: 2px solid light-dark(#a78bfa, #7d64c8); left: var(--tail-x, 50%); bottom: -7.5px;
  transform: translateX(-50%) rotate(45deg); border-bottom-right-radius: 3px;
}
.bubble[data-side="right"]::after { left: -7.5px; top: 18px; bottom: auto; transform: rotate(135deg); }
.bubble[data-side="left"]::after { left: auto; right: -7.5px; top: 18px; bottom: auto; transform: rotate(-45deg); }
.mark { color: light-dark(#8b5cf6, #b59cff); font-weight: 700; margin-right: 4px; }
.mark:empty { display: none; }
.bubble-reply {
  display: none; position: absolute; right: 5px; top: 4px; border: 1px solid light-dark(#d9cffb, #4a3d6e); background: light-dark(#faf8ff, #2a2140); color: light-dark(#6d28d9, #cbb8ff);
  font: inherit; font-size: 11px; line-height: 1; padding: 2px 5px; border-radius: 999px; cursor: pointer; opacity: 0.94;
}
.bubble[data-ai="true"]:hover .bubble-reply, .bubble[data-ai="true"]:focus-within .bubble-reply { display: inline-flex; align-items: center; }
.bubble-reply:hover { background: light-dark(#ede4ff, #362b52); }

/* Already dark in both themes. */
.hud {
  position: fixed; left: 0; top: 0; min-width: 214px; max-width: min(268px, calc(100vw - 16px)); padding: 9px 11px 10px; display: grid; gap: 5px;
  background: rgba(32, 24, 58, 0.93); color: #efe9ff; border: 1px solid rgba(167, 139, 250, 0.55); border-radius: 11px;
  font: 500 11.5px/1.35 "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif;
  box-shadow: 0 6px 22px rgba(10, 4, 30, 0.42); pointer-events: none; opacity: 0; visibility: hidden; transition: opacity 0.14s ease;
}
.hud.show { opacity: 1; visibility: visible; }
.row { display: flex; align-items: center; gap: 7px; white-space: nowrap; }
.label { color: #c3b6ee; flex: 0 0 auto; }
.value { margin-left: auto; font-variant-numeric: tabular-nums; }
.meter { flex: 1 1 42px; min-width: 42px; height: 5px; border-radius: 3px; background: rgba(255, 255, 255, 0.16); overflow: hidden; }
.fill { display: block; height: 100%; border-radius: 3px; background: #fbbf24; }
.fill[data-tone="warn"] { background: #fb923c; }
.fill[data-tone="bad"] { background: #f43f5e; }
.fill[data-tone="info"] { background: #a78bfa; }
.head {
  margin-top: 3px; padding-top: 7px; border-top: 1px solid rgba(167, 139, 250, 0.24); color: #a99be0;
  font-size: 9.5px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.head:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
.rule { height: 1px; margin: 2px 0 1px; background: rgba(167, 139, 250, 0.24); }
.tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
.tile { display: flex; flex-direction: column; align-items: center; padding: 4px 2px 3px; border-radius: 7px; background: rgba(255, 255, 255, 0.07); min-width: 0; }
.tile-value { color: #fff; font-size: 13px; font-weight: 700; line-height: 1.25; font-variant-numeric: tabular-nums; }
.tile-label { color: #b9adea; font-size: 9.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }

.menu {
  position: fixed; left: 0; top: 0; min-width: 220px; max-height: calc(100vh - 20px); overflow: auto; padding: 6px; background: light-dark(#fffdfb, #221b33); color: light-dark(#2a1b3d, #e9e3f8);
  border: 1px solid light-dark(#c4b5fd, #4a3d70); border-radius: 14px; box-shadow: 0 10px 30px light-dark(rgba(46, 24, 104, 0.32), rgba(0, 0, 0, 0.55));
  font: 500 12.5px/1.3 "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif;
  pointer-events: auto; display: none;
}
.menu.show { display: block; animation: hagemi-pop 0.14s ease-out; }
.item { display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 10px; border: 0; background: none; color: inherit; font: inherit; text-align: left; border-radius: 8px; cursor: pointer; }
.item:hover, .item:focus-visible { background: light-dark(#ede9fe, #362b52); outline: none; }
.item .icon { width: 18px; flex: 0 0 18px; text-align: center; font-size: 13px; }
.item .check { margin-left: auto; color: light-dark(#8b5cf6, #b59cff); font-weight: 700; }
.item.lead { font-weight: 700; color: light-dark(#5b21b6, #d2c3ff); background: linear-gradient(120deg, light-dark(#f3edff, #33284f), light-dark(#fdf0f7, #3a2840)); }
.item.lead:hover { background: linear-gradient(120deg, light-dark(#e9e0ff, #3d3060), light-dark(#fbe4f1, #46304d)); }
.divider { height: 1px; margin: 5px 6px; background: light-dark(#e9e3fb, #3a2f55); }

.panel {
  position: fixed; left: 0; top: 0; width: min(306px, calc(100vw - 44px)); max-height: min(78vh, 480px); padding: 10px 13px 8px; display: none; flex-direction: column;
  background: light-dark(#fffdfb, #221b33); color: light-dark(#2a1b3d, #e9e3f8); border: 1px solid light-dark(#c4b5fd, #4a3d70); border-radius: 13px; box-shadow: 0 12px 36px light-dark(rgba(46, 24, 104, 0.34), rgba(0, 0, 0, 0.55));
  font: 500 12.5px/1.35 "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif; pointer-events: auto;
}
.panel.show { display: flex; }
.panel-body { flex: 1 1 auto; min-height: min(250px, 50vh); overflow: auto; margin-right: -6px; padding: 0 6px 6px 0; scrollbar-width: thin; scrollbar-color: light-dark(#d9cffb, #4a3d6e) transparent; }
.pane[hidden], .tab[hidden] { display: none; }
.tabs { display: flex; gap: 3px; padding: 3px; margin: 2px 0 6px; background: light-dark(#f1ebff, #191326); border-radius: 12px; flex: 0 0 auto; }
.tab {
  flex: 1 1 0; min-width: 0; position: relative; display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 4px 2px 3px;
  border: 0; border-radius: 9px; background: transparent; color: light-dark(#6b5b95, #b2a6d4); font: inherit; font-size: 10.5px; font-weight: 600; cursor: pointer; white-space: nowrap;
  transition: background 0.15s, color 0.15s, transform 0.15s;
}
.tab:hover { background: light-dark(#e7defd, #2e2546); }
.tab:focus-visible { outline: 2px solid #8b5cf6; outline-offset: 1px; }
.tab-icon { font-size: 14px; line-height: 1.2; }
.tab[aria-selected="true"] { background: light-dark(#fff, #342a4f); color: light-dark(#5b32c8, #e2d8ff); box-shadow: 0 1px 5px light-dark(rgba(91, 50, 200, 0.2), rgba(0, 0, 0, 0.4)); }
.tab[aria-selected="true"] .tab-icon { transform: translateY(-1px) scale(1.12); }
.tab[data-news="true"]::after { content: ""; position: absolute; top: 3px; right: 20%; width: 7px; height: 7px; border-radius: 50%; background: #ff7a9c; box-shadow: 0 0 0 2px light-dark(#f1ebff, #191326); animation: hagemi-pulse 1.6s ease-in-out infinite; }
.tab[aria-selected="true"][data-news="true"]::after { box-shadow: 0 0 0 2px light-dark(#fff, #342a4f); }
.panel-head { display: flex; align-items: center; justify-content: space-between; font-size: 13.5px; margin-bottom: 4px; }
.panel-close { border: 0; background: none; color: inherit; font-size: 18px; line-height: 1; padding: 0 4px; cursor: pointer; border-radius: 6px; }
.panel-close:hover { background: light-dark(#ede9fe, #362b52); }
.panel-section { margin: 11px 0 5px; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; color: light-dark(#7c5cd6, #b9a2ff); }
.field { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 3px 0; }
.field > span { flex: 1 1 auto; }
.field select, .field input[type="number"], .field input[type="text"], .field input[type="password"], .field textarea {
  font: inherit; color: inherit; background: light-dark(#faf8ff, #2a2140); border: 1px solid light-dark(#d9cffb, #4a3d6e); border-radius: 7px; padding: 3px 6px; max-width: 148px;
}
.field input[type="number"] { width: 70px; }
.field input[type="text"], .field input[type="password"] { width: 148px; box-sizing: border-box; }
.field input[aria-invalid="true"] { border-color: light-dark(#e11d48, #f43f5e); background: light-dark(#fff1f2, #3a1a26); }
.field-error { color: light-dark(#be123c, #fda4af); font-size: 11px; margin: -1px 0 4px; word-break: break-word; }
.field input[type="checkbox"] { accent-color: #8b5cf6; width: 15px; height: 15px; }
.field textarea { width: 148px; resize: vertical; }
.api-test-btn { margin: 4px 0 6px; padding: 5px 10px; }
.api-test-status { font-size: 11px; margin-bottom: 4px; word-break: break-word; }
.api-test-status[data-state="ok"] { color: light-dark(#15803d, #4ade80); }
.api-test-status[data-state="fail"] { color: light-dark(#be123c, #fda4af); }
.model-list { display: flex; flex-direction: column; gap: 4px; margin-bottom: 4px; }
.model-row { display: flex; align-items: center; gap: 4px; padding: 3px 4px 3px 6px; border: 1px solid light-dark(#e4dafc, #3c3159); border-radius: 9px; background: light-dark(#faf8ff, #2a2140); cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; position: relative; }
.model-row:focus-visible { outline: 2px solid #a78bfa; outline-offset: 1px; }
.model-row.dragging { z-index: 1; cursor: grabbing; background: light-dark(#fff, #342a4f); border-color: #a78bfa; box-shadow: 0 6px 16px light-dark(rgba(91, 33, 182, 0.22), rgba(0, 0, 0, 0.5)); }
.model-grip { flex: 0 0 auto; color: #a78bfa; font-size: 13px; line-height: 1; }
.model-row.unknown .model-name { color: light-dark(#b45309, #fbbf24); text-decoration: underline dotted; }
.model-rank { flex: 0 0 16px; height: 16px; border-radius: 50%; background: light-dark(#ede4ff, #362b52); color: light-dark(#6d28d9, #cbb8ff); font-size: 10px; font-weight: 700; line-height: 16px; text-align: center; }
.model-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.model-btn { flex: 0 0 auto; width: 22px; height: 22px; border: 0; border-radius: 6px; background: transparent; color: light-dark(#6b4fa0, #c5b6ea); font: inherit; line-height: 1; cursor: pointer; }
.model-btn:hover:not(:disabled) { background: light-dark(#ede4ff, #362b52); }
.model-btn:disabled { opacity: 0.3; cursor: default; }
.model-add { font: inherit; color: inherit; background: light-dark(#faf8ff, #2a2140); border: 1px dashed light-dark(#c4b5fd, #5a4b85); border-radius: 9px; padding: 3px 6px; }
.slider-block { margin: 6px 0 10px; }
.slider-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.slider-label { flex: 1 1 auto; font-size: 13px; color: light-dark(#2a1b3d, #e9e3f8); }
.slider-val { font-size: 13px; font-variant-numeric: tabular-nums; color: light-dark(#3b2d56, #ddd4f3); }
.slider-default { border: 0; background: none; padding: 2px 4px; font: inherit; font-size: 12.5px; color: light-dark(#5b4b7a, #bdb2dc); cursor: pointer; border-radius: 5px; }
.slider-default:hover { background: light-dark(#ede9fe, #362b52); color: light-dark(#2a1b3d, #e9e3f8); }
.slider-default:focus-visible { outline: 2px solid #8b5cf6; outline-offset: 1px; }
.slider-track {
  -webkit-appearance: none; appearance: none; width: 100%; height: 6px; border-radius: 999px; outline: none; cursor: pointer;
  background: linear-gradient(to right, light-dark(#9370c7, #a58ae0) 0%, light-dark(#9370c7, #a58ae0) var(--pct, 50%), light-dark(#e2d6f6, #3d3259) var(--pct, 50%), light-dark(#e2d6f6, #3d3259) 100%);
}
.slider-track:focus-visible { outline: 2px solid #8b5cf6; outline-offset: 2px; }
.slider-track::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none; width: 16px; height: 16px; border-radius: 50%; background: light-dark(#9370c7, #a58ae0); border: none;
  box-shadow: 0 1px 4px light-dark(rgba(88, 48, 142, 0.35), rgba(0, 0, 0, 0.5)); cursor: pointer; transition: transform 0.12s ease;
}
.slider-track::-webkit-slider-thumb:hover { transform: scale(1.12); background: light-dark(#7c56b8, #b9a0f0); }
.size-reset { border: 1px solid light-dark(#d9cffb, #4a3d6e); border-radius: 6px; padding: 2px 7px; background: light-dark(#faf8ff, #2a2140); color: light-dark(#5b4390, #c5b6ea); font: inherit; font-size: 11px; cursor: pointer; }
.size-reset:hover { background: light-dark(#ede9fe, #362b52); }
.menu-sliders { padding: 4px 8px 2px; }
.menu-sliders .slider-block { margin: 4px 0 8px; }
.menu-sliders .slider-head { margin-bottom: 6px; }
.balance-panel {
  position: fixed; left: 0; top: 0; width: min(280px, calc(100vw - 42px)); max-height: min(72vh, 480px); overflow: auto; padding: 10px 13px 12px; display: none;
  background: light-dark(#fffdfb, #221b33); color: light-dark(#2a1b3d, #e9e3f8); border: 1px solid light-dark(#c4b5fd, #4a3d70); border-radius: 13px; box-shadow: 0 12px 36px light-dark(rgba(46, 24, 104, 0.34), rgba(0, 0, 0, 0.55));
  font: 500 12.5px/1.35 "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif; pointer-events: auto;
}
.balance-panel.show { display: block; }
.balance-list { display: grid; gap: 6px; margin: 8px 0 10px; }
.balance-group { margin-top: 4px; font-size: 11px; font-weight: 700; color: light-dark(#7c5cd6, #b9a2ff); }
.balance-row { display: flex; align-items: center; gap: 7px; font-size: 12px; }
.balance-row .label { color: light-dark(#52407a, #c3b8e3); }
.balance-row .meter { background: light-dark(#ece6fc, #3a2f55); }
.balance-row .fill { background: light-dark(#8b5cf6, #a78bfa); }
.balance-row .fill[data-tone="warn"] { background: light-dark(#ea580c, #fb923c); }
.balance-row .fill[data-tone="bad"] { background: light-dark(#e11d48, #fb7185); }
.balance-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 6px; }
.balance-meta { font-size: 11px; color: light-dark(#6b5b95, #b2a6d4); }
.panel-note { color: light-dark(#6b5b95, #b2a6d4); }
.panel-note + .panel-note { margin-top: 5px; }
.panel-link { color: light-dark(#7c3aed, #c4a8ff); margin-right: 12px; }
.update-card, .desk-card { margin: 10px 0; padding: 10px; border: 1px solid light-dark(#dfd3fa, #42365f); border-radius: 12px; background: linear-gradient(135deg, light-dark(#f3edff, #2c2345), light-dark(#fff3f7, #33233a)); }
.desk-card { background: linear-gradient(135deg, light-dark(#eef4ff, #212843), light-dark(#f6efff, #2a2245) 55%, light-dark(#fff3f7, #33233a)); }
.update-title { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
.update-paw { font-size: 17px; }
.update-version { margin-left: auto; font-size: 10px; color: light-dark(#786493, #a596c4); }
.update-status { margin: 5px 0 8px; }
.update-reason { margin-bottom: 8px; font-size: 11px; }
.update-button { width: 100%; border: 1px solid light-dark(#bba0ec, #6a55a6); border-radius: 16px; padding: 7px 10px; background: light-dark(#ede0ff, #3b2e5e); color: light-dark(#58308e, #e6dbff); font: inherit; font-weight: 700; cursor: pointer; }
.update-button:hover:not(:disabled) { background: light-dark(#e3cefc, #463870); }
.update-button:focus-visible { outline: 2px solid #8b5cf6; outline-offset: 2px; }
.update-button:disabled { cursor: default; opacity: .7; }
.update-button.soft { margin-top: 6px; background: transparent; border-color: light-dark(#d9cffb, #4a3d6e); color: light-dark(#6b4fa0, #c5b6ea); font-weight: 600; }
.update-button.soft:hover:not(:disabled) { background: light-dark(#f3edff, #30264a); }
.desk-progress { position: relative; height: 8px; margin: 4px 0 8px; border-radius: 99px; background: light-dark(#e9e1fb, #3a2f55); overflow: hidden; }
.desk-progress > span { position: absolute; inset: 0 auto 0 0; border-radius: 99px; background: repeating-linear-gradient(-45deg, light-dark(#a78bfa, #8b70d6) 0 8px, light-dark(#c4b5fd, #6d58b0) 8px 16px); background-size: 22px 22px; animation: hagemi-stripes 0.8s linear infinite; transition: width 0.3s ease; }
.desk-cmd { display: flex; align-items: center; gap: 6px; margin-top: 6px; }
.desk-cmd code { flex: 1 1 auto; min-width: 0; padding: 5px 7px; border-radius: 7px; background: light-dark(#2a1b3d, #120d1c); color: light-dark(#efe9ff, #e9e3f8); font: 10.5px/1.4 Consolas, "Cascadia Mono", Menlo, monospace; word-break: break-all; user-select: all; -webkit-user-select: all; }
.desk-cmd button { flex: 0 0 auto; border: 1px solid light-dark(#d9cffb, #4a3d6e); background: light-dark(#fff, #2b2240); color: light-dark(#5b21b6, #d2c3ff); font: inherit; font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 8px; cursor: pointer; }
.desk-cmd button:hover { background: light-dark(#f3edff, #30264a); }
.desk-hint { margin-top: 6px; font-size: 10.5px; color: light-dark(#8a78b3, #9d90c2); }
.desk-hint kbd { font: 600 10px/1 Consolas, Menlo, monospace; padding: 2px 4px; border: 1px solid light-dark(#d9cffb, #4a3d6e); border-bottom-width: 2px; border-radius: 4px; background: light-dark(#fff, #2b2240); }

/* Chat with her. Soft like her speech bubble; it stays open while you work elsewhere. */
.chat {
  position: fixed; left: 0; top: 0; width: min(330px, calc(100vw - 16px)); height: min(470px, calc(100vh - 16px)); display: none; flex-direction: column;
  background: linear-gradient(180deg, light-dark(#f5f0ff, #2b2245) 0, light-dark(#fffdfb, #221b33) 92px); color: light-dark(#2a1b3d, #e9e3f8); border: 1px solid light-dark(#c4b5fd, #4a3d70); border-radius: 20px;
  box-shadow: 0 16px 44px light-dark(rgba(46, 24, 104, 0.32), rgba(0, 0, 0, 0.55)), 0 2px 0 light-dark(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.05)) inset; overflow: hidden;
  font: 500 12.5px/1.45 "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif; pointer-events: auto;
}
.chat.show { display: flex; animation: hagemi-pop 0.18s ease-out; }
.chat-head { position: relative; display: flex; align-items: center; gap: 9px; padding: 10px 10px 9px 12px; cursor: grab; user-select: none; -webkit-user-select: none; touch-action: none; }
.chat-head:active { cursor: grabbing; }
.chat-head::after { content: '✦'; position: absolute; left: 44px; top: 6px; color: #f472b6; font-size: 9px; animation: hagemi-twinkle 2.6s ease-in-out infinite; }
.chat-avatar { position: relative; flex: 0 0 40px; width: 40px; height: 40px; border-radius: 50%; background: radial-gradient(circle at 50% 35%, light-dark(#fff, #4a3d72), light-dark(#ede4ff, #2c2344)); box-shadow: 0 0 0 2px light-dark(#c4b5fd, #5a4b85), 0 3px 8px light-dark(rgba(91, 33, 182, 0.2), rgba(0, 0, 0, 0.4)); overflow: hidden; }
.chat-avatar canvas { width: 100%; height: 100%; display: block; }
.chat-dot { position: absolute; left: 41px; top: 39px; width: 9px; height: 9px; border-radius: 50%; background: #34d399; box-shadow: 0 0 0 2px light-dark(#fff, #2b2245); }
.chat-dot[data-busy="true"] { background: #fbbf24; animation: hagemi-pulse 1s ease-in-out infinite; }
.chat-who { flex: 1 1 auto; min-width: 0; }
.chat-name { font-size: 14px; font-weight: 700; color: light-dark(#3b1d73, #efe8ff); }
.chat-model { position: relative; display: inline-flex; align-items: center; gap: 4px; max-width: 100%; margin-top: 2px; padding: 1px 7px 1px 6px; border-radius: 999px; background: light-dark(#ede4ff, #362b52); color: light-dark(#6d28d9, #cbb8ff); font-size: 10.5px; font-weight: 600; white-space: nowrap; overflow: hidden; box-sizing: border-box; cursor: pointer; }
.chat-model:hover, .chat-model:focus-within { background: light-dark(#e0d2ff, #3f3263); box-shadow: 0 0 0 1.5px light-dark(#c4b5fd, #5a4b85); }
.chat-model-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.chat-model-caret { flex: 0 0 auto; font-size: 9px; opacity: 0.75; }
.chat-model-pick { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font: inherit; font-size: 12px; }
.chat-model.static { cursor: default; }
.chat-model.static:hover, .chat-model.static:focus-within { background: light-dark(#ede4ff, #362b52); box-shadow: none; }
.chat-model.static .chat-model-caret, .chat-model.static .chat-model-pick { display: none; }
.chat-model.changed { animation: hagemi-flash 0.9s ease-out; }
.chat-btn { flex: 0 0 auto; width: 28px; height: 28px; border: 0; border-radius: 50%; background: transparent; color: light-dark(#6b4fa0, #c5b6ea); font: inherit; font-size: 14px; line-height: 1; cursor: pointer; }
.chat-btn:hover:not(:disabled) { background: light-dark(#ede4ff, #362b52); }
.chat-btn:disabled { opacity: 0.4; cursor: default; }
.chat-btn.close { font-size: 19px; }
.chat-tabs { display: flex; gap: 3px; margin: 0 10px 6px; padding: 3px; background: light-dark(#f1ebff, #191326); border-radius: 11px; flex: 0 0 auto; }
.chat-tab {
  position: relative; flex: 1 1 0; min-width: 0; border: 0; border-radius: 8px; padding: 4px 8px; background: transparent;
  color: light-dark(#6b5b95, #b2a6d4); font: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  transition: background 0.15s, color 0.15s;
}
.chat-tab:hover { background: light-dark(#e7defd, #2e2546); }
.chat-tab[aria-selected="true"] { background: light-dark(#fff, #342a4f); color: light-dark(#5b32c8, #e2d8ff); box-shadow: 0 1px 4px light-dark(rgba(91, 50, 200, 0.18), rgba(0, 0, 0, 0.4)); }
.chat-tab[data-news="true"]::after { content: ""; position: absolute; top: 4px; right: 8px; width: 6px; height: 6px; border-radius: 50%; background: #ff7a9c; animation: hagemi-pulse 1.6s ease-in-out infinite; }
.chat-log[hidden], .remarks-log[hidden], .chat-compose[hidden] { display: none; }
.chat-log, .remarks-log { flex: 1 1 auto; overflow-y: auto; padding: 4px 12px 10px; display: flex; flex-direction: column; gap: 8px; user-select: text; -webkit-user-select: text; scrollbar-width: thin; scrollbar-color: light-dark(#d9cffb, #4a3d6e) transparent; }
.msg { max-width: 84%; padding: 7px 11px 8px; border-radius: 15px; white-space: pre-wrap; word-break: break-word; cursor: text; }
.msg.her { align-self: flex-start; background: light-dark(#fff, #2b2240); border: 1.5px solid light-dark(#ddd0fb, #42365f); border-bottom-left-radius: 5px; box-shadow: 0 2px 6px light-dark(rgba(91, 33, 182, 0.06), rgba(0, 0, 0, 0.25)); }
.msg.her.from-remark { background: linear-gradient(180deg, light-dark(#faf7ff, #2e2548), light-dark(#fff, #2b2240)); border-color: light-dark(#c4b5fd, #5a4b85); }
.msg-tag { font-size: 10px; font-weight: 700; color: light-dark(#7c3aed, #c4a8ff); margin-bottom: 3px; }
.msg-ctx, .remark-ctx { margin-top: 6px; font-size: 11px; color: light-dark(#5e4c85, #b7abd8); }
.msg-ctx summary, .remark-ctx summary { cursor: pointer; color: light-dark(#7c5cd6, #b9a2ff); font-weight: 600; user-select: none; -webkit-user-select: none; }
.remark-ctx-body { margin-top: 4px; padding: 6px 8px; border-radius: 8px; background: light-dark(#f6f1ff, #2a2140); border: 1px solid light-dark(#e7defd, #3a2f55); display: flex; flex-direction: column; gap: 3px; white-space: pre-wrap; word-break: break-word; }
.remark-sit { font-weight: 700; color: light-dark(#4c2a8a, #dccfff); }
.remark-fact { color: light-dark(#5b4b7a, #bdb2dc); font-size: 10.5px; line-height: 1.4; }
.remark-card { padding: 9px 11px; border-radius: 14px; background: light-dark(#fff, #2b2240); border: 1.5px solid light-dark(#e2d7fc, #3c3159); box-shadow: 0 2px 7px light-dark(rgba(91, 33, 182, 0.06), rgba(0, 0, 0, 0.25)); display: flex; flex-direction: column; gap: 4px; }
.remark-meta { display: flex; align-items: center; gap: 6px; font-size: 10.5px; color: light-dark(#8470ad, #a395cb); }
.remark-model { margin-left: auto; max-width: 65%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 1px 6px; border-radius: 999px; background: light-dark(#f3edff, #30264a); color: light-dark(#6d28d9, #cbb8ff); font-size: 10px; font-weight: 600; }
.remark-text { color: light-dark(#2a1b3d, #e9e3f8); font-size: 12.5px; line-height: 1.45; white-space: pre-wrap; word-break: break-word; cursor: text; }
.remark-foot { display: flex; justify-content: flex-end; margin-top: 3px; }
.remark-reply { border: 1px solid light-dark(#d4c4fa, #4f4178); background: light-dark(#f7f3ff, #2d2443); color: light-dark(#5b21b6, #d2c3ff); font: inherit; font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 999px; cursor: pointer; }
.remark-reply:hover:not(:disabled) { background: light-dark(#ede4ff, #3a2f57); border-color: light-dark(#b79df7, #6c58a8); }
.remark-reply:disabled { opacity: 0.45; cursor: default; }
.msg.you { align-self: flex-end; background: linear-gradient(135deg, light-dark(#8b5cf6, #6d45d0), light-dark(#a78bfa, #8466d8)); color: #fff; border-bottom-right-radius: 5px; box-shadow: 0 3px 10px light-dark(rgba(124, 58, 237, 0.25), rgba(0, 0, 0, 0.35)); }
.msg.oops { align-self: flex-start; background: light-dark(#fff1f4, #3a1a26); border: 1.5px dashed light-dark(#fda4af, #9f4a5c); color: light-dark(#9f1239, #fecdd3); border-bottom-left-radius: 5px; }
.msg .badge { display: inline-block; margin-top: 4px; padding: 1px 7px; border-radius: 999px; background: rgba(255, 255, 255, 0.24); font-size: 10.5px; font-weight: 600; }
.msg .badge:first-child { margin-top: 0; }
.note { align-self: center; max-width: 92%; padding: 2px 9px; border-radius: 999px; background: light-dark(#f6f1ff, #2a2140); color: light-dark(#7c6aa8, #ab9fd0); font-size: 10.5px; text-align: center; }
.typing { align-self: flex-start; display: flex; align-items: center; gap: 4px; padding: 9px 12px; background: light-dark(#fff, #2b2240); border: 1.5px solid light-dark(#ddd0fb, #42365f); border-radius: 15px; border-bottom-left-radius: 5px; }
.typing span { width: 6px; height: 6px; border-radius: 50%; background: #a78bfa; animation: hagemi-hop 1s ease-in-out infinite; }
.typing span:nth-child(2) { animation-delay: 0.15s; }
.typing span:nth-child(3) { animation-delay: 0.3s; }
.typing em { margin-left: 4px; font-style: normal; font-size: 10.5px; color: light-dark(#8a78b3, #9d90c2); }
.chat-empty { margin: auto 0; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 4px 6px 0; color: light-dark(#6b5b95, #b2a6d4); }
.chat-empty canvas { width: 92px; height: 104px; animation: hagemi-float 3.2s ease-in-out infinite; }
.chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.chip { border: 1px solid light-dark(#ddd0fb, #42365f); background: light-dark(#fff, #2b2240); color: light-dark(#5b21b6, #d2c3ff); font: inherit; font-size: 11.5px; padding: 4px 10px; border-radius: 999px; cursor: pointer; }
.chip:hover { background: light-dark(#f3edff, #30264a); border-color: light-dark(#c4b5fd, #5a4b85); }
.chat-compose { padding: 8px 10px 10px; border-top: 1px solid light-dark(#efe8fd, #342a4c); background: light-dark(#fffdfb, #221b33); }
.chat-tools { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.look { display: inline-flex; align-items: center; gap: 5px; border: 1.5px solid light-dark(#ddd0fb, #42365f); background: light-dark(#faf8ff, #2a2140); color: light-dark(#6b4fa0, #c5b6ea); font: inherit; font-size: 11.5px; font-weight: 600; padding: 3px 10px 3px 8px; border-radius: 999px; cursor: pointer; transition: background .15s, color .15s, box-shadow .15s; }
.look:hover:not(:disabled) { background: light-dark(#f0e9ff, #30264a); }
.look[aria-pressed="true"] { background: linear-gradient(135deg, #8b5cf6, #c084fc); border-color: #8b5cf6; color: #fff; box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.3); animation: hagemi-glow 1.6s ease-in-out infinite; }
.look:disabled { opacity: 0.5; cursor: not-allowed; }
.chat-hint { margin-left: auto; font-size: 10px; color: light-dark(#a597c8, #8f83b3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.chat-row { display: flex; align-items: flex-end; gap: 7px; }
.chat-row textarea { flex: 1 1 auto; min-height: 20px; max-height: 110px; resize: none; padding: 8px 11px; border: 1.5px solid light-dark(#ddd0fb, #42365f); border-radius: 16px; background: light-dark(#fff, #2b2240); color: inherit; font: inherit; line-height: 1.4; outline: none; transition: border-color .15s, box-shadow .15s; }
.chat-row textarea:focus { border-color: #a78bfa; box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.2); }
.send { flex: 0 0 36px; width: 36px; height: 36px; border: 0; border-radius: 50%; background: linear-gradient(135deg, #8b5cf6, #c084fc); color: #fff; cursor: pointer; display: grid; place-items: center; box-shadow: 0 4px 10px light-dark(rgba(124, 58, 237, 0.3), rgba(0, 0, 0, 0.4)); transition: transform .12s, opacity .12s; }
.send:hover:not(:disabled) { transform: scale(1.07) rotate(-6deg); }
.send:disabled { opacity: 0.45; cursor: default; box-shadow: none; }
.send svg { width: 19px; height: 19px; fill: currentColor; }
.chat button:focus-visible, .menu button:focus-visible { outline: 2px solid #8b5cf6; outline-offset: 2px; }

@keyframes hagemi-pop { from { opacity: 0; transform-origin: top left; scale: 0.96; } to { opacity: 1; scale: 1; } }
@keyframes hagemi-hop { 0%, 60%, 100% { transform: translateY(0); opacity: 0.55; } 30% { transform: translateY(-4px); opacity: 1; } }
@keyframes hagemi-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
@keyframes hagemi-twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
@keyframes hagemi-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.3); } }
@keyframes hagemi-glow { 0%, 100% { box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.3); } 50% { box-shadow: 0 0 0 5px rgba(192, 132, 252, 0.25); } }
@keyframes hagemi-flash { from { background: #f9a8d4; color: #fff; } to { background: light-dark(#ede4ff, #362b52); color: light-dark(#6d28d9, #cbb8ff); } }
@keyframes hagemi-stripes { from { background-position: 0 0; } to { background-position: 22px 0; } }
@media (prefers-reduced-motion: reduce) {
  .chat.show, .menu.show, .chat-empty canvas, .typing span, .look[aria-pressed="true"], .chat-head::after, .desk-progress > span, .chat-dot[data-busy="true"], .tab[data-news="true"]::after, .tab-icon { animation: none; }
}
`;
