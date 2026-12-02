// GrandHA 0.1.1-beta.1 | Built with node frontend/build.mjs
(() => {
"use strict";
const officialRepository = "https://github.com/danoev/GrandHA";
const panelStyles = ":host {\n  display: block;\n  height: 100%;\n  min-height: 0;\n  color-scheme: inherit;\n  --canvas: var(--primary-background-color, light-dark(#f2f2ed, #141817));\n  --surface: var(--card-background-color, light-dark(#fdfdf9, #1d2221));\n  --inset: light-dark(#e9ece6, #181d1b);\n  --line: var(--divider-color, light-dark(#cdd3cb, #3a413c));\n  --ink: var(--primary-text-color, light-dark(#172019, #e9eee8));\n  --soft: var(--secondary-text-color, light-dark(#48594e, #acb9ae));\n  --accent: light-dark(#b9dd72, #c6e891);\n  --accent-ink: #223319;\n  --warning: light-dark(#885508, #edc981);\n  --danger: light-dark(#963628, #ffb4a1);\n  font: 14px/1.45 var(--ha-font-family-body, Roboto, 'Helvetica Neue', Arial, sans-serif);\n  color: var(--ink);\n  background: var(--canvas);\n}\n* {\n  box-sizing: border-box;\n}\n[hidden] {\n  display: none !important;\n}\n.shell {\n  min-height: 380px;\n  height: 100%;\n  display: flex;\n  flex-direction: column;\n}\nbutton,\ninput,\nselect,\ntextarea {\n  font: inherit;\n  color: inherit;\n}\nbutton {\n  cursor: pointer;\n}\nbutton {\n  min-height: 32px;\n  border: 1px solid var(--line);\n  background: var(--surface);\n  border-radius: 4px;\n  padding: 5px 11px;\n  line-height: 1.3;\n  font-size: 13px;\n  font-weight: 550;\n}\nbutton:hover {\n  border-color: var(--soft);\n}\nbutton:disabled {\n  opacity: 0.45;\n  cursor: default;\n}\nbutton:focus-visible,\ninput:focus-visible,\nselect:focus-visible,\nsummary:focus-visible {\n  outline: 3px solid #83aafb;\n  outline-offset: 2px;\n}\nbutton.accent,\n.picked {\n  background: var(--accent);\n  color: var(--accent-ink);\n  border-color: var(--accent);\n}\nbutton.halt,\nbutton.live {\n  color: var(--warning);\n  border-color: var(--warning);\n}\n.danger-link {\n  color: var(--danger);\n  margin-left: auto;\n}\n.mast {\n  display: flex;\n  align-items: center;\n  gap: 17px;\n  min-height: 54px;\n  padding: 0 20px;\n  background: #161b18;\n  color: #eef3ec;\n  border-bottom: 1px solid #414a40;\n}\n.brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  font-weight: 760;\n  font-size: 22px;\n  letter-spacing: -1px;\n}\n.brand > i {\n  display: flex;\n  gap: 2px;\n  align-items: center;\n  height: 25px;\n  width: 26px;\n  transform: skewY(-9deg);\n}\n.brand b {\n  width: 4px;\n  background: #c6e891;\n  height: 12px;\n  border-radius: 1px;\n}\n.brand b:nth-child(2) {\n  height: 22px;\n}\n.brand b:nth-child(3) {\n  height: 16px;\n}\n.brand b:nth-child(4) {\n  height: 8px;\n}\n.environment {\n  font-size: 12px;\n  border-left: 1px solid #52604f;\n  padding-left: 15px;\n  color: #c1cdc0;\n}\n.mast-actions {\n  display: flex;\n  align-items: center;\n  gap: 18px;\n  margin-left: auto;\n  font-size: 12px;\n}\n.health {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  color: #c2d6b2;\n}\n.health i,\n.state i {\n  display: inline-block;\n  background: #88ad59;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n}\n.active {\n  font-variant-numeric: tabular-nums;\n  color: #e2e8dd;\n}\n.stopall {\n  color: #ffd4c8;\n  border-color: #b67865;\n  background: #392723;\n  font-weight: 650;\n}\n.mobile-menu,\n.ha-menu {\n  color: #edf1ea;\n  background: transparent;\n  border: 1px solid #536052;\n  min-width: 34px;\n}\n.mobile-menu,\n.mobile-home,\n.demo-short {\n  display: none;\n}\n.body {\n  display: flex;\n  flex: 1;\n  min-height: 0;\n  overflow: hidden;\n}\nnav {\n  background: var(--inset);\n  border-right: 1px solid var(--line);\n  width: 184px;\n  flex: none;\n  padding: 22px 10px;\n  overflow: auto;\n}\n.nav-head,\n.footer-brand,\nh4 {\n  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;\n  font-size: 11px;\n  text-transform: uppercase;\n  letter-spacing: 1.4px;\n}\n.nav-head {\n  font-size: 10px;\n  margin: 0 10px 15px;\n  color: var(--soft);\n  font-weight: 650;\n}\nnav button {\n  display: flex;\n  align-items: center;\n  width: 100%;\n  gap: 12px;\n  background: none;\n  border: 1px solid transparent;\n  border-radius: 4px;\n  padding: 8px 10px;\n  margin: 2px 0;\n  text-align: left;\n  font-weight: 550;\n  color: var(--soft);\n}\nnav button span {\n  width: 16px;\n  font-size: 17px;\n  text-align: center;\n  line-height: 1;\n}\nnav button[aria-current] {\n  background: var(--surface);\n  color: var(--ink);\n  border-color: var(--line);\n  box-shadow: inset 2px 0 0 #86a94e;\n}\nmain {\n  min-width: 0;\n  flex: 1;\n  overflow: auto;\n  overscroll-behavior: contain;\n  background: var(--canvas);\n  position: relative;\n}\n.page,\n.editor {\n  padding: 24px;\n  min-width: 0;\n}\n.page {\n  max-width: 1500px;\n  margin: auto;\n}\n.workspace.with-inspector {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) minmax(244px, 284px);\n  min-height: 100%;\n}\n.inspector {\n  background: var(--inset);\n  border-left: 1px solid var(--line);\n  padding: 24px 16px;\n  min-width: 0;\n}\n.inspector summary,\n.selection summary {\n  cursor: pointer;\n  font-weight: 650;\n  list-style-position: inside;\n}\n.inspector summary {\n  font-size: 16px;\n}\n.inspector .inspector-fields {\n  margin-top: 16px;\n  display: grid;\n  gap: 9px;\n}\n.inspector h4 {\n  margin: 12px 0 0;\n}\n.cap-row {\n  border-top: 1px solid var(--line);\n  padding-top: 6px;\n  font-size: 12px;\n}\nh2,\nh3,\nh4,\np {\n  margin: 0;\n}\nh2 {\n  font-size: 24px;\n  letter-spacing: -0.8px;\n  line-height: 1.2;\n}\nh3 {\n  font-size: 17px;\n  letter-spacing: -0.3px;\n}\nh4 {\n  font-size: 11px;\n  color: var(--soft);\n}\n.section-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  margin-bottom: 14px;\n}\n.section-head h3 {\n  margin: 0;\n}\nsection {\n  border-top: 1px solid var(--line);\n  padding-top: 18px;\n  margin-top: 20px;\n}\nsection h3 {\n  margin-bottom: 12px;\n}\n.muted,\nsmall,\n.caption {\n  color: var(--soft);\n}\nsmall {\n  font-size: 12px;\n}\n.caption {\n  font-size: 12px;\n  margin: 10px 0;\n}\n.actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n  align-items: center;\n}\n.field-grid,\n.filterbar {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr));\n  gap: 12px;\n}\n.field-grid + .field-grid,\n.field-grid + .field,\n.field-grid + div {\n  margin-top: 12px;\n}\n.field {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n}\n.field > span,\n.check {\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--soft);\n}\n.check {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\ninput,\nselect {\n  min-width: 0;\n  max-width: 100%;\n  border: 1px solid var(--line);\n  border-radius: 4px;\n  background: var(--surface);\n  padding: 6px 9px;\n  min-height: 34px;\n  color: var(--ink);\n}\ninput[type='color'] {\n  width: 100%;\n  padding: 3px;\n  cursor: pointer;\n}\ninput[type='checkbox'] {\n  accent-color: #719746;\n  min-height: 18px;\n  width: 18px;\n  margin: 0;\n}\n.state {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n.state.caution i {\n  background: var(--warning);\n}\n.swatch {\n  width: 13px;\n  height: 13px;\n  display: inline-block;\n  vertical-align: -2px;\n  border: 1px solid #7778;\n  border-radius: 3px;\n  margin-right: 5px;\n}\n.cap {\n  display: inline-block;\n  margin: 1px 2px 1px 0;\n  border: 1px solid var(--line);\n  padding: 1px 4px;\n  border-radius: 3px;\n  font-size: 10px;\n  font-family: ui-monospace, monospace;\n  color: var(--soft);\n}\n.table-scroll {\n  max-width: 100%;\n  overflow: auto;\n}\ntable {\n  width: 100%;\n  border-spacing: 0;\n  font-size: 13px;\n  background: var(--surface);\n  color: var(--ink);\n}\ntd,\nth {\n  padding: 9px 10px;\n  text-align: left;\n  border-bottom: 1px solid var(--line);\n  vertical-align: middle;\n}\nth {\n  font-size: 11px;\n  font-weight: 650;\n  color: var(--soft);\n  background: var(--inset);\n}\ntd small,\n.item-main small {\n  display: block;\n}\n.code {\n  font-variant-numeric: tabular-nums;\n}\n.selected td:first-child {\n  box-shadow: inset 2px 0 0 #82a75a;\n}\n.library {\n  list-style: none;\n  padding: 0;\n  margin: 0;\n  border-top: 1px solid var(--line);\n}\n.library > li {\n  display: flex;\n  align-items: center;\n  gap: 15px;\n  justify-content: space-between;\n  padding: 12px 0;\n  border-bottom: 1px solid var(--line);\n}\n.item-main {\n  min-width: 0;\n  overflow-wrap: anywhere;\n  display: grid;\n  justify-items: start;\n  gap: 3px;\n}\n.swatches {\n  height: 8px;\n  display: inline-flex;\n  gap: 2px;\n}\n.swatches i {\n  width: 16px;\n  border-radius: 1px;\n}\n.metrics {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));\n  border: 1px solid var(--line);\n  border-right: 0;\n  background: var(--surface);\n}\n.metrics button {\n  border: 0;\n  border-right: 1px solid var(--line);\n  border-radius: 0;\n  padding: 15px;\n  display: grid;\n  justify-content: start;\n  text-align: left;\n  gap: 4px;\n}\n.metrics strong {\n  font-size: 24px;\n  font-weight: 660;\n  line-height: 1;\n}\n.metrics span {\n  color: var(--soft);\n  font-size: 12px;\n}\n.welcome,\n.empty,\n.loading {\n  padding: 18px;\n  background: var(--surface);\n  border: 1px solid var(--line);\n  margin: 0 0 16px;\n}\n.welcome p {\n  max-width: 66ch;\n  margin: 8px 0 14px;\n}\n.warnings,\n.notice,\n.banner-live,\n.banner-error {\n  padding: 10px 14px;\n  margin: 0 0 12px;\n  border-left: 3px solid var(--warning);\n  background: var(--inset);\n  color: var(--ink);\n}\n.warnings {\n  margin: 10px 0 0;\n  padding-left: 26px;\n  font-size: 12px;\n}\n.banner-live,\n.banner-error,\n.notice {\n  margin: 0;\n}\n.banner-error {\n  border-color: var(--danger);\n}\n.banner-error button,\n.banner-live button {\n  margin: 3px;\n}\n.selection {\n  border: 1px solid var(--line);\n  background: var(--surface);\n  margin-top: 12px;\n  padding: 10px 12px;\n}\n.selection summary b {\n  font-family: ui-monospace, monospace;\n  font-size: 11px;\n  background: var(--inset);\n  padding: 1px 5px;\n}\n.selection[open] > summary {\n  margin-bottom: 12px;\n}\n.selection .actions,\n.step-detail .actions {\n  margin-top: 8px;\n}\n.fixture-checks {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));\n  gap: 8px;\n  margin: 10px 0;\n}\n.fixture-checks label {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  font-size: 12px;\n}\n.fixture-checks small {\n  display: block;\n}\n.ordered {\n  padding-left: 23px;\n  margin: 12px 0 0;\n}\n.ordered li {\n  border-top: 1px solid var(--line);\n  padding: 5px;\n}\n.ordered li strong {\n  font-weight: 500;\n  display: inline-block;\n  min-width: 44%;\n}\n.ordered button {\n  min-width: 30px;\n  margin: 1px;\n}\n.sim {\n  padding: 14px;\n  background: var(--surface);\n  border: 1px solid var(--line);\n  border-radius: 4px;\n}\n.sim .section-head {\n  margin-bottom: 12px;\n}\n.sim h3 {\n  margin: 0;\n}\n.sim-label {\n  font-size: 11px;\n  font-family: ui-monospace, monospace;\n  color: var(--soft);\n}\n.tile-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(95px, 100%), 1fr));\n  gap: 5px;\n  margin: 0 0 12px;\n}\n.tile {\n  position: relative;\n  background: var(--inset);\n  border: 1px solid var(--line);\n  border-radius: 4px;\n  padding: 9px;\n  overflow: hidden;\n}\n.tile-emitter {\n  height: 16px;\n  border: 1px solid #7775;\n  border-radius: 2px;\n  transition-property: background-color, opacity;\n  transition-timing-function: linear;\n}\n.tile-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  color: var(--soft);\n  font:\n    10px ui-monospace,\n    monospace;\n  margin: 9px 0 2px;\n}\n.tile strong {\n  font-size: 12px;\n  display: block;\n}\n.tile small {\n  display: block;\n  font-size: 9px;\n}\n.step-detail {\n  background: var(--surface);\n  border: 1px solid var(--line);\n  padding: 12px;\n}\n.step-detail .section-head .actions {\n  margin: 0;\n}\n.attributes {\n  grid-template-columns: repeat(auto-fit, minmax(min(115px, 100%), 1fr));\n}\n.editor-actions {\n  position: sticky;\n  bottom: 0;\n  margin-top: 18px;\n  padding: 10px 0;\n  background: var(--canvas);\n  border-top: 1px solid var(--line);\n  z-index: 1;\n}\nfooter {\n  display: flex;\n  gap: 18px;\n  min-height: 28px;\n  align-items: center;\n  padding: 4px 16px;\n  font-size: 11px;\n  color: var(--soft);\n  border-top: 1px solid var(--line);\n  background: var(--inset);\n}\n.footer-brand {\n  font-size: 9px;\n}\nfooter span:last-child {\n  margin-left: auto;\n}\n.diagnostics {\n  margin: 0;\n}\n.diagnostics div {\n  display: grid;\n  grid-template-columns: minmax(130px, 0.45fr) minmax(0, 1fr);\n  gap: 8px;\n  padding: 6px;\n  border-bottom: 1px solid var(--line);\n}\ndd {\n  margin: 0;\n  overflow-wrap: anywhere;\n}\n@media (max-width: 1100px) {\n  nav {\n    width: 150px;\n  }\n  .editor,\n  .page {\n    padding: 16px;\n  }\n  .workspace.with-inspector {\n    grid-template-columns: minmax(0, 1fr) 228px;\n  }\n  .inspector {\n    padding: 16px 12px;\n  }\n}\n@media (max-width: 900px) {\n  .mobile-menu {\n    display: block;\n  }\n  .body {\n    position: relative;\n  }\n  nav {\n    display: none;\n  }\n  nav.show {\n    display: block;\n    position: absolute;\n    z-index: 4;\n    left: 0;\n    top: 0;\n    bottom: 0;\n    width: 200px;\n    box-shadow: 4px 0 14px #0003;\n  }\n  .mast {\n    padding: 0 10px;\n    gap: 9px;\n  }\n  .ha-menu {\n    min-width: 30px;\n  }\n  .workspace.with-inspector {\n    display: flex;\n    flex-direction: column;\n  }\n  .inspector {\n    border: 0;\n    border-top: 1px solid var(--line);\n    order: -1;\n  }\n  .inspector-fields {\n    grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));\n  }\n  .tile-grid {\n    grid-template-columns: repeat(auto-fit, minmax(85px, 1fr));\n  }\n}\n@media (max-width: 600px) {\n  .demo-short {\n    display: block;\n    font:\n      10px/1.2 ui-monospace,\n      monospace;\n    letter-spacing: 0;\n    color: #c3d8af;\n  }\n  .mobile-home {\n    display: block;\n  }\n  .health,\n  .environment,\n  .footer-brand {\n    display: none;\n  }\n  .mast-actions {\n    gap: 7px;\n  }\n  .brand {\n    font-size: 19px;\n    gap: 6px;\n  }\n  .mast .ha-menu {\n    display: none;\n  }\n  .mast {\n    min-height: 50px;\n  }\n  .page,\n  .editor {\n    padding: 12px;\n  }\n  .section-head {\n    gap: 6px;\n    flex-wrap: wrap;\n  }\n  .library > li {\n    align-items: flex-start;\n    flex-direction: column;\n    gap: 7px;\n  }\n  .library .actions {\n    align-self: flex-end;\n  }\n  .field-grid,\n  .filterbar {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .tile-grid {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n  .inspector {\n    padding: 10px 12px;\n  }\n  button,\n  input,\n  select,\n  summary {\n    min-height: 40px;\n  }\n  summary {\n    align-content: center;\n  }\n  .metrics {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n  .metrics button {\n    padding: 10px;\n  }\n  .sim {\n    padding: 10px;\n  }\n  .diagnostics div {\n    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);\n  }\n  .editor-actions {\n    position: static;\n  }\n  .section-head h2 {\n    font-size: 21px;\n  }\n  .active {\n    font-size: 11px;\n  }\n  .brand > i {\n    width: 21px;\n  }\n  .mast .mobile-menu {\n    min-width: 32px;\n  }\n  .tile small {\n    overflow-wrap: anywhere;\n  }\n  footer {\n    gap: 9px;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  *,\n  *::after,\n  *::before {\n    transition-duration: 0s !important;\n  }\n}\n.executors {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(106px, 100%), 1fr));\n  gap: 6px;\n}\n.executors > div > small:first-child {\n  font:\n    11px/1.4 ui-monospace,\n    monospace;\n  color: var(--soft);\n}\n.layout-cell button[aria-pressed='true'] {\n  border-color: #88ab5a;\n  box-shadow: inset 0 0 0 1px #88ab5a;\n  background: var(--inset);\n}\n.record {\n  background: var(--surface);\n  border: 1px solid var(--line);\n  padding: 14px;\n}\n.record .actions,\n.layout-scroll + .field-grid + .actions,\n.tabs,\n.executors .actions {\n  margin: 10px 0;\n}\n.layout-scroll {\n  width: 100%;\n  overflow: auto;\n}\n.layout-grid {\n  display: grid;\n  gap: 5px;\n  padding: 4px;\n}\n.layout-cell {\n  min-height: 46px;\n  border: 1px dashed var(--line);\n  display: grid;\n}\n.layout-cell button {\n  width: 100%;\n}\n.layout-cell .empty-cell {\n  border: 0;\n  font-weight: 400;\n  background: transparent;\n  color: var(--soft);\n  font-size: 12px;\n}\n.executors {\n  grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));\n  margin: 12px 0;\n}\n.executors > div {\n  border: 1px solid var(--line);\n  padding: 12px;\n  background: var(--surface);\n}\n.tabs {\n  display: flex;\n  gap: 6px;\n}\n.help-actions {\n  gap: 6px;\n}\n.community textarea {\n  background: var(--surface);\n  border: 1px solid var(--line);\n  border-radius: 4px;\n  color: var(--ink);\n  padding: 10px;\n  margin: 4px 0 8px;\n  width: 100%;\n  max-width: 800px;\n  resize: vertical;\n}\n.community pre {\n  font:\n    12px/1.6 ui-monospace,\n    monospace;\n  white-space: pre-wrap;\n}\n.help-environment {\n  margin-top: 15px;\n  border-top: 1px solid var(--line);\n  padding-top: 12px;\n}\n.help-environment summary {\n  cursor: pointer;\n  font-weight: 650;\n}\n.help-link {\n  display: inline-block;\n  padding: 6px 0;\n  color: var(--ink);\n}\n/* The Programmer is an operating surface. Lighting colours belong to fixture values. */\n.programmer-desk {\n  color: var(--desk-ink, var(--ink));\n  --desk-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  --desk-key: light-dark(#edf2f5, #20292e);\n  --desk-tint: light-dark(#e3eef6, #24323b);\n  --desk-hair: light-dark(#dce2e5, #2b3337);\n  --desk-unit: light-dark(#38566d, #adcde3);\n  font-variant-numeric: tabular-nums;\n  min-width: 0;\n}\n.programmer-desk section {\n  padding: 0;\n  margin: 0;\n  border: 0;\n  min-width: 0;\n}\n.programmer-desk button,\n.programmer-desk input,\n.programmer-desk select {\n  border-radius: 3px;\n  border-color: var(--desk-line, var(--line));\n  background: var(--desk-key);\n  color: var(--desk-ink, var(--ink));\n  min-height: 32px;\n}\n.programmer-desk button:hover:not(:disabled) {\n  border-color: var(--desk-muted, var(--soft));\n}\n.programmer-desk :is(input, button, select):focus-visible {\n  outline: 2px solid var(--desk-select);\n  outline-offset: 2px;\n}\n.programmer-desk .field > span,\n.programmer-desk small,\n.programmer-desk .desk-empty,\n.programmer-desk h4 {\n  color: var(--desk-muted, var(--soft));\n}\n.programmer-desk .field > span,\n.programmer-desk .encoder-name {\n  font-size: 12px;\n  line-height: 1.3;\n  font-weight: 550;\n}\n.desk-title,\n.desk-title > div,\n.desk-output-actions,\n.bank-head,\n.bank-command,\n.desk-command-line,\n.desk-playback-line {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  min-width: 0;\n}\n.desk-title {\n  justify-content: space-between;\n  gap: 14px;\n  padding: 0 0 13px;\n  border-bottom: 1px solid var(--desk-line);\n}\n.desk-title h2 {\n  font-size: clamp(23px, 1.8vw, 31px);\n  font-weight: 650;\n  line-height: 1.15;\n  letter-spacing: -0.035em;\n}\n.desk-output-actions {\n  flex-wrap: wrap;\n  justify-content: flex-end;\n}\n.desk-output-actions button {\n  font-size: 12px;\n  min-height: 32px;\n}\n.output-mode {\n  font: 650 11px/1 var(--desk-mono);\n  letter-spacing: 0.035em;\n  text-transform: uppercase;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 5px 7px;\n  color: var(--desk-unit);\n  border: 1px solid var(--desk-unit);\n  border-radius: 2px;\n}\n.output-mode::before {\n  content: '';\n  height: 5px;\n  width: 5px;\n  display: block;\n  background: currentColor;\n}\n.output-mode.audition,\n.desk-output-actions .live,\n.desk-output-actions .halt {\n  color: var(--desk-live, var(--warning));\n  border-color: currentColor;\n}\n.desk-composition {\n  display: grid;\n  grid-template-columns: minmax(0, 1.66fr) minmax(310px, 1fr);\n  column-gap: 24px;\n  align-items: start;\n}\n.bank-head {\n  justify-content: space-between;\n  gap: 10px;\n  padding: 13px 0 9px;\n  min-height: 39px;\n}\n.programmer-desk .bank-head h3 {\n  font-size: 16px;\n  line-height: 1.2;\n  letter-spacing: -0.018em;\n  font-weight: 650;\n  margin: 0;\n}\n.bank-head small,\n.bank-command small,\n.desk-note {\n  font-size: 12px;\n  line-height: 1.35;\n}\n.selection-keys,\n.selection-scope {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  flex-wrap: wrap;\n}\n.selection-keys {\n  padding: 0 0 8px;\n}\n.selection-keys button,\n.selection-scope button,\n.desk-command-line button {\n  min-height: 29px;\n  padding: 4px 8px;\n  font-size: 12px;\n}\n.selection-scope {\n  margin-top: 6px;\n  gap: 7px;\n}\n.selection-scope .field {\n  flex-direction: row;\n  align-items: center;\n}\n.selection-scope .field > span {\n  font-weight: 400;\n}\n.selection-scope select {\n  min-height: 29px;\n  max-width: 160px;\n  font-size: 12px;\n  padding-block: 3px;\n}\n.signal-scroll {\n  max-height: 300px;\n  overflow: auto;\n  scrollbar-color: var(--desk-line) var(--desk-bg);\n}\n.signal-row,\n.signal-columns {\n  width: 100%;\n  display: grid;\n  grid-template-columns: 32px 52px minmax(94px, 1.1fr) minmax(86px, 0.8fr) minmax(114px, 1fr);\n  align-items: center;\n  column-gap: 9px;\n  text-align: left;\n}\n.signal-columns {\n  position: sticky;\n  top: 0;\n  z-index: 1;\n  padding: 5px 8px;\n  border-block: 1px solid var(--desk-line);\n  font: 500 11px/1.2 var(--desk-mono);\n  color: var(--desk-muted);\n  background: var(--desk-surface, var(--surface));\n}\n.programmer-desk .signal-row {\n  min-height: 36px;\n  padding: 5px 8px;\n  border: 0;\n  border-radius: 0;\n  border-bottom: 1px solid var(--desk-hair);\n  background: transparent;\n  line-height: 1.2;\n}\n.programmer-desk .signal-row:hover {\n  background: var(--desk-key);\n}\n.programmer-desk .signal-row[aria-pressed='true'] {\n  background: var(--desk-tint);\n}\n.signal-row:focus-visible {\n  outline-offset: -2px !important;\n}\n.signal-order {\n  justify-self: start;\n  min-width: 22px;\n  text-align: center;\n  font: 500 11px/18px var(--desk-mono);\n  color: var(--desk-muted);\n}\n.signal-row[aria-pressed='true'] .signal-order {\n  background: var(--desk-select);\n  color: light-dark(#fff, #14242f);\n  font-weight: 700;\n  border-radius: 2px;\n}\n.signal-id {\n  font: 600 15px/1.25 var(--desk-mono);\n  letter-spacing: -0.04em;\n}\n.signal-name,\n.signal-ha,\n.signal-look {\n  min-width: 0;\n  overflow-wrap: anywhere;\n}\n.signal-name b {\n  font-size: 13px;\n  font-weight: 600;\n}\n.signal-ha,\n.signal-look {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 5px;\n  color: var(--desk-muted);\n  font-size: 12px;\n  font-weight: 400;\n}\n.signal-look.programmed {\n  font: 550 12px/1.2 var(--desk-mono);\n  color: var(--desk-ink);\n}\n.signal-ha small {\n  color: var(--desk-live);\n  font-size: 11px;\n}\n.desk-swatch {\n  flex: none;\n  display: inline-block;\n  width: 11px;\n  height: 11px;\n  border-radius: 2px;\n  background: var(--lamp);\n  outline: 1px solid light-dark(#0004, #fff4);\n  outline-offset: -1px;\n}\n.level-track {\n  flex: 0 1 30px;\n  width: 30px;\n  height: 3px;\n  background: var(--desk-line);\n}\n.level-track i {\n  height: 100%;\n  display: block;\n  background: var(--desk-muted);\n}\n.object-pools {\n  min-width: 0;\n  align-self: stretch;\n  border-left: 1px solid var(--desk-hair);\n  padding: 0 0 10px 20px;\n}\n.group-pool,\n.preset-keys {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(min(116px, 100%), 1fr));\n  gap: 5px;\n  align-items: start;\n}\n.group-pool {\n  max-height: 100px;\n  overflow: auto;\n}\n.preset-pool {\n  max-height: 205px;\n  overflow: auto;\n}\n.preset-pool h4 {\n  font-size: 12px;\n  font-weight: 500;\n  margin: 5px 0;\n}\n.programmer-desk .object-key {\n  display: grid;\n  grid-template-columns: auto 1fr;\n  align-content: center;\n  align-items: center;\n  position: relative;\n  min-height: 42px;\n  gap: 1px 7px;\n  padding: 5px 8px;\n  min-width: 0;\n  text-align: left;\n  overflow-wrap: anywhere;\n}\n.object-key strong {\n  font-weight: 600;\n  font-size: 12px;\n  line-height: 1.25;\n  grid-column: 2;\n}\n.object-key small {\n  grid-column: 2;\n  font-size: 11px;\n}\n.object-number {\n  grid-column: 1;\n  grid-row: 1 / span 2;\n  color: var(--desk-muted);\n  font: 500 11px/1 var(--desk-mono);\n}\n.object-key:has(.desk-swatch) {\n  grid-template-columns: auto auto 1fr;\n}\n.object-key .desk-swatch {\n  grid-column: 2;\n  grid-row: 1 / span 2;\n  width: 16px;\n  height: 16px;\n}\n.object-key:has(.desk-swatch) strong,\n.object-key:has(.desk-swatch) small {\n  grid-column: 3;\n}\n.programmer-desk .object-key[aria-pressed='true'] {\n  border-color: var(--desk-select);\n  background: var(--desk-tint);\n}\n.programmer-desk .object-key[aria-pressed='true'] .object-number {\n  color: var(--desk-select);\n  font-weight: 700;\n}\n.programmer-desk .desk-attributes,\n.programmer-desk .desk-motion,\n.programmer-desk .desk-record {\n  border-top: 1px solid var(--desk-line);\n  margin-top: 13px;\n}\n.desk-empty {\n  padding: 13px 0;\n  font-size: 13px;\n}\n.desk-encoders {\n  display: grid;\n  grid-template-columns: minmax(110px, 1.05fr) minmax(140px, 1.35fr) minmax(85px, 0.7fr);\n  gap: 12px;\n}\n.encoder {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  align-items: stretch;\n  justify-content: space-between;\n  gap: 6px;\n  padding-right: 12px;\n  border-right: 1px solid var(--desk-hair);\n}\n.encoder:last-child {\n  border: 0;\n  padding: 0;\n}\n.encoder-name {\n  color: var(--desk-muted);\n}\n.intensity-controls,\n.colour-entry,\n.colour-input,\n.num-unit {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  min-width: 0;\n}\n.intensity-controls {\n  flex-wrap: wrap;\n}\n.intensity-controls input[type='range'] {\n  min-width: 34px;\n  flex: 1;\n  width: 60px;\n  accent-color: var(--desk-select);\n  background: transparent;\n}\n.num-unit {\n  font: 13px/1 var(--desk-mono);\n  color: var(--desk-muted);\n}\n.num-unit input {\n  width: 54px;\n  font: 600 14px/1 var(--desk-mono);\n  text-align: right;\n}\n.encoder button {\n  align-self: start;\n  padding: 3px 8px;\n  min-height: 28px;\n  font-size: 12px;\n}\n.colour-encoder > .field,\n.power-encoder > .field {\n  flex-direction: row;\n  align-items: center;\n  flex-wrap: wrap;\n}\n.colour-encoder > .field select,\n.power-encoder > .field select {\n  width: auto;\n  flex: 1;\n  min-width: 58px;\n  font-size: 12px;\n}\n.colour-entry {\n  flex-wrap: wrap;\n}\n.colour-entry .field {\n  min-width: 62px;\n  max-width: 90px;\n  flex: 1;\n}\n.colour-input {\n  font: 12px/1 var(--desk-mono);\n  white-space: nowrap;\n}\n.colour-input input[type='color'] {\n  width: 44px;\n  height: 29px;\n  padding: 2px;\n  cursor: pointer;\n}\n.colour-entry .field > span {\n  font-size: 11px;\n}\n.desk-note {\n  display: block;\n  margin-top: 6px;\n}\n.motion-template {\n  display: grid;\n  grid-template-columns: minmax(115px, 1fr) minmax(70px, 0.7fr);\n  align-items: end;\n  gap: 10px;\n}\n.step-score {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n  display: flex;\n  gap: 2px;\n  padding-bottom: 3px;\n  min-width: 0;\n}\n.step-score li {\n  min-width: 0;\n  flex: 1;\n  padding-top: 5px;\n\n  font: 500 10px/1 var(--desk-mono);\n  color: var(--desk-muted);\n}\n.motion-settings {\n  display: grid;\n  grid-template-columns: minmax(48px, 0.7fr) minmax(48px, 0.7fr) minmax(93px, 1.2fr);\n  gap: 6px;\n  margin-top: 7px;\n}\n.programmer-desk select,\n.programmer-desk input:not([type='range']) {\n  font-size: 13px;\n}\n.motion-settings input {\n  font-family: var(--desk-mono);\n}\n.bank-command {\n  justify-content: space-between;\n  padding-top: 7px;\n}\n.bank-command button {\n  min-height: 29px;\n  padding: 4px 8px;\n  font-size: 12px;\n}\n.record-strips {\n  display: grid;\n  grid-template-columns: minmax(0, 1.66fr) minmax(0, 1fr);\n  gap: 24px;\n}\n.store-strip,\n.recall-strip {\n  display: flex;\n  align-items: end;\n  gap: 6px;\n  flex-wrap: wrap;\n}\n.store-strip .field,\n.recall-strip .field {\n  flex: 1 1 100px;\n}\n.store-strip .field:has([data-desk='recordName']) {\n  flex: 2 1 120px;\n}\n.programmer-desk .write-key {\n  background: var(--desk-select);\n  color: light-dark(#fff, #14242f);\n  border-color: var(--desk-select);\n}\n.desk-command-line {\n  flex-wrap: wrap;\n  margin-top: 14px;\n  border-block: 1px solid var(--desk-line);\n  padding: 7px 0;\n  font-size: 12px;\n  color: var(--desk-muted);\n}\n.desk-command-line > div {\n  display: flex;\n  gap: 5px;\n  align-items: center;\n}\n.desk-playback-line {\n  margin-left: auto;\n}\n.programmer-desk .layout-scroll {\n  max-height: 300px;\n}\n.programmer-desk .spatial-row {\n  display: flex;\n  align-items: start;\n  flex-wrap: wrap;\n  gap: 4px;\n}\n.spatial-row .signal-name,\n.spatial-row .signal-look,\n.spatial-row .signal-ha {\n  width: 100%;\n}\n.spatial-row .signal-name small {\n  display: block;\n  font-size: 10px;\n}\n@container grandha-desk (max-width: 1000px) {\n  .desk-composition {\n    grid-template-columns: minmax(0, 1.6fr) minmax(238px, 1fr);\n    column-gap: 14px;\n  }\n  .object-pools {\n    padding-left: 12px;\n  }\n  .signal-row,\n  .signal-columns {\n    grid-template-columns: 22px 36px minmax(55px, 1fr) minmax(50px, 0.8fr) minmax(80px, 1fr);\n    column-gap: 5px;\n  }\n  .desk-encoders {\n    gap: 6px;\n    grid-template-columns: minmax(90px, 1fr) minmax(110px, 1.15fr) minmax(65px, 0.7fr);\n  }\n  .encoder {\n    padding-right: 6px;\n  }\n}\n@container grandha-desk (max-width: 730px) {\n  .desk-composition {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .desk-title {\n    align-items: start;\n    flex-wrap: wrap;\n    gap: 8px;\n  }\n  .desk-title > div,\n  .desk-output-actions {\n    justify-content: start;\n  }\n  .object-pools {\n    border: 0;\n    border-top: 1px solid var(--desk-line);\n    padding: 0;\n    margin-top: 13px;\n    display: grid;\n    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.4fr);\n    column-gap: 12px;\n    align-items: start;\n  }\n  .object-pools .bank-head:nth-of-type(3) {\n    grid-column: 2;\n    grid-row: 1;\n  }\n  .object-pools .group-pool {\n    grid-column: 1;\n    grid-row: 2;\n    max-height: 160px;\n  }\n  .object-pools .preset-pool {\n    grid-column: 2;\n    grid-row: 2;\n    max-height: 160px;\n  }\n  .preset-pool h4:first-child {\n    margin-top: 0;\n  }\n  .group-pool,\n  .preset-keys {\n    grid-template-columns: repeat(auto-fill, minmax(min(88px, 100%), 1fr));\n  }\n  .desk-encoders {\n    grid-template-columns: minmax(90px, 1fr) minmax(110px, 1.2fr) minmax(70px, 0.8fr);\n  }\n  .desk-output-actions button,\n  .selection-keys button,\n  .selection-scope button,\n  .desk-command-line button,\n  .encoder button,\n  .bank-command button {\n    min-height: 34px;\n  }\n  .record-strips {\n    grid-template-columns: minmax(0, 1fr);\n    gap: 10px;\n  }\n  .desk-playback-line {\n    margin-left: 0;\n  }\n  .desk-command-line {\n    gap: 6px;\n  }\n  .signal-scroll {\n    max-height: 285px;\n  }\n  .level-track {\n    display: none;\n  }\n}\n@container grandha-desk (max-width: 430px) {\n  .signal-row,\n  .signal-columns {\n    grid-template-columns: 27px 29px minmax(53px, 1fr) minmax(42px, 0.68fr) minmax(73px, 1fr);\n    column-gap: 4px;\n  }\n  .programmer-desk .signal-row {\n    min-height: 42px;\n    padding: 4px;\n  }\n  .signal-columns {\n    padding: 5px 4px;\n    font-size: 10px;\n  }\n  .signal-name b,\n  .signal-look.programmed,\n  .signal-ha,\n  .signal-look {\n    font-size: 11px;\n  }\n  .signal-id {\n    font-size: 12px;\n  }\n  .signal-ha,\n  .signal-look {\n    gap: 3px;\n  }\n  .signal-ha .desk-swatch {\n    display: none;\n  }\n  .desk-swatch {\n    width: 8px;\n    height: 8px;\n  }\n  .selection-scope select {\n    max-width: 110px;\n  }\n  .motion-settings {\n    grid-template-columns: 1fr 1fr 1.25fr;\n  }\n}\n\n.step-score li::before {\n  content: '';\n  display: block;\n  height: 5px;\n  background: var(--step);\n  opacity: var(--step-opacity);\n  margin-bottom: 4px;\n}\n.desk-bank-links {\n  display: none;\n}\n.programmer-desk .desk-search {\n  min-height: 30px;\n  width: min(100%, 160px);\n  font-size: 12px;\n}\n.preset-pool .desk-search {\n  width: 100%;\n  margin-bottom: 6px;\n  position: sticky;\n  top: 0;\n  z-index: 1;\n}\n@container grandha-desk (max-width:730px) {\n  .desk-bank-links {\n    display: flex;\n    position: sticky;\n    top: 0;\n    z-index: 2;\n    gap: 0;\n    background: var(--desk-bg);\n    border-bottom: 1px solid var(--desk-line);\n  }\n  .desk-bank-links button {\n    flex: 1;\n    border: 0;\n    border-radius: 0;\n    background: transparent;\n    color: var(--desk-unit);\n    min-height: 34px;\n    padding: 4px;\n    font-size: 12px;\n  }\n  .desk-composition > *,\n  .programmer-desk .desk-record {\n    scroll-margin-block-start: 46px;\n  }\n}\n@media (pointer: coarse) {\n  .programmer-desk :is(button, select, input:not([type='color'])) {\n    min-height: 44px;\n  }\n  .programmer-desk .signal-row {\n    min-height: 44px;\n  }\n}\n\n.encoder-commit {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 4px;\n  flex-wrap: wrap;\n}\n.encoder-commit small {\n  font-size: 11px;\n}\n.programmer-desk .signal-row[aria-pressed='true'] {\n  box-shadow: none;\n}\n\n.group-pool .desk-search {\n  grid-column: 1 / -1;\n  width: 100%;\n  position: sticky;\n  top: 0;\n  z-index: 1;\n}\n.programmer-desk .desk-lease-note {\n  padding: 6px 0 2px;\n  color: var(--desk-live);\n  font-size: 12px;\n}\n\n.step-score li span {\n  display: block;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  margin-top: 3px;\n  font-size: 10px;\n}\n\n/* The desk opts into these tokens. Other workspaces retain the beta.2 layout. */\n.programmer-workspace {\n  container: grandha-desk / inline-size;\n  --desk-bg: light-dark(#f0f2f1, #191d1c);\n  --desk-surface: light-dark(#fcfdfc, #222624);\n  --desk-raised: light-dark(#e5e9e7, #2b302e);\n  --desk-line: light-dark(#b6c1bb, #444c48);\n  --desk-ink: light-dark(#18211c, #eef1ee);\n  --desk-muted: light-dark(#46534d, #b0bbb5);\n  --desk-select: light-dark(#22546b, #a8cbd6);\n  --desk-live: light-dark(#804400, #f2bd76);\n  --desk-danger: light-dark(#922c29, #ffaea6);\n  --canvas: var(--desk-bg);\n  --surface: var(--desk-surface);\n  --inset: var(--desk-raised);\n  --ink: var(--desk-ink);\n  --soft: var(--desk-muted);\n  --line: var(--desk-line);\n  --accent: var(--desk-select);\n  --accent-ink: var(--desk-bg);\n  --warning: var(--desk-live);\n  --danger: var(--desk-danger);\n  font-family:\n    system-ui,\n    -apple-system,\n    sans-serif;\n  font-variant-numeric: tabular-nums;\n  color: var(--ink);\n  background: var(--canvas);\n  accent-color: var(--desk-select);\n  caret-color: var(--desk-select);\n}\n.programmer-workspace ::selection {\n  color: var(--canvas);\n  background: var(--desk-select);\n}\n.programmer-workspace :focus-visible {\n  outline: 2px solid var(--desk-select);\n  outline-offset: 2px;\n}\n.programmer-workspace .mast {\n  z-index: 2;\n  min-height: 52px;\n  padding: 0 18px;\n  gap: 12px;\n  background: var(--desk-surface);\n  color: var(--ink);\n  border-color: var(--line);\n}\n.programmer-workspace .brand {\n  font-size: 19px;\n  letter-spacing: -0.035em;\n}\n.programmer-workspace .brand b {\n  background: var(--desk-select);\n}\n.programmer-workspace :is(.environment, .brand small, .health, .active) {\n  color: var(--soft);\n}\n.programmer-workspace .environment {\n  border: 0;\n  padding: 0;\n}\n.programmer-workspace .health i {\n  background: currentColor;\n}\n.programmer-workspace .health[data-connected='false'] {\n  color: var(--warning);\n}\n.programmer-workspace .mast-actions {\n  gap: 12px;\n}\n.programmer-workspace .stopall {\n  color: var(--danger);\n  border-color: var(--danger);\n  background: transparent;\n  white-space: nowrap;\n}\n.programmer-workspace nav {\n  display: flex;\n  align-self: stretch;\n  width: auto;\n  align-items: stretch;\n  overflow: visible;\n  border: 0;\n  padding: 0;\n  gap: 1px;\n  background: transparent;\n}\n.programmer-workspace nav button {\n  display: inline-flex;\n  align-items: center;\n  width: auto;\n  padding: 0 9px;\n  margin: 0;\n  border: 0;\n  border-radius: 0;\n  background: transparent;\n  color: var(--soft);\n  font-weight: 520;\n}\n.programmer-workspace nav button:hover {\n  background: var(--desk-raised);\n}\n.programmer-workspace nav button[aria-current] {\n  color: var(--ink);\n  box-shadow: inset 0 -2px var(--desk-select);\n  font-weight: 650;\n}\n.programmer-workspace :is(.nav-head, .mobile-menu, .mobile-home, footer) {\n  display: none;\n}\n.programmer-workspace :is(.mobile-menu, .ha-menu) {\n  border-color: var(--line);\n  color: var(--ink);\n}\n.programmer-workspace .page {\n  max-width: 1760px;\n  padding: 16px 20px 24px;\n}\n.programmer-workspace .banner-live {\n  position: sticky;\n  z-index: 1;\n  top: 0;\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px 12px;\n  background: var(--desk-surface);\n  color: var(--desk-live);\n  border-bottom: 2px solid var(--desk-live);\n}\n[data-preview-targets] {\n  overflow-wrap: anywhere;\n  margin-inline: 0.5em;\n}\n.programmer-workspace [data-preview-targets] {\n  flex: 1 1 12em;\n  max-height: 3.2em;\n  overflow: auto;\n  color: var(--ink);\n}\n.programmer-workspace .editor {\n  padding: 16px 20px 24px;\n}\n.programmer-workspace .editor h2 {\n  font-size: 21px;\n}\n.programmer-workspace .editor h3 {\n  font-size: 16px;\n}\n.programmer-workspace .editor section {\n  padding-top: 12px;\n  margin-top: 14px;\n}\n.programmer-workspace .editor .step-detail {\n  background: var(--desk-surface);\n  border-color: var(--line);\n}\n.programmer-workspace .editor .selected td:first-child {\n  box-shadow: inset 2px 0 var(--desk-select);\n}\n.programmer-workspace .editor .tile {\n  border-radius: 2px;\n  background: var(--desk-surface);\n}\n.programmer-workspace .editor :is(.tile-head, .sim-label, td, input[type='number']) {\n  font-variant-numeric: tabular-nums;\n}\n.programmer-workspace .editor-actions {\n  position: sticky;\n  bottom: 0;\n  padding: 8px 0;\n  background: var(--canvas);\n  border-top: 1px solid var(--line);\n}\n@container grandha-desk (max-width: 1180px) {\n  .programmer-workspace .mast {\n    gap: 8px;\n    padding-inline: 12px;\n  }\n  .programmer-workspace nav button {\n    padding-inline: 7px;\n  }\n  .programmer-workspace .mast-actions {\n    gap: 8px;\n  }\n}\n@container grandha-desk (max-width: 1050px) {\n  .programmer-workspace .mast {\n    flex-wrap: wrap;\n    padding-top: 5px;\n    gap: 0 10px;\n  }\n  .programmer-workspace nav {\n    order: 5;\n    width: 100%;\n    min-height: 36px;\n  }\n  .programmer-workspace nav button {\n    padding-inline: 10px;\n  }\n}\n@container grandha-desk (max-width: 700px) {\n  .programmer-workspace .mast {\n    padding: 5px 8px;\n    min-height: 50px;\n    gap: 3px 8px;\n  }\n  .programmer-workspace .mobile-menu {\n    display: inline-block;\n    min-height: 40px;\n    min-width: 40px;\n  }\n  .programmer-workspace .mast .ha-menu,\n  .programmer-workspace :is(.health, .environment) {\n    display: none;\n  }\n  .programmer-workspace .brand .demo-short {\n    display: block;\n  }\n  .programmer-workspace nav {\n    display: none;\n  }\n  .programmer-workspace nav.show {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));\n    position: static;\n    width: 100%;\n    border-top: 1px solid var(--line);\n    box-shadow: none;\n    max-height: 35dvh;\n    overflow: auto;\n  }\n  .programmer-workspace nav button,\n  .programmer-workspace nav .mobile-home {\n    display: inline-flex;\n    min-height: 40px;\n  }\n  .programmer-workspace .stopall {\n    min-height: 40px;\n  }\n  .programmer-workspace .page,\n  .programmer-workspace .editor {\n    padding: 12px 10px 20px;\n  }\n  .programmer-workspace .banner-live {\n    gap: 2px 6px;\n    padding: 5px 8px;\n  }\n  .programmer-workspace .workspace.with-inspector {\n    display: flex;\n    flex-direction: column;\n  }\n  .programmer-workspace .editor-actions {\n    position: static;\n  }\n}\n@media (pointer: coarse) {\n  .programmer-workspace .mast button {\n    min-height: 44px;\n  }\n}\n.programmer-workspace .edit-output-mode {\n  margin: -4px 0 14px;\n  color: var(--desk-select);\n  font-weight: 600;\n}\n.programmer-workspace .effect-identity {\n  display: grid;\n  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);\n  gap: 12px;\n}\n.programmer-workspace .effect-details {\n  margin: 8px 0;\n}\n.programmer-workspace .effect-details summary {\n  width: fit-content;\n  padding: 6px 0;\n  color: var(--desk-muted);\n  cursor: pointer;\n}\n.programmer-workspace .effect-details[open] {\n  padding-bottom: 8px;\n}\n.programmer-workspace .compiled-timing {\n  margin: 12px 0;\n}\n.compiled-timing figcaption {\n  display: flex;\n  justify-content: space-between;\n  margin-bottom: 5px;\n  color: var(--desk-muted);\n  font-size: 12px;\n}\n.compiled-timing ol {\n  position: relative;\n  display: flex;\n  list-style: none;\n  margin: 0;\n  padding: 0;\n  background: var(--desk-raised);\n  overflow: hidden;\n}\n.compiled-timing ol::after {\n  content: '';\n  position: absolute;\n  inset: 0 auto 0 clamp(0px, var(--position, 0%), calc(100% - 2px));\n  border-left: 2px solid var(--desk-select);\n}\n.compiled-timing li {\n  flex: 1 1 0;\n  min-width: 0;\n  overflow: hidden;\n  border-inline-end: 1px solid var(--desk-line);\n  line-height: 26px;\n  font-size: 12px;\n  white-space: nowrap;\n}\n.compiled-timing li span {\n  margin-inline: 6px;\n}\n\n/* One continuous working surface, with lighting colour reserved for programmed output. */\n.consolidated-desk {\n  --desk-key: var(--desk-raised);\n  --desk-tint: light-dark(#dee9ed, #2b393c);\n  --desk-hair: light-dark(#d2d9d5, #373e39);\n  --desk-unit: var(--desk-select);\n}\n.programmer-workspace .page:has(.consolidated-desk) {\n  padding: 12px clamp(8px, 1.3vw, 22px) 8px;\n}\n.consolidated-desk .desk-title {\n  padding: 2px 0 10px;\n}\n.consolidated-desk .desk-composition {\n  display: grid;\n  grid-template-columns: clamp(178px, 15%, 248px) minmax(0, 1fr) clamp(245px, 21%, 330px);\n  gap: 0;\n  align-items: stretch;\n  border-inline: 1px solid var(--desk-line);\n  background: var(--desk-surface);\n}\n.consolidated-desk .desk-composition > * {\n  min-width: 0;\n  max-height: clamp(357px, 48dvh, 600px);\n  overflow: auto;\n  border: 0;\n}\n.consolidated-desk .desk-composition > * + * {\n  border-left: 1px solid var(--desk-line);\n}\n.consolidated-desk .object-pools {\n  display: block;\n  padding: 9px 10px 7px;\n  margin: 0;\n}\n.consolidated-desk .pool-heading,\n.consolidated-desk .timeline-heading h3 {\n  margin: 0;\n  font-size: 15px;\n  letter-spacing: -0.02em;\n  font-weight: 650;\n}\n.consolidated-desk .object-pools .bank-head {\n  min-height: 0;\n  padding: 8px 0 4px;\n}\n.consolidated-desk .object-pools .bank-head h3 {\n  font-size: 12px;\n  letter-spacing: 0;\n}\n.consolidated-desk .object-pools .bank-head small,\n.consolidated-desk .preset-pool h4 {\n  font: 11px/1.4 var(--desk-mono);\n}\n.consolidated-desk .preset-pool h4 {\n  padding-top: 3px;\n  margin: 0 0 2px;\n}\n.consolidated-desk .group-pool,\n.consolidated-desk .preset-keys {\n  display: flex;\n  flex-direction: column;\n  align-items: stretch;\n  gap: 0;\n}\n.consolidated-desk .object-pools :is(.group-pool, .preset-pool) {\n  max-height: none;\n  overflow: visible;\n}\n.consolidated-desk .preset-pool:has([data-desk='presetFilter']),\n.consolidated-desk .group-pool:has([data-desk='groupFilter']) {\n  max-height: clamp(170px, 25dvh, 280px);\n  overflow: auto;\n}\n.consolidated-desk .object-key {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-height: 27px;\n  border: 0;\n  border-bottom: 1px solid var(--desk-hair);\n  border-radius: 0;\n  padding: 3px 4px;\n  background: transparent;\n  line-height: 1.2;\n}\n.consolidated-desk .object-key:hover {\n  background: var(--desk-raised);\n}\n.consolidated-desk .object-key[aria-pressed='true'] {\n  box-shadow: inset 2px 0 var(--desk-select);\n  background: var(--desk-tint);\n}\n.consolidated-desk .object-key strong {\n  flex: 1;\n  overflow-wrap: anywhere;\n  font-size: 12px;\n  font-weight: 550;\n}\n.consolidated-desk .object-key small {\n  font: 10px/1.2 var(--desk-mono);\n  white-space: nowrap;\n  flex-shrink: 0;\n  text-align: right;\n}\n.consolidated-desk .object-key .desk-swatch {\n  width: 10px;\n  height: 10px;\n  flex: 0 0 10px;\n  border-radius: 1px;\n}\n.consolidated-desk .desk-search {\n  width: 100%;\n}\n.consolidated-desk .effect-timeline,\n.consolidated-desk .desk-record {\n  border: 1px solid var(--desk-line);\n  background: var(--desk-surface);\n  margin-top: 0;\n}\n.consolidated-desk .timeline-heading,\n.consolidated-desk .desk-record > .bank-head {\n  display: flex;\n  align-items: baseline;\n  gap: 12px;\n  padding: 7px 10px;\n  min-height: 0;\n  border-bottom: 1px solid var(--desk-line);\n}\n.timeline-heading > span {\n  color: var(--desk-muted);\n  font: 11px/1.5 var(--desk-mono);\n}\n.timeline-heading [data-sim-state] {\n  margin-left: auto;\n  color: var(--desk-select);\n}\n.timeline-body {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) clamp(245px, 21%, 330px);\n}\n.timing-sheet {\n  padding: 5px 10px 7px;\n  max-height: 240px;\n  overflow: auto;\n  min-width: 0;\n  align-self: start;\n}\n.time-fixture,\n.time-ruler {\n  display: grid;\n  align-items: center;\n  grid-template-columns: clamp(116px, 17%, 200px) minmax(0, 1fr);\n  gap: 9px;\n}\n.time-fixture:has(.time-reading),\n.time-ruler:has(> span:last-child:not(:first-child)) {\n  grid-template-columns: clamp(116px, 17%, 200px) minmax(0, 1fr) 52px;\n}\n.time-ruler {\n  color: var(--desk-muted);\n  font: 10px/1.5 var(--desk-mono);\n  border-bottom: 1px solid var(--desk-hair);\n  padding: 4px 0;\n}\n.time-ruler div {\n  display: flex;\n  justify-content: space-between;\n}\n.time-fixture {\n  min-height: 24px;\n  border-bottom: 1px solid var(--desk-hair);\n}\n.time-name {\n  font-size: 12px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.time-name b {\n  font: 11px var(--desk-mono);\n  margin-right: 5px;\n  color: var(--desk-muted);\n}\n.time-rail {\n  position: relative;\n  height: 17px;\n  background: var(--desk-bg);\n  overflow: hidden;\n}\n.time-block {\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  border-left: 1px solid var(--desk-line);\n}\n.time-block i {\n  display: block;\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: var(--level);\n  min-height: 2px;\n  background: color-mix(in srgb, var(--lane-colour) 47%, var(--desk-bg));\n  border-top: 1px solid var(--lane-colour);\n  clip-path: polygon(0 100%, var(--fade) 0, 100% 0, 100% 100%);\n}\n.timing-sheet:has(.time-reading) .time-rail::after {\n  content: '';\n  position: absolute;\n  left: var(--playhead, 0%);\n  inset-block: 0;\n  border-left: 2px solid var(--desk-ink);\n}\n.time-reading {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  font: 11px var(--desk-mono);\n}\n.time-reading .tile-emitter {\n  display: inline-block;\n  width: 9px;\n  height: 9px;\n  border-radius: 0;\n}\n.timeline-empty,\n.timeline-warnings {\n  font-size: 12px;\n  color: var(--desk-muted);\n  margin: 12px 0;\n}\n.timeline-warnings {\n  padding: 0 12px 0 25px;\n  color: var(--desk-live);\n}\n.timing-controls {\n  display: grid;\n  align-content: start;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  border-left: 1px solid var(--desk-line);\n  padding: 7px 10px;\n  gap: 4px 8px;\n}\n.consolidated-desk .field {\n  margin: 0;\n  min-width: 0;\n}\n.consolidated-desk .field > span {\n  font-size: 11px;\n  font-weight: 500;\n}\n.consolidated-desk :is(input, select) {\n  min-width: 0;\n  max-width: 100%;\n  border-radius: 2px;\n}\n.consolidated-desk .timing-controls :is(input, select),\n.consolidated-desk .record-strips :is(input, select) {\n  width: 100%;\n  min-height: 27px;\n  padding: 3px 5px;\n  font-size: 12px;\n}\n.timing-actions,\n.simulation-transport {\n  display: flex;\n  gap: 4px;\n  align-items: end;\n  flex-wrap: wrap;\n}\n.timing-controls .timing-actions,\n.timing-controls .simulation-transport {\n  grid-column: 1/-1;\n}\n.consolidated-desk :is(.timing-actions, .simulation-transport, .record-strips) button {\n  font-size: 12px;\n  min-height: 28px;\n  padding: 4px 7px;\n  white-space: nowrap;\n}\n.consolidated-desk .desk-record {\n  position: sticky;\n  bottom: 0;\n  z-index: 2;\n  border-top: 0;\n  box-shadow: 0 -1px var(--desk-line);\n}\n.consolidated-desk .desk-record > .bank-head {\n  justify-content: start;\n}\n.consolidated-desk .desk-record > .bank-head h3 {\n  font-size: 14px;\n}\n.consolidated-desk .record-strips {\n  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);\n  gap: 16px;\n  padding: 6px 10px;\n}\n.consolidated-desk .recall-strip {\n  border-left: 1px solid var(--desk-line);\n  padding-left: 12px;\n}\n.consolidated-desk .desk-command-line {\n  margin: 0;\n  border-top: 0;\n  padding: 3px 4px;\n}\n.consolidated-desk .desk-command-line button {\n  min-height: 25px;\n}\n@container grandha-desk (min-width:731px) and (max-width:1050px) {\n  .consolidated-desk .desk-composition {\n    grid-template-columns: 150px minmax(0, 1fr) 224px;\n  }\n  .consolidated-desk .object-pools {\n    padding-inline: 7px;\n  }\n}\n@container grandha-desk (max-width:730px) {\n  .consolidated-desk .desk-composition {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .consolidated-desk .desk-composition > * {\n    max-height: none;\n    overflow: visible;\n  }\n  .consolidated-desk .desk-composition > * + * {\n    border-left: 0;\n  }\n  .consolidated-desk .desk-register {\n    order: -1;\n  }\n  .consolidated-desk .object-pools {\n    border-block: 1px solid var(--desk-line);\n  }\n  .consolidated-desk .object-pools :is(.group-pool, .preset-keys) {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));\n  }\n  .timeline-body,\n  .consolidated-desk .record-strips {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .timing-controls {\n    border-left: 0;\n    border-top: 1px solid var(--desk-line);\n  }\n  .consolidated-desk .recall-strip {\n    padding: 6px 0 0;\n    border-left: 0;\n    border-top: 1px solid var(--desk-line);\n  }\n  .consolidated-desk .desk-record {\n    position: static;\n  }\n  .consolidated-desk .record-strips {\n    gap: 8px;\n  }\n  .consolidated-desk .timeline-heading {\n    flex-wrap: wrap;\n    gap: 3px 8px;\n  }\n  .time-fixture,\n  .time-ruler,\n  .time-fixture:has(.time-reading),\n  .time-ruler:has(> span:last-child:not(:first-child)) {\n    grid-template-columns: 98px minmax(0, 1fr);\n    gap: 4px;\n  }\n  .time-ruler:has(> span:last-child:not(:first-child)),\n  .time-fixture:has(.time-reading) {\n    grid-template-columns: 98px minmax(0, 1fr) 37px;\n  }\n  .time-name {\n    font-size: 11px;\n  }\n}\n@media (pointer: coarse) {\n  .consolidated-desk .object-key,\n  .consolidated-desk\n    :is(.timing-actions, .simulation-transport, .record-strips, .desk-command-line)\n    button {\n    min-height: 40px;\n  }\n}\n\n.consolidated-desk .timeline-warnings {\n  margin: 0;\n  padding: 4px 10px;\n  border-top: 1px solid var(--desk-hair);\n  font-size: 11px;\n}\n.timeline-warnings summary {\n  cursor: pointer;\n  width: fit-content;\n}\n.timeline-warnings ul {\n  margin: 5px 0;\n  padding-left: 18px;\n}\n\n/* Keep recording in normal flow while shorter laptop work areas scroll independently. */\n@container grandha-desk (min-width:731px) {\n  .programmer-workspace main:has(.consolidated-desk) {\n    display: flex;\n    flex-direction: column;\n  }\n  .programmer-workspace .page:has(.consolidated-desk) {\n    display: flex;\n    flex: 1 1 auto;\n    min-height: 0;\n    width: 100%;\n    margin-block: 0;\n  }\n  .consolidated-desk {\n    display: flex;\n    flex-direction: column;\n    width: 100%;\n    min-height: 0;\n  }\n  .consolidated-desk > :not(.desk-work-area) {\n    flex-shrink: 0;\n  }\n  .consolidated-desk .desk-work-area {\n    min-height: 110px;\n    overflow: auto;\n    overscroll-behavior: contain;\n  }\n  .consolidated-desk .desk-record {\n    position: relative;\n  }\n}\n.time-block small {\n  position: absolute;\n  inset: 1px auto auto 4px;\n  padding: 0 3px;\n  color: var(--desk-ink);\n  background: var(--desk-bg);\n  font: 10px/1.35 var(--desk-mono);\n  white-space: nowrap;\n}\n@container grandha-desk (max-width:730px) {\n  .time-block small {\n    display: none;\n  }\n}\n\n/* A single fixture register with local presentation modes. */\n.programmer-workspace .fw-workspace {\n  min-width: 0;\n  min-height: 0;\n  container: fixture-workspace / inline-size;\n  --fw-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  --fw-picked: color-mix(in srgb, var(--desk-select) 17%, var(--desk-surface));\n  --fw-rule: color-mix(in srgb, var(--desk-line) 72%, var(--desk-surface));\n  color: var(--desk-ink);\n  background: var(--desk-surface);\n}\n.fw-workspace *,\n.fw-workspace *::before,\n.fw-workspace *::after {\n  box-sizing: border-box;\n}\n.fw-workspace :is(h3, p) {\n  margin: 0;\n}\n.fw-heading,\n.fw-plot-controls,\n.fw-plot-footer,\n.fw-selection > div,\n.fw-area label {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n}\n.fw-heading {\n  min-height: 48px;\n  padding: 8px 12px;\n  gap: 6px 12px;\n  justify-content: space-between;\n  border-bottom: 1px solid var(--fw-rule);\n}\n.fw-heading h3 {\n  font-size: 17px;\n  font-weight: 650;\n  line-height: 1.15;\n  letter-spacing: -0.025em;\n}\n.fw-workspace .fw-key {\n  font-size: 12px;\n  font-weight: 550;\n  line-height: 1.2;\n  padding: 4px 8px;\n  min-height: 29px;\n  white-space: normal;\n  background: transparent;\n  border: 1px solid transparent;\n  color: var(--desk-muted);\n  border-radius: 2px;\n}\n.fw-workspace .fw-key:hover:enabled {\n  color: var(--desk-ink);\n  background: var(--desk-raised);\n}\n.fw-switch {\n  display: flex;\n  align-items: stretch;\n  flex-wrap: wrap;\n}\n.fw-switch .fw-key {\n  border-radius: 0;\n  border-bottom: 2px solid transparent;\n}\n.fw-switch .fw-key[aria-pressed='true'] {\n  border-bottom-color: var(--desk-select);\n  background: var(--fw-picked);\n  color: var(--desk-ink);\n}\n.fw-workspace :is(input, select) {\n  background: var(--desk-bg);\n  color: var(--desk-ink);\n  min-height: 30px;\n  border: 1px solid var(--desk-line);\n  border-radius: 2px;\n  font: inherit;\n  padding: 3px 6px;\n  min-width: 0;\n}\n.fw-workspace select {\n  max-width: 100%;\n}\n.fw-workspace .desk-empty {\n  padding: 10px 12px;\n  color: var(--desk-muted);\n  font-size: 13px;\n}\n.fw-workspace .desk-empty button {\n  margin-left: 4px;\n}\n.fw-workspace :is(.fw-sheet-scroll, .fw-plot-scroll, .fw-unplaced > div) {\n  scrollbar-width: thin;\n  scrollbar-color: var(--desk-line) transparent;\n}\n.fw-views,\n.fw-views > * {\n  min-width: 0;\n}\n.fw-mode-split {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n}\n.fw-mode-split .fw-plot {\n  border-top: 1px solid var(--desk-line);\n}\n.fw-sheet {\n  --fw-columns: 31px minmax(70px, 1fr) minmax(86px, 0.86fr) minmax(88px, 0.97fr) minmax(40px, 0.37fr);\n}\n.fw-sheet.fw-with-sim {\n  --fw-columns: 31px minmax(70px, 1fr) minmax(86px, 0.86fr) minmax(88px, 0.97fr) minmax(40px, 0.37fr)\n    minmax(42px, 0.4fr);\n}\n.fw-search {\n  display: block;\n  padding: 4px 10px;\n}\n.fw-search input {\n  width: 100%;\n  font-size: 12px;\n}\n.fw-sheet-scroll {\n  max-height: clamp(238px, 40dvh, 470px);\n  overflow: auto;\n}\n.fw-row,\n.fw-column-head {\n  display: grid;\n  grid-template-columns: var(--fw-columns);\n  gap: 7px;\n  align-items: center;\n  width: 100%;\n  text-align: left;\n}\n.fw-column-head {\n  position: sticky;\n  top: 0;\n  z-index: 1;\n  background: var(--desk-raised);\n  color: var(--desk-muted);\n  padding: 7px 9px;\n  font-size: 11px;\n  line-height: 1.15;\n  font-weight: 600;\n  border-bottom: 1px solid var(--desk-line);\n}\n.fw-workspace .fw-row {\n  min-height: 43px;\n  padding: 5px 9px;\n  border: 0;\n  border-bottom: 1px solid var(--fw-rule);\n  border-radius: 0;\n  background: var(--desk-surface);\n  color: var(--desk-ink);\n  font-size: 13px;\n  font-weight: 400;\n  line-height: 1.22;\n  cursor: pointer;\n}\n.fw-workspace .fw-row[aria-pressed='true'] {\n  background: var(--fw-picked);\n  box-shadow: inset 2px 0 var(--desk-select);\n}\n.fw-workspace .fw-row:hover {\n  background: color-mix(in srgb, var(--desk-select) 10%, var(--desk-surface));\n}\n.fw-workspace :is(.fw-node, .fw-row):focus-visible {\n  outline-offset: -3px;\n}\n.fw-ordinal,\n.fw-number,\n.fw-reading,\n.fw-sim-readout,\n.fw-no-sim {\n  font-family: var(--fw-mono);\n  font-variant-numeric: tabular-nums;\n}\n.fw-ordinal,\n.fw-number,\n.fw-no-sim {\n  font-size: 11px;\n  color: var(--desk-muted);\n}\n.fw-row[aria-pressed='true'] .fw-ordinal {\n  font-weight: 700;\n  color: var(--desk-select);\n}\n.fw-identity {\n  display: flex;\n  align-items: baseline;\n  flex-wrap: wrap;\n  gap: 2px 7px;\n  min-width: 0;\n}\n.fw-identity strong {\n  font-weight: 610;\n  overflow-wrap: anywhere;\n}\n.fw-reading {\n  min-width: 0;\n  font-size: 11.5px;\n}\n.fw-reading > span {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 2px 4px;\n  overflow-wrap: anywhere;\n}\n.fw-reading small {\n  display: block;\n  font: inherit;\n  font-size: 10.5px;\n  overflow-wrap: anywhere;\n}\n.fw-reading b {\n  font-weight: 650;\n}\n.fw-reading.fw-reported,\n.fw-reading small {\n  color: var(--desk-muted);\n}\n.fw-swatch,\n.fw-sim-readout > i {\n  width: 9px;\n  height: 9px;\n  flex: none;\n  background: var(--sample, var(--desk-raised));\n  border: 1px solid color-mix(in srgb, var(--desk-ink) 22%, transparent);\n}\n.fw-meter {\n  display: block;\n  height: 8px;\n  border: 1px solid var(--desk-line);\n  position: relative;\n  background: var(--desk-bg);\n}\n.fw-meter i {\n  display: block;\n  width: var(--level);\n  height: 100%;\n  background: var(--sample);\n}\n.fw-meter::after {\n  content: '';\n  position: absolute;\n  inset: 0;\n  background: repeating-linear-gradient(\n    to right,\n    transparent 0 calc(10% - 1px),\n    var(--desk-surface) calc(10% - 1px) 10%\n  );\n}\n.fw-sim-readout {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-size: 11px;\n}\n.fw-selection {\n  padding: 5px 8px 6px;\n  border-top: 1px solid var(--desk-line);\n}\n.fw-selection > div {\n  gap: 1px 2px;\n}\n.fw-selection .fw-area {\n  gap: 4px;\n  padding-top: 4px;\n}\n.fw-area label,\n.fw-plot-controls label {\n  gap: 5px;\n  color: var(--desk-muted);\n  font-size: 11px;\n}\n.fw-workspace .fw-area select,\n.fw-workspace .fw-plot-controls select {\n  font-size: 12px;\n}\n.fw-plot-controls,\n.fw-plot-footer {\n  gap: 4px 8px;\n  padding: 5px 9px;\n  justify-content: space-between;\n}\n.fw-plot-controls label {\n  display: flex;\n  align-items: center;\n  min-width: 0;\n}\n.fw-plot-controls select {\n  max-width: 190px;\n}\n.fw-plot-scroll {\n  overflow: auto;\n  max-height: clamp(236px, 39dvh, 445px);\n  background: var(--desk-bg);\n}\n.fw-plot .fw-plot-grid {\n  display: grid;\n  grid-template-columns: 22px repeat(var(--cols), minmax(99px, 1fr));\n  grid-template-rows: 20px repeat(var(--rows), minmax(103px, auto));\n  gap: 0;\n  padding: 0 4px 4px 0;\n  min-width: calc(26px + var(--cols) * 99px);\n}\n.fw-axis {\n  align-content: center;\n  text-align: center;\n  font: 10px var(--fw-mono);\n  color: var(--desk-muted);\n}\n.fw-workspace .fw-node {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 2px;\n  min-width: 0;\n  padding: 8px 5px 6px;\n  border: 0;\n  border-top: 1px solid var(--fw-rule);\n  border-left: 1px solid var(--fw-rule);\n  border-radius: 0;\n  background: transparent;\n  color: var(--desk-ink);\n  font-size: 12px;\n  line-height: 1.2;\n  overflow-wrap: anywhere;\n}\n.fw-workspace .fw-node:hover,\n.fw-workspace .fw-node[aria-pressed='true'] {\n  background: color-mix(in srgb, var(--desk-select) 6%, var(--desk-bg));\n}\n.fw-symbol {\n  display: grid;\n  place-items: center;\n  width: 49px;\n  height: 49px;\n  position: relative;\n  isolation: isolate;\n  border: 1px solid var(--desk-line);\n  border-radius: 50%;\n  background: var(--desk-surface);\n  margin-bottom: 4px;\n}\n.fw-symbol i {\n  position: absolute;\n  inset: 2px;\n  border-radius: 50%;\n  background: var(--sample);\n  opacity: var(--level, 1);\n  z-index: -1;\n}\n.fw-symbol b {\n  display: grid;\n  place-items: center;\n  width: 24px;\n  height: 24px;\n  border-radius: 50%;\n  background: var(--desk-surface);\n  font: 650 12px var(--fw-mono);\n  color: var(--desk-ink);\n}\n.fw-symbol em {\n  white-space: nowrap;\n  min-width: 2.2ch;\n  position: absolute;\n  top: -4px;\n  left: calc(100% - 2px);\n  background: var(--desk-select);\n  color: var(--desk-bg);\n  font: 650 10px var(--fw-mono);\n  padding: 2px 3px;\n  border-radius: 1px;\n}\n.fw-node[aria-pressed='true'] .fw-symbol {\n  outline: 1px solid var(--desk-select);\n  outline-offset: 2px;\n}\n.fw-node strong {\n  font-size: 12px;\n  font-weight: 600;\n}\n.fw-node small {\n  color: var(--desk-muted);\n  font: 10.5px var(--fw-mono);\n}\n.fw-unplaced {\n  padding: 0 6px;\n}\n.fw-unplaced > div {\n  max-height: 104px;\n  overflow: auto;\n  display: flex;\n  flex-wrap: wrap;\n  gap: 3px;\n}\n.fw-unplaced [aria-pressed='true'] {\n  border-color: var(--desk-select);\n  color: var(--desk-ink);\n  background: var(--fw-picked);\n}\n.fw-plot-footer {\n  border-top: 1px solid var(--fw-rule);\n}\n@container fixture-workspace (min-width:700px) {\n  .fw-mode-split {\n    grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);\n  }\n  .fw-mode-split .fw-plot {\n    border-top: 0;\n    border-left: 1px solid var(--desk-line);\n  }\n  .fw-mode-split .fw-meter,\n  .fw-mode-split .fw-meter-label {\n    display: none;\n  }\n  .fw-mode-split .fw-sheet {\n    --fw-columns: 21px minmax(55px, 1fr) minmax(75px, 0.9fr) minmax(80px, 1fr);\n  }\n  .fw-mode-split .fw-with-sim {\n    --fw-columns: 21px minmax(55px, 1fr) minmax(65px, 0.9fr) minmax(72px, 1fr) 44px;\n  }\n}\n@container fixture-workspace (max-width:505px) {\n  .fw-heading {\n    padding: 6px 8px;\n  }\n  .fw-mode-split .fw-sheet-scroll {\n    max-height: 232px;\n  }\n  .fw-sheet {\n    --fw-columns: 20px minmax(44px, 0.94fr) minmax(60px, 0.86fr) minmax(65px, 1fr);\n  }\n  .fw-sheet.fw-with-sim {\n    --fw-columns: 18px minmax(40px, 0.94fr) minmax(55px, 0.86fr) minmax(57px, 1fr) 34px;\n  }\n  .fw-row,\n  .fw-column-head {\n    gap: 4px;\n  }\n  .fw-workspace .fw-row,\n  .fw-column-head {\n    padding-left: 6px;\n    padding-right: 6px;\n  }\n  .fw-identity {\n    display: grid;\n    gap: 1px;\n  }\n  .fw-identity strong {\n    font-size: 12px;\n  }\n  .fw-meter,\n  .fw-meter-label {\n    display: none;\n  }\n  .fw-reading,\n  .fw-sim-readout {\n    font-size: 10.5px;\n  }\n  .fw-plot-controls {\n    align-items: flex-start;\n  }\n  .fw-plot .fw-plot-grid {\n    grid-template-columns: 18px repeat(var(--cols), minmax(79px, 1fr));\n    min-width: calc(22px + var(--cols) * 79px);\n  }\n}\n@media (pointer: coarse) {\n  .fw-workspace .fw-key,\n  .fw-workspace select {\n    min-height: 40px;\n  }\n  .fw-workspace .fw-row {\n    min-height: 44px;\n  }\n}\n\n/* One contextual inspector for Worksheet, Layout and Split. The gradients encode RGB values. */\n.programmer-desk .att-inspector {\n  container: attributes / inline-size;\n  margin: 0;\n  min-width: 0;\n  color: var(--desk-ink);\n}\n.att-inspector .bank-head {\n  padding: 8px 10px;\n}\n.att-inspector .desk-empty {\n  margin: 0;\n  padding: 12px;\n  color: var(--desk-muted);\n}\n.att-body {\n  display: grid;\n  min-width: 0;\n  font-size: 12px;\n}\n.att-body > div {\n  padding: 8px 10px;\n  border-top: 1px solid var(--desk-line);\n}\n.att-body input,\n.att-body select,\n.att-body button {\n  min-width: 0;\n  max-width: 100%;\n  border-radius: 2px;\n}\n.att-body :is(input[type='number'], input[type='text'], select) {\n  height: 26px;\n  min-height: 26px;\n  padding: 2px 5px;\n  border: 1px solid var(--desk-line);\n  background: var(--desk-bg);\n  color: var(--desk-ink);\n  font: 500 12px/1.25 var(--desk-mono, monospace);\n}\n.att-body select {\n  width: auto;\n  font-family: inherit;\n}\n.att-body input[type='number'] {\n  appearance: textfield;\n}\n.att-body input[type='number']::-webkit-inner-spin-button {\n  appearance: none;\n}\n.att-body input::placeholder {\n  color: var(--desk-muted);\n  opacity: 1;\n}\n.att-body small,\n.att-note {\n  color: var(--desk-muted);\n  font-size: 11px;\n}\n.att-body .att-note {\n  margin: 6px 0;\n}\n.att-model,\n.att-scalar,\n.att-power > label,\n.att-kelvin,\n.att-hex,\n.att-hex > label,\n.att-commit,\n.att-number,\n.att-white {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  min-width: 0;\n}\n.att-body .att-commit {\n  flex-wrap: wrap;\n  gap: 4px;\n  line-height: 1.25;\n}\n.att-commit button,\n.att-fader-row button {\n  min-height: 26px;\n  padding: 3px 8px;\n  font-size: 11px;\n  font-weight: 600;\n}\n.att-commit small {\n  font-size: 10px;\n  line-height: 1.25;\n  text-align: right;\n  margin-left: auto;\n}\n.att-fader-row input[type='range'] {\n  display: block;\n  appearance: auto;\n  width: 100%;\n  height: 18px;\n  min-height: 18px;\n  margin: 0;\n  padding: 0;\n  accent-color: var(--desk-select);\n  background: transparent;\n  border: 0;\n  cursor: ew-resize;\n}\n.att-scalar > small {\n  font-size: 10px;\n  margin-right: auto;\n}\n.att-fader-row {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 6px;\n  margin-top: 3px;\n}\n.att-number input[type='number'] {\n  width: 46px;\n  text-align: right;\n}\n.att-colour {\n  display: grid;\n  align-content: start;\n  gap: 4px;\n}\n.att-model {\n  font-weight: 550;\n}\n.att-model select {\n  max-width: 68%;\n}\n.att-picker {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) 18px;\n  gap: 6px;\n}\n.att-plane {\n  position: relative;\n  isolation: isolate;\n  height: clamp(60px, 26cqw, 100px);\n  min-width: 0;\n  touch-action: none;\n  cursor: crosshair;\n  overflow: hidden;\n  border: 1px solid var(--desk-line);\n  background:\n    linear-gradient(0deg, #000, transparent), linear-gradient(90deg, #fff, hsl(var(--h) 100% 50%));\n}\n.att-plane i {\n  position: absolute;\n  left: clamp(6px, var(--s), calc(100% - 6px));\n  top: clamp(6px, var(--v), calc(100% - 6px));\n  width: 11px;\n  height: 11px;\n  transform: translate(-50%, -50%);\n  border: 2px solid #fff;\n  outline: 1px solid #101216;\n  border-radius: 50%;\n  pointer-events: none;\n}\n.att-spectrum {\n  display: block;\n  position: relative;\n  border: 1px solid var(--desk-line);\n  background: linear-gradient(0deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);\n}\n.att-spectrum input[type='range'] {\n  position: absolute;\n  inset: 0;\n  appearance: none;\n  height: 100%;\n  width: 100%;\n  min-height: 0;\n  margin: 0;\n  padding: 0;\n  writing-mode: vertical-lr;\n  direction: rtl;\n  background: transparent;\n  border: 0;\n  cursor: ns-resize;\n}\n.att-spectrum input::-webkit-slider-thumb {\n  appearance: none;\n  width: 18px;\n  height: 5px;\n  background: #fff;\n  border: 1px solid #16191b;\n  border-radius: 0;\n}\n.att-spectrum input::-moz-range-thumb {\n  width: 18px;\n  height: 4px;\n  background: white;\n  border: 1px solid #16191b;\n  border-radius: 0;\n}\n.att-trio {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 5px;\n}\n.att-field {\n  display: flex;\n  align-items: center;\n  gap: 3px;\n  min-width: 0;\n}\n.att-field > span {\n  flex: none;\n  color: var(--desk-muted);\n  font: 10px var(--desk-mono, monospace);\n  white-space: nowrap;\n}\n.att-field input[type='number'] {\n  flex: 1;\n  width: 0;\n  min-width: 0;\n  padding-inline: 2px;\n  text-align: center;\n}\n.att-hex > label {\n  flex: 1;\n  justify-content: start;\n  color: var(--desk-muted);\n}\n.att-hex input[type='text'] {\n  flex: 1;\n  min-width: 42px;\n  width: 100%;\n  text-transform: uppercase;\n}\n.att-hex input[type='color'] {\n  width: 38px;\n  height: 26px;\n  min-height: 26px;\n  padding: 2px;\n  border: 1px solid var(--desk-line);\n  background: var(--desk-bg);\n  cursor: pointer;\n}\n.att-white .att-field {\n  flex: 1;\n}\n.att-white .att-field span {\n  font: inherit;\n}\n.att-white input[type='number'] {\n  max-width: 50px;\n}\n.att-white small {\n  font-size: 10px;\n}\n.att-kelvin {\n  flex-wrap: wrap;\n}\n.att-kelvin input[type='number'] {\n  flex: 1;\n  min-width: 60px;\n}\n.att-kelvin small {\n  font-family: var(--desk-mono, monospace);\n  font-size: 10px;\n}\n.att-power {\n  display: grid;\n  grid-template-columns: minmax(70px, 1fr) auto;\n  align-items: center;\n  gap: 7px;\n}\n.att-power > label {\n  justify-content: start;\n}\n.att-power .att-commit {\n  justify-content: end;\n}\n.att-power .att-commit small {\n  margin-left: 0;\n}\n\n.att-power select {\n  max-width: 90px;\n  width: min(60%, 90px);\n}\n.att-body :is(input, select, button):focus-visible {\n  outline: 2px solid var(--desk-select);\n  outline-offset: 1px;\n}\n@container attributes (min-width:500px) {\n  .att-body {\n    grid-template-columns: minmax(120px, 1fr) minmax(185px, 1.5fr) minmax(100px, 0.85fr);\n    align-items: start;\n  }\n  .att-body > div + div {\n    border-left: 1px solid var(--desk-line);\n  }\n  .att-body:not(:has(.att-colour)) {\n    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));\n  }\n}\n@media (pointer: coarse) {\n  .att-body :is(input[type='number'], input[type='text'], input[type='color'], select, button) {\n    min-height: 36px;\n  }\n  .att-spectrum {\n    min-width: 25px;\n  }\n  .att-picker {\n    grid-template-columns: minmax(0, 1fr) 25px;\n  }\n}\n.att-body .att-value-tip {\n  font-size: 10px;\n  line-height: 1.3;\n  color: var(--desk-muted);\n}\n";
const panelVersion = '0.1.1-beta.1';
const views = [
  'Overview',
  'Patch',
  'Programmer',
  'Layouts',
  'Sequences',
  'Playbacks',
  'Library',
  'Settings',
];
const types = {
  static: 'Static look',
  colour_chase: 'Colour chase',
  intensity_chase: 'Intensity chase',
  pulse: 'Intensity pulse',
  sequence: 'Cue sequence',
};
const colours = {
  unchanged: 'Unchanged',
  rgb_color: 'RGB',
  rgbw_color: 'RGBW',
  rgbww_color: 'RGBWW',
  color_temp_kelvin: 'Colour temperature',
};
const channels = { rgb_color: 3, rgbw_color: 4, rgbww_color: 5 };
const rgb = (r, g, b) => ({ rgb_color: [r, g, b] });
const brightness = (brightness_pct) => ({ brightness_pct });
const templates = {
  'Christmas chase': {
    type: 'colour_chase',
    steps: [rgb(255, 0, 0), rgb(0, 255, 0)].map((s) => ({ ...s, brightness_pct: 60 })),
  },
  'Christmas multicolour': {
    type: 'colour_chase',
    steps: [rgb(255, 0, 0), rgb(0, 255, 0), rgb(0, 0, 255), rgb(255, 160, 0), rgb(255, 255, 255)],
  },
  Rainbow: {
    type: 'colour_chase',
    steps: [
      rgb(255, 0, 0),
      rgb(255, 120, 0),
      rgb(255, 230, 0),
      rgb(0, 210, 80),
      rgb(0, 100, 255),
      rgb(170, 0, 255),
    ],
  },
  'Gentle rainbow': {
    type: 'colour_chase',
    steps: [rgb(255, 50, 80), rgb(244, 198, 50), rgb(52, 193, 160), rgb(91, 94, 223)],
    fade: 8,
    hold: 2,
  },
  'Warm glow': {
    type: 'colour_chase',
    steps: [rgb(255, 151, 50), rgb(255, 198, 117)],
    fade: 8,
    hold: 6,
    distribution: 'sync',
  },
  Breathing: {
    type: 'pulse',
    steps: [brightness(25), brightness(65)],
    fade: 4,
    hold: 1,
    distribution: 'sync',
  },
  'Doorbell notification': {
    type: 'intensity_chase',
    steps: [brightness(65), brightness(30)],
    repeat: 2,
    fade: 1,
    hold: 1,
    stop: 'restore',
    distribution: 'sync',
  },
  'Bedtime fade': {
    type: 'sequence',
    steps: [
      { name: 'Settle', brightness_pct: 40, fade: 5, hold: 10 },
      { name: 'Dim', brightness_pct: 10, fade: 20, hold: 5 },
      { name: 'Blackout', power: 'off', fade: 5, hold: 1 },
    ],
    repeat: 1,
    distribution: 'sync',
  },
  'Static ambient': {
    type: 'static',
    steps: [{ color_temp_kelvin: 2700, brightness_pct: 35 }],
    distribution: 'sync',
    fade: 2,
  },
};
function draftEffect(template = 'Christmas chase') {
  return {
    name: template,
    description: '',
    fixture_ids: [],
    mode: 'fade',
    fade: 2,
    hold: 3,
    stagger: 0,
    distribution: 'repeat',
    direction: 'forward',
    reverse_order: false,
    repeat: null,
    max_duration: null,
    stop: 'hold',
    power: 'on',
    compatibility: 'strict',
    step_fallback: false,
    unavailable: 'skip',
    ...structuredClone(templates[template]),
  };
}
function fixtureCaps(f) {
  const modes = f.supported_color_modes || [];
  return [
    [f.supports_brightness, 'DIM', 'Intensity'],
    [f.supports_color, 'RGB', 'RGB colour'],
    [modes.includes('rgbw'), 'RGBW', 'RGB plus white'],
    [modes.includes('rgbww'), 'RGBWW', 'RGB plus cold and warm white'],
    [f.supports_color_temp, 'CCT', 'Colour temperature'],
    [f.effect_list?.length, 'FX', 'Native effects'],
    [f.supports_transition, 'FADE', 'Native transitions'],
  ]
    .filter((c) => c[0])
    .map((c) => c.slice(1));
}
function targetRows(effect, data) {
  const ids = effect.group_id
    ? data.groups.find((g) => g.id === effect.group_id)?.fixture_ids || []
    : effect.fixture_ids || [];
  return ids.map((id) => data.fixtures.find((f) => f.id === id)).filter(Boolean);
}
function shiftItem(items, index, delta) {
  const dest = index + delta;
  if (index >= 0 && dest >= 0 && index < items.length && dest < items.length)
    items.splice(dest, 0, ...items.splice(index, 1));
}
function byte(n) {
  return Math.max(0, Math.min(255, Math.round(Number(n) || 0)));
}
function hexTriplet(channels) {
  return '#' + channels.map((c) => byte(c).toString(16).padStart(2, '0')).join('');
}
function displayHex(values) {
  const color = values?.rgb_color || values?.rgbw_color || values?.rgbww_color;
  if (color) {
    const [r, g, b, white = 0, warm = 0] = color;
    // A screen approximation of the mix of RGB, white and warm-white emitters.
    return hexTriplet([r + white + warm, g + white + warm * 0.72, b + white + warm * 0.42]);
  }
  const k = values?.color_temp_kelvin;
  if (k) return k < 3000 ? '#ffbc72' : k < 4200 ? '#ffdcac' : k < 5500 ? '#fff1dc' : '#d7ecff';
  return '';
}
function colourKey(obj) {
  return Object.keys(colours).find((k) => obj[k] != null) || 'unchanged';
}
function escapeHtml(value = '') {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
}
function numberValue(text) {
  if (text === '') return undefined;
  const n = Number(text);
  if (!Number.isFinite(n)) throw Error('Enter a finite number');
  return n;
}
function validatedDraft(draft, kind) {
  if (!draft.name?.trim()) throw Error('Enter a name before continuing.');
  if (kind === 'groups' && !draft.fixture_ids?.length) throw Error('Select at least one patched fixture.');
  if (kind === 'effects') {
    if (!draft.group_id && !draft.fixture_ids?.length) throw Error('Select a group or patched fixtures.');
    if (!draft.steps.length) throw Error('Add a programmed step.');
  }
  if (kind === 'presets' && !Object.keys(draft.values).length)
    throw Error('Set a colour, intensity or power value.');
  return draft;
}
// Approximate the compiled device transition on screen, using a frozen starting state.
function fixtureSample(plan, index, elapsed, fixture, effect, reduceMotion = false) {
  const frames = plan.frames || [];
  const cycle = plan.cycle_duration || 0;
  const end = Math.min(
    plan.max_duration ?? effect.max_duration ?? Infinity,
    effect.type === 'static' || !effect.repeat ? Infinity : effect.repeat * cycle,
  );
  const done = elapsed >= end;
  const time = done ? Math.max(0, end - 0.00001) : elapsed;
  const phase = plan.phase_offsets?.[index] ?? 0;
  const loop = cycle > 0 && effect.type !== 'static' ? Math.floor((time + phase) / cycle) : 0;
  const offset = index * (plan.stagger ?? effect.stagger ?? 0);
  const startColor = displayHex(fixture) || '#f5e9cd';
  const readColor = (hex) =>
    hex
      .slice(1)
      .match(/../g)
      .map((n) => parseInt(n, 16));
  let intent = {
    rgb: readColor(startColor),
    power: fixture.state === 'on',
    intensity: Math.round(((fixture.brightness ?? 255) * 100) / 255),
  };
  let target = { rgb: intent.rgb, pct: intent.power ? intent.intensity : 0 };
  let previous = target,
    start = 0,
    duration = 0,
    step = 0;
  function interpolate(at) {
    const mix = duration ? Math.max(0, Math.min(1, (at - start) / duration)) : 1;
    return {
      rgb: target.rgb.map((dest, i) => previous.rgb[i] + (dest - previous.rgb[i]) * mix),
      pct: previous.pct + (target.pct - previous.pct) * mix,
    };
  }
  // The compiler includes per-cycle carry in repeat_values for sparse cues.
  const first = Math.max(0, loop - 1);
  for (let n = first; n <= loop; n++) {
    for (const [i, frame] of frames.entries()) {
      const scheduled = n * cycle + frame.at + offset - phase;
      if (scheduled < 0 && scheduled + frame.duration <= 0) continue;
      const at = Math.max(0, scheduled);
      if (at > time) break;
      const values = (n > 0 ? frame.repeat_values : undefined)?.[index] ?? frame.values[index];
      step = (frame.step ?? i + 1) - 1;
      if (!values) continue;
      if (values.power === 'preserve' && !intent.power) continue;
      previous = interpolate(at);
      const color = displayHex(values);
      if (values.power === 'off' || values.brightness_pct === 0) intent.power = false;
      else {
        if (values.power === 'on') intent.power = true;
        if (color) intent.rgb = readColor(color);
        if (values.brightness_pct != null) intent.intensity = values.brightness_pct;
      }
      start = at;
      duration = reduceMotion ? 0 : Math.max(0, (values.transition ?? 0) + Math.min(0, scheduled));
      target = { rgb: intent.rgb, pct: intent.power ? intent.intensity : 0 };
    }
  }
  const sample = interpolate(time);
  return {
    color: hexTriplet(sample.rgb),
    brightness: Math.round(sample.pct),
    on: sample.pct > 0 || intent.power,
    step,
    done,
    loop: cycle > 0 ? Math.floor(time / cycle) + 1 : 1,
  };
}

const e = escapeHtml;
function btn(label, act, id = '', cls = '', extra = '') {
  return `<button type="button" class="${e(cls)}" data-act="${e(act)}" data-id="${e(id)}" ${extra}>${e(label)}</button>`;
}
function field(label, control, tip = '') {
  return `<label class="field"><span>${e(label)}</span>${control}${tip ? `<small>${e(tip)}</small>` : ''}</label>`;
}
function inp(path, value, type = 'text', attrs = '') {
  return `<input data-bind="${e(path)}" type="${type}" value="${e(value)}" ${attrs}>`;
}
function options(values, val) {
  return Object.entries(values)
    .map(
      ([k, v]) => `<option value="${e(k)}" ${String(val ?? '') === k ? 'selected' : ''}>${e(v)}</option>`,
    )
    .join('');
}
function select(path, val, opts) {
  return `<select data-bind="${e(path)}">${options(opts, val)}</select>`;
}
function capList(f) {
  return (
    fixtureCaps(f)
      .map(([n, tip]) => `<span class="cap" title="${e(tip)}">${e(n)}</span>`)
      .join('') || '<span class="cap">ON/OFF</span>'
  );
}
function warningList(warnings) {
  if (!warnings?.length) return '';
  const grouped = new Map();
  for (const warning of warnings) {
    const index = warning.indexOf(': ');
    const message = index < 0 ? warning : warning.slice(index + 2);
    const names = grouped.get(message) || [];
    if (index >= 0) names.push(warning.slice(0, index));
    grouped.set(message, names);
  }
  return `<ul class="warnings">${[...grouped]
    .map(
      ([message, names]) =>
        `<li>${e(message)}${names.length ? '<small> · ' + e(names.join(', ')) + '</small>' : ''}</li>`,
    )
    .join('')}</ul>`;
}
function targetName(effect, data) {
  return effect.group_id
    ? data.groups.find((g) => g.id === effect.group_id)?.name || 'Missing group'
    : 'Fixture selection';
}
function swatches(steps, data) {
  return `<span class="swatches" aria-hidden="true">${steps
    .slice(0, 12)
    .map((s) => {
      const v = { ...data.presets.find((p) => p.id === s.preset_id)?.values, ...s };
      const hex = displayHex(v) || '#989d9f';
      return `<i style="background:${hex};opacity:${(v.brightness_pct ?? 100) / 100}"></i>`;
    })
    .join('')}</span>`;
}
function listHeader(name, action, label) {
  return `<div class="section-head"><h2>${e(name)}</h2>${action ? btn(label, action, '', 'accent') : ''}</div>`;
}
function statusChip(label, okay = true) {
  return `<span class="state ${okay ? 'normal' : 'caution'}"><i></i>${e(label)}</span>`;
}
function overview(ui) {
  const d = ui.data,
    counts = [
      ['Patched', d.fixtures.length, 'Patch'],
      ['Available', d.fixtures.filter((f) => f.available).length, 'Patch'],
      ['Unavailable', d.fixtures.filter((f) => !f.available).length, 'Patch'],
      ['Groups', d.groups.length, 'Groups'],
      ['Presets', d.presets.length, 'Presets'],
      ['Effects', d.effects.length, 'Effects'],
    ];
  const recent = [...d.effects]
    .sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')))
    .slice(0, 5);
  return `<div class="section-head"><h2>System overview</h2>${btn('Open playbacks', 'nav', 'Playbacks')}</div>
  ${!d.fixtures.length && !ui.skipWelcome ? `<section class="welcome"><h3>Patch your first fixtures</h3><p>Choose the Home Assistant lights you want to programme. Discovery and patching leave your lights as they are. Live preview and playback control the selected fixtures.</p>${btn('Discover fixtures', 'nav', 'Patch', 'accent')} ${btn('Skip introduction', 'skip-welcome')}</section>` : ''}
  <div class="metrics">${counts.map(([name, count, view]) => `<button data-act="nav" data-id="${view}"><strong>${count}</strong><span>${name}</span></button>`).join('')}</div>
  <div class="actions">${btn('Open programmer', 'nav', 'Programmer', 'accent')}</div><section><div class="section-head"><h3>Recently edited effects</h3>${btn('Create effect', 'new', 'effects')}</div>${recent.length ? effectList(ui, recent) : '<p class="empty">Your saved effects will appear here.</p>'}</section>
  <section><h3>Fixture patch</h3><div class="actions">${btn('Patch fixtures', 'nav', 'Patch')}${btn('Create group', 'new', 'groups')}</div></section>
  <section><h3>Engine health</h3>${statusChip(d.diagnostics.health || (d.playbacks.length ? 'Active' : 'Ready'))} ${d.playbacks.length} active playbacks${warningList(d.diagnostics.warnings)}${!d.diagnostics.warnings?.length ? '<p class="muted">No current warnings.</p>' : ''}</section>`;
}
function filters(ui) {
  return `<div class="filterbar">${field('Search', `<input data-filter="search" type="search" value="${e(ui.search)}" placeholder="Name or entity ID">`)}${field('Filter', `<select data-filter="cap">${options({ '': 'All fixtures', patched: 'Patched', new: 'Unpatched', available: 'Available', offline: 'Unavailable', ...Object.fromEntries(['DIM', 'RGB', 'RGBW', 'RGBWW', 'CCT', 'FX', 'FADE'].map((s) => [s, s])) }, ui.cap)}</select>`)}${field('Area', `<select data-filter="area">${options({ '': 'All areas', ...Object.fromEntries([...new Set([...ui.data.discovered, ...ui.data.fixtures].map((f) => f.area).filter(Boolean))].map((n) => [n, n])) }, ui.area)}</select>`)}${field('Integration', `<select data-filter="platform">${options({ '': 'All integrations', ...Object.fromEntries([...new Set([...ui.data.discovered, ...ui.data.fixtures].map((f) => f.integration).filter(Boolean))].map((n) => [n, n])) }, ui.platform)}</select>`)}</div>`;
}
function patch(ui) {
  const d = ui.data,
    ids = new Set(d.fixtures.map((f) => f.entity_id));
  const rows = [
    ...d.fixtures,
    ...d.discovered.filter((f) => !ids.has(f.entity_id)).map((f) => ({ ...f, id: undefined })),
  ].filter((f) => {
    const cap = ui.cap;
    return (
      (!ui.area || f.area === ui.area) &&
      (!ui.platform || f.integration === ui.platform) &&
      (!ui.search || (f.name + ' ' + f.entity_id).toLowerCase().includes(ui.search.toLowerCase())) &&
      (!cap ||
        (cap === 'patched'
          ? !!f.id
          : cap === 'new'
            ? !f.id
            : cap === 'available'
              ? f.available
              : cap === 'offline'
                ? !f.available
                : fixtureCaps(f).some((c) => c[0] === cap)))
    );
  });
  return `${listHeader('Fixture patch', 'refresh', 'Discover fixtures')}${filters(ui)}
  <p class="caption">${d.fixtures.length} patched · ${rows.length} matching fixtures. Capabilities are reported by Home Assistant.</p>
  ${rows.length ? `<div class="table-scroll"><table><thead><tr><th>No.</th><th>Fixture</th><th>Reported</th><th>Capabilities</th><th>Patch</th></tr></thead><tbody>${rows.map((f) => `<tr><td class="code">${e(f.number ?? '—')}</td><td><strong>${e(f.name)}</strong><small>${e(f.entity_id)}</small><small>${e(f.area || 'Unassigned area')}</small></td><td>${statusChip(f.available ? f.state : 'Unavailable', f.available)}<small>${displayHex(f) ? `<i class="swatch" style="background:${displayHex(f)}"></i>` : ''}${f.brightness != null ? Math.round((f.brightness * 100) / 255) + '%' : ''}</small></td><td>${capList(f)}</td><td>${f.id ? `<div class="actions">${btn('Edit', 'edit-fixture', f.id)}${btn('Identify', 'identify', f.id, '', f.available ? '' : 'disabled')}</div>` : btn('Patch', 'patch', f.entity_id)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No matching lights. Add a light integration in Home Assistant or adjust the filters, then discover again.</p>'}`;
}
function effectList(ui, effects) {
  const d = ui.data;
  return `<ul class="library">${effects
    .map((o) => {
      const running = d.playbacks.find((p) => p.id === o.id);
      return `<li><div class="item-main"><strong>${e(o.name)}</strong><small>${e(types[o.type])} · ${e(targetName(o, d))} · ${targetRows(o, d).length} fixtures · ${o.max_duration ? e(o.max_duration) + ' s' : o.repeat ? e(o.repeat) + ' repeats' : 'Continuous'}</small>${swatches(o.steps, d)}</div><div class="actions">${btn('Edit', 'edit-effect', o.id)}${btn('Duplicate', 'duplicate-effect', o.id)}${btn(running ? 'Stop' : 'Play', running ? 'stop' : 'play', o.id, running ? 'halt' : 'accent')}</div></li>`;
    })
    .join('')}</ul>`;
}
function effectsView(ui) {
  const rows = ui.data.effects
    .filter((o) => o.name.toLowerCase().includes(ui.search.toLowerCase()))
    .sort((a, b) =>
      ui.sort === 'recent'
        ? String(b.updated_at || '').localeCompare(String(a.updated_at || ''))
        : a.name.localeCompare(b.name),
    );
  return `${listHeader('Effect library', 'new-effect', 'Create effect')}<div class="filterbar">${field('Search effects', `<input type="search" data-filter="search" value="${e(ui.search)}">`)}${field('Order', `<select data-filter="sort">${options({ name: 'Name', recent: 'Recently edited' }, ui.sort)}</select>`)}</div>${rows.length ? effectList(ui, rows) : '<p class="empty">No matching saved effects.</p>'}`;
}
function library(ui, kind) {
  const d = ui.data,
    group = kind === 'groups',
    noun = group ? 'group' : 'preset';
  const rows = d[kind];
  return `${listHeader(group ? 'Ordered groups' : 'Preset library', 'new-' + noun, 'Create ' + noun)}${
    rows.length
      ? `<ul class="library">${rows
          .map(
            (o) =>
              `<li><div class="item-main"><strong>${e(o.name)}</strong>${
                group
                  ? `<small>${o.fixture_ids.length} fixtures · ${o.fixture_ids.filter((id) => !d.fixtures.find((f) => f.id === id)?.available).length} unavailable</small><span class="muted">${e(o.fixture_ids.map((id) => d.fixtures.find((f) => f.id === id)?.name || 'Missing fixture').join(' · '))}</span>`
                  : `<small>${e(
                      Object.entries(o.values)
                        .map(([k, v]) =>
                          k === 'brightness_pct'
                            ? v + '%'
                            : k === 'color_temp_kelvin'
                              ? v + ' K'
                              : Array.isArray(v)
                                ? k.replace('_color', '').toUpperCase() + ' ' + v.join(', ')
                                : v,
                        )
                        .join(' · '),
                    )}</small>${swatches([o.values], d)}`
              }</div><div class="actions">${btn('Edit', 'edit-' + noun, o.id)}${btn('Duplicate', 'duplicate-' + noun, o.id)}</div></li>`,
          )
          .join('')}</ul>`
      : `<p class="empty">Create your first ${noun}.</p>`
  }`;
}
function playbacks(ui) {
  const d = ui.data;
  return `${listHeader('Playbacks', 'refresh', 'Refresh status')}${d.playbacks.length ? `<ul class="library">${d.playbacks.map((p) => `<li><div class="item-main">${statusChip(p.state)}<strong>${e(p.name || 'Preview')}</strong><small>${p.preview ? 'Live preview' : 'Saved effect'} · ${p.fixture_ids?.length ?? 0} fixtures · Step ${e(p.step ?? 1)} · Repeat ${e(p.repeat ?? 1)}</small><small>${Math.floor(p.elapsed || 0)} s elapsed · ${p.remaining != null ? Math.ceil(p.remaining) + ' s remaining' : 'Continuous'} · ${e(p.unavailable_count ?? 0)} unavailable</small>${warningList(p.warnings)}</div><div class="actions">${!p.preview ? btn('Restart', 'restart', p.id) : ''}${btn('Stop', 'stop-id', p.id, 'halt')}</div></li>`).join('')}</ul>` : '<p class="empty">No active playbacks.</p>'}
  <section><h3>Saved effects</h3>${d.effects.length ? effectList(ui, d.effects) : '<p class="muted">Create and save an effect to play it here.</p>'}</section>`;
}
function settings(ui) {
  const d = ui.data,
    s = ui.settingsDraft || d.settings;
  return `${listHeader('Engine settings', 'refresh', 'Refresh diagnostics')}<section class="field-grid">
  ${field('Global fixture commands / second', inp('global_rate', s.global_rate, 'number', 'min="1" max="20" step="0.1"'))}
  ${field('Commands / fixture / second', inp('fixture_rate', s.fixture_rate, 'number', 'min="0.1" max="4" step="0.1"'))}
  ${field('Preview lease (seconds)', inp('preview_timeout', s.preview_timeout, 'number', 'min="1" max="120" step="1"'))}</section><div class="actions">${btn('Save limits', 'save-settings', '', 'accent')}${btn('Export programming', 'export')}</div>
  <section><h3>Diagnostics</h3><p class="caption">Panel ${e(panelVersion)} · API v${e(d.api_version)} · Repository revision ${e(d.revision)}</p><dl class="diagnostics">${flattenDiagnostics(
    d.diagnostics,
  )
    .map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`)
    .join('')}</dl></section>`;
}
function flattenDiagnostics(obj, prefix = '') {
  return Object.entries(obj || {}).flatMap(([k, v]) => {
    const label = (prefix ? prefix + ' / ' : '') + k.replaceAll('_', ' ');
    return v && !Array.isArray(v) && typeof v === 'object'
      ? flattenDiagnostics(v, label)
      : [
          [
            label,
            Array.isArray(v)
              ? v.map((x) => (typeof x === 'object' ? JSON.stringify(x) : x)).join(' · ') || 'None'
              : (v ?? '—'),
          ],
        ];
  });
}

function numeric(path, value, min, max, step = 'any', placeholder = '') {
  return inp(
    path,
    value,
    'number',
    `min="${min}" max="${max}" step="${step}" placeholder="${e(placeholder)}"`,
  );
}
function tick(path, label, checked) {
  return `<label class="check"><input type="checkbox" data-bind="${e(path)}" ${checked ? 'checked' : ''}>${e(label)}</label>`;
}
function commonIdentity(o) {
  return `<div class="field-grid">${field('Pool number', numeric('number', o.number, 1, 99999, 1, 'Automatic'))}${field('Name', inp('name', o.name, 'text', 'maxlength="100" required'))}${field('Description', inp('description', o.description, 'text', 'maxlength="500"'))}</div>`;
}
function selection(ui, ids) {
  const { fixtures } = ui.data;
  const caps = Object.fromEntries(
    [...new Set(fixtures.flatMap((f) => fixtureCaps(f).map((c) => c[0])))].map((c) => [c, c]),
  );
  const areas = Object.fromEntries(
    [...new Set(fixtures.map((f) => f.area).filter(Boolean))].map((a) => [a, a]),
  );
  const matching = fixtures.filter(
    (f) =>
      (!ui.selectionCap || fixtureCaps(f).some(([c]) => c === ui.selectionCap)) &&
      (!ui.selectionArea || f.area === ui.selectionArea) &&
      (!ui.selectionSearch ||
        (f.name + ' ' + f.entity_id).toLowerCase().includes(ui.selectionSearch.toLowerCase())),
  );
  const ordered = ids.map((id) => fixtures.find((f) => f.id === id)).filter(Boolean);
  return `<details class="selection" ${ui.selectionOpen ? 'open' : ''} data-disclosure="selection"><summary>Individual fixture selection <b>${ids.length}</b></summary>
  <div class="filterbar">${field('Find', `<input data-filter="selectionSearch" type="search" value="${e(ui.selectionSearch)}">`)}${field('Area', `<select data-filter="selectionArea">${options({ '': 'All areas', ...areas }, ui.selectionArea)}</select>`)}${field('Capability', `<select data-filter="selectionCap">${options({ '': 'All capabilities', ...caps }, ui.selectionCap)}</select>`)}</div>
  <div class="actions">${btn('Select visible', 'select-all', matching.map((f) => f.id).join(','))}${btn('Invert visible', 'invert', matching.map((f) => f.id).join(','))}${btn('Clear', 'clear-selection')}</div>
  <div class="fixture-checks">${matching.map((f) => `<label><input type="checkbox" data-member="${e(f.id)}" ${ids.includes(f.id) ? 'checked' : ''}><span>${e(f.number ?? '')} ${e(f.name)}<small>${e(f.available ? 'Available' : 'Unavailable')}</small></span></label>`).join('') || '<p class="muted">No matching fixtures.</p>'}</div>
  ${ordered.length ? `<ol class="ordered">${ordered.map((f, i) => `<li draggable="true" data-order="${i}"><strong>${e(f.name)}</strong>${btn('↑', 'member-up', String(i), '', `aria-label="Move ${e(f.name)} up" ${i === 0 ? 'disabled' : ''}`)}${btn('↓', 'member-down', String(i), '', `aria-label="Move ${e(f.name)} down" ${i === ordered.length - 1 ? 'disabled' : ''}`)}</li>`).join('')}</ol>` : ''}</details>`;
}
function targetEditor(ui) {
  const d = ui.draft,
    data = ui.data;
  return `<div>${field('Target', select('group_id', d.group_id || '', { '': 'Individual fixtures', ...Object.fromEntries(data.groups.map((g) => [g.id, g.name + ' · ' + g.fixture_ids.length + ' fixtures'])) }))}
  ${d.group_id ? '' : selection(ui, d.fixture_ids || [])}${!data.fixtures.length ? '<p class="notice">Patch fixtures before saving or previewing an effect.</p>' : ''}</div>`;
}
function attributes(ui, look, path) {
  const mode = colourKey(look),
    color = channels[mode] ? displayHex({ rgb_color: look[mode].slice(0, 3) }) : '#ffffff';
  const set = (name) => path + '.' + name;
  const fixtures = ui.kind === 'effects' ? targetRows(ui.draft, ui.data) : [];
  let modes = { ...colours };
  // Retain existing values so an incompatible patch can be repaired or adapted.
  if (fixtures.length) {
    const supported = (k, f) =>
      k === 'rgb_color'
        ? f.supports_color
        : k === 'color_temp_kelvin'
          ? f.supports_color_temp
          : f.supported_color_modes?.includes(k.replace('_color', ''));
    modes = Object.fromEntries(
      Object.entries(colours).filter(
        ([k]) =>
          k === 'unchanged' ||
          mode === k ||
          fixtures.some((f) => supported(k, f)) ||
          ui.draft.compatibility === 'adapt',
      ),
    );
  }
  const intensityOnly = ['intensity_chase', 'pulse'].includes(ui.draft.type);
  const cctFixtures = fixtures.filter((f) => f.supports_color_temp);
  const bounded = ui.kind === 'effects' && ui.draft.compatibility === 'strict' && cctFixtures.length;
  const kelvinMin = bounded ? Math.max(...cctFixtures.map((f) => f.min_color_temp_kelvin || 500)) : 500;
  const kelvinMax = bounded ? Math.min(...cctFixtures.map((f) => f.max_color_temp_kelvin || 40000)) : 40000;
  const allowDim =
    !fixtures.length || look.brightness_pct != null || fixtures.some((f) => f.supports_brightness);
  return `<div class="field-grid attributes">${intensityOnly ? '' : field('Colour attribute', `<select data-mode="${e(path)}">${options(modes, mode)}</select>`)}
  ${
    !intensityOnly && channels[mode]
      ? `<label class="field"><span>Colour picker</span><input aria-label="Colour picker" type="color" data-color="${e(set(mode))}" value="${color}"></label>${field('HEX', `<input type="text" maxlength="7" pattern="#[0-9A-Fa-f]{6}" data-hex="${e(set(mode))}" value="${color.toUpperCase()}">`)}${[
          'Red',
          'Green',
          'Blue',
          'White',
          'Warm white',
        ]
          .slice(0, channels[mode])
          .map((c, i) =>
            field(
              mode === 'rgbww_color' && i === 3 ? 'Cold white' : c,
              numeric(set(mode) + '.' + i, look[mode][i], 0, 255, 1),
            ),
          )
          .join('')}`
      : ''
  }
  ${!intensityOnly && mode === 'color_temp_kelvin' ? field('Temperature (K)', numeric(set(mode), look[mode], kelvinMin, kelvinMax, 1), bounded ? 'Selected range ' + kelvinMin + '–' + kelvinMax + ' K' : '') : ''}
  ${!allowDim ? '' : field('Intensity (%)', numeric(set('brightness_pct'), look.brightness_pct, 0, 100, 1, 'Unchanged'), !look.brightness_pct && look.brightness_pct !== 0 ? 'Blank preserves intensity' : '')}
  ${field('Power', select(set('power'), look.power || '', { '': 'Use effect default', preserve: 'Preserve power', on: 'Turn on', off: 'Turn off' }))}
  </div>`;
}
function stepsEditor(ui) {
  const d = ui.draft,
    seq = d.type === 'sequence',
    selected = (ui.stepIndex = Math.min(ui.stepIndex, Math.max(d.steps.length - 1, 0))),
    look = d.steps[selected];
  const title = seq
    ? 'Cue list'
    : d.type === 'static'
      ? 'Programmed look'
      : d.type === 'colour_chase'
        ? 'Colour palette'
        : 'Intensity steps';
  return `<section><div class="section-head"><h3>${title}</h3>${d.type !== 'static' ? btn(seq ? 'Add cue' : 'Add step', 'add-step') : ''}</div><div class="table-scroll"><table class="step-table"><thead><tr><th>${seq ? 'Cue' : 'Step'}</th><th>${seq ? 'Look / preset' : 'Value / preset'}</th><th>Intensity</th>${seq ? '<th>Fade / hold</th>' : ''}</tr></thead><tbody>${d.steps
    .map((s, i) => {
      const preset = ui.data.presets.find((p) => p.id === s.preset_id),
        v = { ...preset?.values, ...s },
        hex = displayHex(v);
      return `<tr class="${i === selected ? 'selected' : ''}"><td>${btn(String(s.number ?? i + 1).padStart(2, '0'), 'step', String(i), i === selected ? 'picked' : '', `aria-label="Edit ${seq ? 'cue' : 'step'} ${i + 1}"`)}</td><td>${hex ? `<i class="swatch" style="background:${hex}"></i>` : ''}${e(s.name || preset?.name || (v.color_temp_kelvin ? v.color_temp_kelvin + ' K' : hex?.toUpperCase()) || 'Unchanged')}</td><td>${e(v.brightness_pct == null ? 'Unchanged' : v.brightness_pct + '%')}</td>${seq ? `<td>${e(s.fade ?? d.fade)} s / ${e(s.hold ?? d.hold)} s</td>` : ''}</tr>`;
    })
    .join('')}</tbody></table></div>${
    look
      ? `<div class="step-detail"><div class="section-head"><h4>${seq ? 'Cue' : 'Step'} ${selected + 1}</h4><div class="actions">${d.type !== 'static' ? `${btn('↑', 'step-up', '', '', 'aria-label="Move step up" ' + (selected === 0 ? 'disabled' : ''))}${btn('↓', 'step-down', '', '', 'aria-label="Move step down" ' + (selected === d.steps.length - 1 ? 'disabled' : ''))}${btn('Duplicate', 'duplicate-step')}${btn('Remove', 'remove-step', '', '', d.steps.length === 1 ? 'disabled' : '')}` : ''}</div></div>
  <div class="field-grid">${seq ? field('Cue name', inp('steps.' + selected + '.name', look.name)) : ''}${field('Preset reference', select('steps.' + selected + '.preset_id', look.preset_id || '', { '': 'None', ...Object.fromEntries(ui.data.presets.map((p) => [p.id, p.name])) }))}</div>
  ${attributes(ui, look, 'steps.' + selected)}${seq ? `<div class="field-grid">${field('Cue fade (s)', numeric('steps.' + selected + '.fade', look.fade, 0, 86400, 'any', 'Use effect fade'))}${field('Cue hold (s)', numeric('steps.' + selected + '.hold', look.hold, 0, 86400, 'any', 'Use effect hold'))}${field('Cue number', numeric('steps.' + selected + '.number', look.number, 0.01, 99999, 'any', String(selected + 1)))}</div>` : ''}
  <div class="actions">${btn('Clear values', 'clear-values')}${btn('Store as preset', 'store-look')}${seq ? btn('Simulate cue', 'simulate-cue') : ''}</div></div>`
      : ''
  }</section>`;
}
function compiledTiming(plan) {
  if (!plan || plan.type === 'static' || !plan.frames.length) return '';
  const manual = plan.progression === 'manual';
  const format = (seconds) => Number(seconds.toFixed(2)) + ' s';
  return `<figure class="compiled-timing"><figcaption>${manual ? 'Manual cues · advance with Go' : 'Cycle timing'}<span>${manual ? 'Nominal durations' : format(plan.cycle_duration)}</span></figcaption>
    <ol>${plan.frames
      .map((frame) => {
        const label = plan.type === 'sequence' ? 'Cue ' + frame.cue_number : 'Step ' + frame.step;
        const description =
          label +
          ' · ' +
          (manual ? '' : format(frame.at) + ' → ') +
          format(manual ? frame.duration : frame.at + frame.duration);
        return `<li style="flex-grow:${Number(frame.duration)}" title="${e(description)}" aria-label="${e(description)}"><span>${e(label)}</span></li>`;
      })
      .join('')}</ol></figure>`;
}
function simulation(ui) {
  const d = ui.draft,
    rows = targetRows(d, ui.data),
    plan = ui.plan;
  const order = plan
    ? plan.fixture_ids.map((id) => ui.data.fixtures.find((f) => f.id === id)).filter(Boolean)
    : d.reverse_order
      ? [...rows].reverse()
      : rows;
  return `<section class="sim"><div class="section-head"><div><h3>Fixture preview</h3><small>Simulation · approximate colour and timing</small></div><span class="sim-label" data-sim-state>Stopped</span></div>
  <div class="tile-grid">${
    order
      .map(
        (f, i) =>
          `<div class="tile" data-tile="${i}"><div class="tile-emitter" style="background:${displayHex(f) || '#e7e8df'}"></div><div class="tile-head"><b>${e(String(f.number ?? i + 1).padStart(2, '0'))}</b><span data-pct>—</span></div><strong>${e(f.name)}</strong><small>${e(
            f.available
              ? fixtureCaps(f)
                  .map((c) => c[0])
                  .join(' · ') || 'ON/OFF'
              : 'Unavailable',
          )}</small></div>`,
      )
      .join('') || '<p class="muted">Select fixtures to preview.</p>'
  }</div>${ui.view === 'Programmer' ? compiledTiming(plan) : ''}
  <div class="actions">${btn('Simulate', 'simulate', '', 'accent')}${plan?.progression === 'manual' ? btn('Go next simulated cue', 'sim-go') : ''}${btn('Pause', 'pause-sim', '', '', ui.simPlaying ? '' : 'disabled')}${btn('Stop simulation', 'stop-sim', '', '', plan ? '' : 'disabled')}${btn('Restart', 'restart-sim', '', '', plan ? '' : 'disabled')}</div>${plan && ui.view !== 'Programmer' ? '<small>Cycle ' + e(plan.cycle_duration) + ' s · ' + (d.group_id ? 'Linked group' : 'Fixed fixtures') + '</small>' : ''}${warningList(plan?.warnings)}</section>`;
}
function inspector(ui) {
  const d = ui.draft,
    rows = targetRows(d, ui.data);
  return `<aside class="inspector"><details ${ui.inspectorOpen ? 'open' : ''} data-disclosure="inspector"><summary>Playback parameters</summary><div class="inspector-fields">
  ${field('Mode', select('mode', d.mode, { step: 'Step', fade: 'Fade' }))}
  ${d.mode === 'fade' ? field('Fade (s)', numeric('fade', d.fade, 0, 86400)) : ''}${field('Hold (s)', numeric('hold', d.hold, 0, 86400))}
  ${d.type === 'sequence' ? field('Cue progression', select('progression', d.progression || 'timed', { timed: 'Timed · fade + hold', manual: 'Manual Go' })) : ''}
  ${!['static', 'sequence'].includes(d.type) ? field('Cycle phase', select('phase', d.phase || 'none', { none: 'None', even: 'Evenly spread 0–360°', alternate: 'Alternating 0° / 180°' })) : ''}
  ${!d.phase || d.phase === 'none' ? field('Stagger per fixture (s)', numeric('stagger', d.stagger, 0, 60)) : ''}
  ${field('Distribution', select('distribution', d.distribution, d.type === 'sequence' || (d.phase && d.phase !== 'none') ? { sync: 'Synchronised' } : { sync: 'Synchronised', repeat: 'Repeating', spread: 'Spread' }))}
  ${field('Direction', select('direction', d.direction, { forward: 'Forward', reverse: 'Reverse', pingpong: 'Ping-pong' }))}
  ${tick('reverse_order', 'Reverse fixture order', d.reverse_order)}
  ${d.type !== 'static' ? field('Repeat count', numeric('repeat', d.repeat, 1, 10000, 1, 'Continuous')) : ''}
  ${field('Maximum duration (s)', numeric('max_duration', d.max_duration, 0.05, 604800, 'any', 'No limit'))}
  ${field('Power intent', select('power', d.power, { on: 'Turn targets on', preserve: 'Preserve power' }))}
  ${field('On stop', select('stop', d.stop, { hold: 'Hold current look', restore: 'Restore prior state', off: 'Turn targets off' }))}
  ${field('Compatibility', select('compatibility', d.compatibility, { strict: 'Strict', compatible: 'Compatible fixtures only', adapt: 'Adapt where possible' }))}
  ${d.mode === 'fade' ? tick('step_fallback', 'Allow stepped fallback', d.step_fallback) : ''}
  ${field('Unavailable fixture', select('unavailable', d.unavailable, { skip: 'Skip unavailable', stop: 'Stop playback' }))}
  <h4>Selection capabilities</h4>${rows.map((f) => `<div class="cap-row">${e(f.name)}<div>${capList(f)}</div></div>`).join('') || '<small>No fixtures selected.</small>'}
  </div></details></aside>`;
}
function editView(ui) {
  const d = ui.draft,
    k = ui.kind,
    isEffect = k === 'effects';
  const canUseInProgrammer =
    ui.programmerEffectEditor && isEffect && !['static', 'sequence'].includes(d.type);
  const noun = { effects: 'effect', fixtures: 'fixture', groups: 'group', presets: 'preset' }[k];
  let contents = '';
  if (isEffect) {
    const type = field('Effect type', select('type', d.type, types));
    const template = field(
      'Load template',
      `<select data-template><option value="">Select a template…</option>${options(Object.fromEntries(Object.keys(templates).map((k) => [k, k])), '')}</select>`,
    );
    if (ui.view === 'Programmer') {
      const metadata = `<details class="effect-details" data-disclosure="effect-meta" ${ui.effectMetaOpen ? 'open' : ''}><summary>Object details</summary><div class="field-grid">${field('Pool number', numeric('number', d.number, 1, 99999, 1, 'Automatic'))}${field('Description', inp('description', d.description, 'text', 'maxlength="500"'))}${template}</div></details>`;
      contents = `<div class="effect-identity">${field('Name', inp('name', d.name, 'text', 'maxlength="100" required'))}${type}</div>${metadata}${targetEditor(ui)}${simulation(ui)}${stepsEditor(ui)}`;
    } else {
      contents = `${commonIdentity(d)}<div class="field-grid">${type}${template}</div>${targetEditor(ui)}${simulation(ui)}${stepsEditor(ui)}`;
    }
  }
  if (k === 'groups')
    contents = `${commonIdentity(d)}<section><h3>Fixture order</h3>${selection(ui, d.fixture_ids)}</section>`;
  if (k === 'presets')
    contents = `${commonIdentity(d)}<section><h3>Programmed attributes</h3>${attributes(ui, d.values, 'values')}<small>A referenced preset supplies its stored values. Explicit step attributes take precedence.</small></section>`;
  if (k === 'fixtures') {
    const f = ui.data.fixtures.find((f) => f.id === d.id);
    contents = `<div class="field-grid">${field('Display name', inp('name', d.name))}${field('Fixture number', numeric('number', d.number, 1, 99999, 1))}${field('Assigned light', select('entity_id', d.entity_id, Object.fromEntries([f, ...ui.data.discovered].filter(Boolean).map((f) => [f.entity_id, f.entity_id]))))}${field('Notes', inp('notes', d.notes))}</div>
    ${f.orphaned ? '<p class="notice">This fixture lost its original Home Assistant registry entry. Select a replacement light and explicitly enable rebinding to reuse its programming.</p>' + tick('reassign', 'Bind replacement light', d.reassign) : ''}
    <section><h3>Advertised capabilities</h3>${capList(f)}<p class="caption">${e((f.supported_color_modes || []).join(' · '))}</p>${f.members?.length ? `<p>Group members · ${e(f.members.join(', '))}</p>` : ''}<p class="caption">Some integrations do not report group membership. Avoid patching a group alongside its individual lamps.</p></section>
    <section><h3>Fixture limits</h3><div class="field-grid">${field('Maximum brightness (%)', numeric('overrides.max_brightness_pct', d.overrides?.max_brightness_pct, 1, 100, 1, '100'))}${field('Minimum command interval (s)', numeric('overrides.min_interval', d.overrides?.min_interval, 0, 60, 'any', 'Use engine limit'))}</div>${tick('overrides.disable_transition', 'Disable native transitions', d.overrides?.disable_transition)}</section>`;
  }
  return `<div class="workspace ${isEffect ? 'with-inspector' : ''}"><article class="editor"><div class="section-head"><h2>${e(d.id ? 'Edit ' + noun : 'New ' + noun)}</h2><span class="muted" data-dirty>${ui.dirty ? 'Unsaved changes' : 'Saved definition'}</span></div>${ui.view === 'Programmer' && isEffect ? '<p class="edit-output-mode">Blind editor · changes stay in the draft</p>' : ''}${contents}
  <div class="editor-actions actions">${canUseInProgrammer ? btn('Use in Programmer', 'use-in-programmer', '', 'accent') : ''}${btn('Save ' + noun, 'save', '', canUseInProgrammer ? '' : 'accent')}${btn('Cancel', 'cancel')}${isEffect ? btn('Live preview', 'live', '', 'live') : ''}${ui.liveId ? btn('Stop live preview', 'stop-live', '', 'halt') : ''}${d.id ? btn('Delete', 'delete', '', 'danger-link') : ''}</div></article>${isEffect ? inspector(ui) : ''}</div>`;
}


// Fixture UUIDs identify programmer values. Selection can change freely without erasing those values.
class Programmer {
  constructor() {
    this.clear();
    this.recordType = 'static';
    this.recordName = '';
    this.recordDest = '';
    this.attrMode = 'rgb_color';
    this.attrRGB = '#ff0000';
    this.attrPct = 60;
    this.attrKelvin = 2700;
    this.attrCold = 0;
    this.attrWarm = 0;
  }
  setMotionTemplate(name) {
    const effect = draftEffect(name === 'Chase from look' ? 'Christmas chase' : name);
    this.motionSource = null;
    if (this.motionScope === 'saved') this.motionScope = 'selection';
    this.motionTemplate = name;
    this.motionFade = effect.fade;
    this.motionHold = effect.hold;
    this.motionDistribution = effect.distribution;
  }
  motionBase() {
    if (this.motionSource) return structuredClone(this.motionSource);
    if (this.motionTemplate !== 'Chase from look') return draftEffect(this.motionTemplate);
    const effect = draftEffect();
    const values = this.ids().map((id) => this.looks[id]);
    // The shortest repeated palette preserves a six-lamp red/green look as two steps.
    const keys = values.map((value) => JSON.stringify(value, Object.keys(value).sort()));
    const period =
      keys.findIndex(
        (_, i) => values.length % (i + 1) === 0 && keys.every((k, j) => k === keys[j % (i + 1)]),
      ) + 1;
    effect.steps = structuredClone(values.slice(0, period));
    if (effect.steps.length === 1) effect.steps.push(structuredClone(effect.steps[0]));
    effect.name = 'Chase from look';
    return effect;
  }
  motionIds(data) {
    if (this.motionScope === 'saved' && this.motionSource)
      return targetRows(this.motionSource, data).map((f) => f.id);
    return this.motionScope === 'programmed' ? this.ids() : [...this.selected];
  }
  motionEffect(data, name) {
    if (this.motionDuration(data) == null) throw Error(this.motionCaption(data));
    const effect = this.motionBase();
    if (!effect.steps.length) throw Error('Programme at least one fixture for this pattern.');
    const ids = this.motionIds(data);
    if (!ids.length) throw Error('Select fixtures or choose programmed fixtures as the effect targets.');
    if (this.motionScope !== 'saved') {
      const group = data.groups.find((g) => g.id === this.group);
      delete effect.group_id;
      delete effect.fixture_ids;
      if (
        group &&
        group.fixture_ids.length === ids.length &&
        group.fixture_ids.every((id, i) => id === ids[i])
      )
        effect.group_id = group.id;
      else effect.fixture_ids = ids;
    }
    for (const key of [
      'id',
      'number',
      'entity_id',
      'schema_version',
      'created_at',
      'updated_at',
      'modified_at',
    ])
      delete effect[key];
    return {
      ...effect,
      name: name || effect.name,
      fade: Number(this.motionFade),
      hold: Number(this.motionHold),
      distribution: this.motionDistribution,
    };
  }
  setMotionSource(effect) {
    this.motionSource = structuredClone(effect);
    this.motionTemplate = 'Stored effect';
    this.motionScope = 'saved';
    this.motionFade = effect.fade ?? 0;
    this.motionHold = effect.hold ?? 1;
    this.motionDistribution = effect.distribution || 'sync';
    this.recordType = 'effect';
    this.recordName = effect.name;
  }
  useWorkingMotion(effect, data) {
    // Keep a recalled dynamic effect's revision for an explicit Update. A staged static
    // look or sequence is a different recording destination from this working effect.
    if (
      this.source &&
      !data.effects.some((row) => row.id === this.source.id && !['static', 'sequence'].includes(row.type))
    )
      this.source = null;
    this.setMotionSource(effect);
    this.changed = true;
  }
  recallMotion(effect, data, plan) {
    this.clear();
    this.setMotionSource(effect);
    this.select(
      targetRows(effect, data).map((f) => f.id),
      effect.group_id,
    );
    // Show the compiled opening targets. Keep the linked, editable source definition separately.
    for (const [index, id] of plan.fixture_ids.entries()) {
      const frame = plan.frames[0].values[index];
      if (!frame) continue;
      const values = Object.fromEntries(
        Object.entries(frame).filter(([key]) =>
          ['brightness_pct', 'power', ...Object.keys(colours)].includes(key),
        ),
      );
      if (Object.keys(values).length) this.looks[id] = values;
    }
    this.source = { id: effect.id, index: 0, revision: data.revision };
    this.recallId = effect.id;
  }
  motionTiming(data) {
    const effect = this.motionBase(),
      fade = Number(this.motionFade),
      hold = Number(this.motionHold);
    const valid = (number) => Number.isFinite(number) && number >= 0 && number <= 86400;
    const bounds = 'Set fade and hold between 0 and 86,400 s.';
    if (this.motionFade === '' || this.motionHold === '' || !valid(fade) || !valid(hold))
      return { error: bounds };
    if (!effect.steps.length) return { error: 'Programme fixtures to build a chase.' };
    const targets = data ? this.motionIds(data).length : effect.fixture_ids?.length || this.selected.length;
    const tail = (effect.stagger || 0) * Math.max(0, targets - 1);
    const seconds = [];
    for (const step of effect.steps) {
      const f = step.fade ?? fade,
        h = step.hold ?? hold;
      if (!valid(f) || !valid(h)) return { error: bounds };
      const frame = (effect.mode === 'fade' ? f : 0) + h + tail;
      if (frame < 0.05) return { error: 'Each step needs at least 0.05 s.' };
      seconds.push(frame);
    }
    if (effect.direction === 'pingpong') seconds.push(...seconds.slice(1, -1).reverse());
    return { duration: Number(seconds.reduce((sum, s) => sum + s, 0).toFixed(2)) };
  }
  motionDuration(data) {
    return this.motionTiming(data).duration ?? null;
  }
  motionCaption(data) {
    const timing = this.motionTiming(data);
    return timing.error || timing.duration + ' s cycle';
  }
  clear() {
    this.selected = [];
    this.order = [];
    this.looks = {};
    this.group = null;
    this.source = null;
    this.changed = false;
    this.motionScope = 'selection';
    this.setMotionTemplate('Christmas chase');
    this.recallId = '';
    this.recallCue = 0;
  }
  select(ids, group = null) {
    this.order = [...ids];
    this.selected = [...ids];
    this.group = group;
  }
  subset(parity) {
    this.selected = this.order.filter(
      (_, i) => parity === 'all' || (i + 1) % 2 === (parity === 'odd' ? 1 : 0),
    );
  }
  selectTool(tool, fixtures) {
    if (tool === 'area') {
      if (!this.area) throw Error('Choose an area first.');
      this.select(fixtures.filter((f) => f.area === this.area).map((f) => f.id));
      return;
    }
    if (!this.order.length || tool === 'patch') this.order = fixtures.map((f) => f.id);
    if (tool === 'patch') {
      this.select(this.order);
      return;
    }
    if (['all', 'odd', 'even'].includes(tool)) {
      this.subset(tool);
      return;
    }
    if (tool === 'invert') {
      this.selected = this.order.filter((id) => !this.selected.includes(id));
      return;
    }
    if (!this.order.length) return;
    const dir = tool === 'next' ? 1 : -1;
    const anchor = this.selected.at(-1);
    const pos = anchor ? this.order.indexOf(anchor) : dir === 1 ? -1 : 0;
    this.selected = [this.order[(pos + dir + this.order.length) % this.order.length]];
  }
  toggle(id) {
    this.group = null;
    if (this.selected.includes(id)) this.selected = this.selected.filter((key) => key !== id);
    else {
      this.selected.push(id);
      if (!this.order.includes(id)) this.order.push(id);
    }
  }
  apply(values, ids = this.selected) {
    if (!ids.length) throw Error('Select fixtures before programming attributes.');
    for (const id of ids) {
      const dest = this.looks[id] || {};
      if (colourKey(values) !== 'unchanged') for (const key of Object.keys(colours)) delete dest[key];
      this.looks[id] = { ...dest, ...structuredClone(values) };
    }
    this.changed = true;
  }
  clearValues() {
    if (!this.selected.length)
      throw Error('Select the fixtures whose programmed values you want to clear.');
    for (const id of this.selected) delete this.looks[id];
    this.changed = true;
  }
  ids() {
    const recorded = Object.keys(this.looks).filter((id) => Object.keys(this.looks[id]).length);
    return [...new Set([...this.order.filter((id) => recorded.includes(id)), ...recorded])];
  }
  values() {
    const ids = this.ids();
    if (!ids.length) throw Error('Programme one or more fixture attributes first.');
    return Object.fromEntries(ids.map((id) => [id, structuredClone(this.looks[id])]));
  }
  asEffect(name = 'Programmer look') {
    return {
      name,
      type: 'static',
      fixture_ids: this.ids(),
      steps: [{ fixture_values: this.values() }],
      power: 'preserve',
      mode: 'step',
      fade: 0,
      hold: 1,
      distribution: 'sync',
      stop: 'hold',
      compatibility: 'strict',
    };
  }
  commonValues(ids = this.selected) {
    const first = this.looks[ids[0]] || {};
    return Object.fromEntries(
      Object.entries(first).filter(([key, v]) =>
        ids.every((id) => JSON.stringify(this.looks[id]?.[key]) === JSON.stringify(v)),
      ),
    );
  }
  readSelection() {
    const values = this.commonValues();
    if (values.power != null) this.attrPower = values.power;
    if (values.brightness_pct != null) this.attrPct = values.brightness_pct;
    const mode = colourKey(values);
    if (mode === 'unchanged') return;
    this.attrMode = mode;
    if (mode === 'color_temp_kelvin') this.attrKelvin = values[mode];
    else {
      const [r, g, b, cold, warm] = values[mode];
      this.attrRGB = displayHex({ rgb_color: [r, g, b] });
      if (cold != null) this.attrCold = cold;
      if (warm != null) this.attrWarm = warm;
    }
  }
  asPreset() {
    const ids = this.selected.length ? this.selected : this.ids();
    if (!ids.length) throw Error('Select programmed fixtures to store a preset.');
    const common = this.commonValues(ids);
    if (!Object.keys(common).length)
      throw Error(
        'The selected fixtures have no common programmed attributes. Store a static look to retain individual values.',
      );
    return common;
  }
  recall(effect, index, data) {
    const step = effect.steps[index];
    if (!step) throw Error('Choose an existing cue.');
    const targets = targetRows(effect, data);
    this.clear();
    this.select(
      targets.map((f) => f.id),
      effect.group_id,
    );
    const preset = data.presets.find((p) => p.id === step.preset_id);
    const common = { ...preset?.values };
    for (const k of ['brightness_pct', 'power', ...Object.keys(colours)])
      if (k in step) common[k] = step[k];
    for (const id of this.selected) {
      const v = { ...common },
        specific = step.fixture_values?.[id] || {};
      if (colourKey(specific) !== 'unchanged') for (const k of Object.keys(colours)) delete v[k];
      Object.assign(v, specific);
      if (Object.keys(v).length) this.looks[id] = v;
    }
    this.source = { id: effect.id, index, revision: data.revision };
    this.recallId = effect.id;
    this.recallCue = index;
    this.recordName = effect.name;
    this.recordType = effect.type === 'sequence' ? 'cue' : 'static';
    if (effect.type === 'sequence') this.recordDest = effect.id;
  }
}
function deskSelect(key, label, choices, value) {
  return field(label, `<select data-desk="${key}">${options(choices, value)}</select>`);
}
function deskInput(key, label, value, type = 'text', attrs = '') {
  return field(label, `<input type="${type}" data-desk="${key}" value="${e(value)}" ${attrs}>`);
}
function numbered(row) {
  return (row.number ?? '·') + '  ' + row.name;
}
function byNumber(rows) {
  return [...rows].sort((a, b) => (a.number ?? 0) - (b.number ?? 0) || a.name.localeCompare(b.name));
}
function labeled(rows) {
  return Object.fromEntries(byNumber(rows).map((r) => [r.id, numbered(r)]));
}
function choiceRow(rows, selected = '') {
  return { '': selected, ...labeled(rows) };
}
function toolBtn(text, action, id = '', cls = '', attrs = '') {
  return btn(text, 'desk-' + action, id, cls, attrs);
}
function channelText(values) {
  const mode = colourKey(values);
  if (mode === 'color_temp_kelvin') return values[mode] + ' K';
  if (mode === 'rgb_color') return displayHex(values).toUpperCase();
  if (mode !== 'unchanged') return (mode === 'rgbww_color' ? 'RGBWW ' : 'RGBW ') + values[mode].join('/');
  return '';
}
function programmedText(values) {
  return [
    channelText(values),
    values.brightness_pct != null && values.brightness_pct + '%',
    values.power && 'Power ' + values.power,
  ]
    .filter(Boolean)
    .join(' · ');
}
function fixtureGroup(ui) {
  return ui.data.groups.find((g) => g.id === ui.desk.group);
}
function swatch(values) {
  const color = displayHex(values);
  return color ? `<i class="desk-swatch" aria-hidden="true" style="--lamp:${color}"></i>` : '';
}
function grid(ui, positions) {
  const fixtures = new Map(ui.data.fixtures.map((f) => [f.id, f]));
  const cells = Object.entries(positions)
    .map(([id, pos]) => [fixtures.get(id), pos])
    .filter(([f]) => f);
  if (!cells.length) return '<p class="empty">Patch fixtures to build a selection grid.</p>';
  const cols = Math.min(32, Math.max(3, ...cells.map(([, p]) => p[0] + 2)));
  const rows = Math.min(32, Math.max(2, ...cells.map(([, p]) => p[1] + 2)));
  const occupants = new Map(cells.map(([f, p]) => [p.join(','), f]));
  let out = '';
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const key = x + ',' + y,
        f = occupants.get(key);
      out += `<div class="layout-cell" data-cell="${key}">${f ? `<button draggable="true" data-place="${e(f.id)}" data-act="desk-place-select" data-id="${e(f.id)}" aria-pressed="${ui.placeId === f.id}">${e(numbered(f))}</button>` : toolBtn('Move here', 'place-at', key, 'empty-cell', `aria-label="Move selected fixture to column ${x + 1}, row ${y + 1}"`)}</div>`;
    }
  return `<div class="layout-scroll" data-desk-scroll="layout"><div class="layout-grid" style="grid-template-columns:repeat(${cols}, minmax(110px,1fr))">${out}</div></div>`;
}
function bankHead(name, right = '') {
  return `<div class="bank-head"><h3 tabindex="-1">${e(name)}</h3>${right}</div>`;
}
function matchObjects(rows, text) {
  const query = text?.trim().toLowerCase();
  return query
    ? rows.filter((r) =>
        [r.number, r.name, r.area].some((v) =>
          String(v ?? '')
            .toLowerCase()
            .includes(query),
        ),
      )
    : rows;
}
function searchControl(key, label, value) {
  return `<input class="desk-search" type="search" data-desk="${key}" value="${e(value || '')}" aria-label="${e(label)}" placeholder="${e(label)}">`;
}
function poolButtons(ui, rows, kind) {
  return byNumber(rows)
    .map((row) => {
      const group = kind === 'group';
      const values = row.values || {};
      return `<button type="button" class="object-key" data-act="desk-${group ? 'group' : 'preset'}" data-id="${e(row.id)}" ${group ? `aria-pressed="${ui.desk.group === row.id}"` : ''}>
      <span class="object-number">${e(String(row.number ?? '–').padStart(2, '0'))}</span>
      ${swatch(values)}<strong>${e(row.name)}</strong>
      ${group ? `<small>${row.fixture_ids.length} fixtures</small>` : values.brightness_pct != null ? `<small>${e(values.brightness_pct)}%</small>` : values.color_temp_kelvin != null ? `<small>${e(values.color_temp_kelvin)} K</small>` : ''}</button>`;
    })
    .join('');
}
function objectPools(ui) {
  const d = ui.data;
  const sections = new Map();
  const filtered = matchObjects(d.presets, ui.desk.presetFilter);
  for (const preset of filtered) {
    const v = preset.values,
      colour = colourKey(v);
    const attributes = [colour !== 'unchanged', v.brightness_pct != null, v.power != null].filter(
      Boolean,
    ).length;
    const kind =
      attributes > 1
        ? 'Combined'
        : colour === 'color_temp_kelvin'
          ? 'White'
          : colour !== 'unchanged'
            ? 'Colour'
            : v.brightness_pct != null
              ? 'Intensity'
              : 'Power';
    if (!sections.has(kind)) sections.set(kind, []);
    sections.get(kind).push(preset);
  }
  return `<aside class="object-pools" data-desk-scroll="resources" aria-label="Groups &amp; Presets">
    <h3 class="pool-heading" tabindex="-1">Groups &amp; Presets</h3>
    ${bankHead('Groups', `<small>${d.groups.length}</small>`)}
    <div class="group-pool" data-desk-scroll="groups">${d.groups.length > 10 || ui.desk.groupFilter ? searchControl('groupFilter', 'Find group', ui.desk.groupFilter) : ''}${poolButtons(ui, matchObjects(d.groups, ui.desk.groupFilter), 'group') || (d.groups.length ? '<p class="desk-empty">No matching groups.</p>' : '<p class="desk-empty">Store an ordered selection as a group.</p>')}</div>
    ${bankHead('Presets', `<small>${d.presets.length}</small>`)}
    <div class="preset-pool" data-desk-scroll="presets">${d.presets.length > 10 || ui.desk.presetFilter ? searchControl('presetFilter', 'Find preset', ui.desk.presetFilter) : ''}${
      ['Colour', 'White', 'Intensity', 'Power', 'Combined']
        .filter((k) => sections.has(k))
        .map(
          (k) =>
            `<h4>${k}</h4><div class="preset-keys">${poolButtons(ui, sections.get(k), 'preset')}</div>`,
        )
        .join('') ||
      (d.presets.length
        ? '<p class="desk-empty">No matching presets.</p>'
        : '<p class="desk-empty">Store common fixture attributes as a preset.</p>')
    }</div></aside>`;
}
function deskKelvinRange(fixtures) {
  const temperatures = fixtures.filter((f) => f.supports_color_temp);
  return [
    Math.max(500, ...temperatures.map((f) => f.min_color_temp_kelvin || 500)),
    Math.min(40000, ...temperatures.map((f) => f.max_color_temp_kelvin || 40000)),
  ];
}
function recordTools(ui) {
  const p = ui.desk,
    rec = p.recordType,
    d = ui.data;
  const choices = {
    static: 'Static look',
    effect: 'Step effect',
    preset: 'New preset',
    existing_preset: 'Existing preset',
    group: 'Ordered group',
    sequence: 'New sequence',
    cue: 'Append cue',
  };
  const chosen = d.effects.find((o) => o.id === p.recallId);
  return `<section class="desk-record">${bankHead('Record and recall', `<small>${p.ids().length} programmed fixtures</small>`)}
    <div class="record-strips"><div class="store-strip">${deskSelect('recordType', 'Store as', choices, rec)}${
      rec === 'existing_preset'
        ? deskSelect(
            'recordDest',
            'Destination preset',
            choiceRow(d.presets, 'Choose preset'),
            p.recordDest,
          )
        : rec === 'cue'
          ? deskSelect(
              'recordDest',
              'Destination sequence',
              choiceRow(
                d.effects.filter((o) => o.type === 'sequence'),
                'Choose sequence',
              ),
              p.recordDest,
            )
          : ''
    }${rec === 'existing_preset' ? '' : deskInput('recordName', rec === 'cue' ? 'Cue name' : 'Object name', p.recordName)}${rec === 'sequence' ? deskInput('firstCue', 'First cue name', p.firstCue || 'Cue 1') : ''}${toolBtn('Store', 'store', '', 'write-key')}${toolBtn('Update', 'update', '', '', p.source ? `title="Update ${e(d.effects.find((x) => x.id === p.source.id)?.name || 'recalled source')}"` : 'disabled')}</div>
    <div class="recall-strip">${deskSelect('recallId', 'Stored programming', choiceRow(d.effects, 'Choose look, cue or effect'), p.recallId)}${chosen?.type === 'sequence' ? deskSelect('recallCue', 'Cue', Object.fromEntries(chosen.steps.map((s, i) => [i, (s.number ?? i + 1) + ' ' + (s.name || 'Cue')])), p.recallCue) : ''}${toolBtn('Recall', 'recall', '', '', chosen ? '' : 'disabled')}${toolBtn('Assign executor', 'assign-executor', '', '', chosen ? '' : 'disabled')}</div></div></section>`;
}
function deskView(ui) {
  const p = ui.desk,
    d = ui.data,
    programmed = p.ids().length,
    live = Boolean(ui.deskLive);
  const chosen = fixtureGroup(ui);
  const active = d.playbacks.filter((run) => !run.preview);
  return `<div class="programmer-desk consolidated-desk"><header class="desk-title"><div><h2>Programmer</h2><span class="output-mode ${live ? 'audition' : ''}">${live ? 'Live Preview' : 'Blind'}</span></div>
    <div class="desk-output-actions">${toolBtn('Simulate look', 'simulate-look', '', '', programmed ? '' : 'disabled')}${live ? toolBtn('Apply live edits', 'reapply', '', 'live') + toolBtn('Release', 'release', '', 'halt') : toolBtn('Live Preview', 'live', '', '', programmed ? '' : 'disabled')}</div></header>
    ${live ? '<p class="desk-lease-note">The preview is playing the captured snapshot. Choose Apply live edits to send revised values, or Release to restore its fixtures.</p>' : ''}
    <div class="desk-bank-links" role="group" aria-label="Jump to programmer bank">${[
      ['Fixtures', 'desk-register'],
      ['Groups & Presets', 'object-pools'],
      ['Attributes', 'desk-attributes'],
      ['Effect', 'desk-motion'],
      ['Record', 'desk-record'],
    ]
      .map(([label, id]) => toolBtn(label, 'jump', id))
      .join('')}</div>
    <div class="desk-work-area" data-desk-scroll="work-area"><div class="desk-composition">${objectPools(ui)}${fixtureWorkspace(ui)}${attributeControls(ui)}</div>
    ${effectTimeline(ui)}</div>
    ${recordTools(ui)}<div class="desk-command-line"><span>${e(chosen ? chosen.name : 'Patch selection')} · ${p.selected.length} selected</span><div>${toolBtn('Clear values', 'clear-values', '', '', p.selected.length ? '' : 'disabled')}${toolBtn('Clear programmer', 'clear')}</div>
    <div class="desk-playback-line">${active.length ? `<span>${active.length} active · ${e(active[0].name || 'Saved playback')} · ${e(active[0].state || 'State unknown')}</span>` : '<span>Playbacks idle</span>'}${btn('Playbacks', 'nav', 'Playbacks')}</div></div></div>`;
}
function layoutView(ui) {
  const d = ui.data,
    l = ui.layoutDraft;
  return `<div class="section-head"><h2>Selection layouts</h2>${toolBtn('New layout', 'layout-new', '', 'accent')}</div>
  ${
    l
      ? `<div class="field-grid">${deskInput('layoutName', 'Layout name', l.name)}${deskInput('layoutNum', 'Display number', l.number, 'number', 'min="1" step="1"')}</div>
  <p class="caption">Drag a fixture or select it and choose an empty cell. Positions use the fixture’s stable patch identity.</p>${grid(ui, l.positions)}
  <div class="field-grid">${deskSelect('placeId', 'Position fixture', choiceRow(d.fixtures, 'Choose fixture'), ui.placeId || '')}${deskInput('placeX', 'Column (1–32)', ui.placeX ?? 1, 'number', 'min="1" max="32"')}${deskInput('placeY', 'Row (1–32)', ui.placeY ?? 1, 'number', 'min="1" max="32"')}</div>
  <div class="actions">${toolBtn('Place fixture', 'place')}${toolBtn('Remove from layout', 'place-remove')}${toolBtn('Save layout', 'layout-save', '', 'accent')}${toolBtn('Cancel', 'layout-close')}${l.id ? toolBtn('Delete', 'layout-delete') : ''}</div>`
      : `<ul class="library">${(d.layouts || []).map((r) => `<li><div class="item-main"><strong>${e(numbered(r))}</strong><small>${Object.keys(r.positions).length} fixtures</small></div><div class="actions">${toolBtn('Select in programmer', 'layout-use', r.id)}${toolBtn('Edit', 'layout-edit', r.id)}</div></li>`).join('') || '<li>Create an arrangement for visual fixture selection.</li>'}</ul>`
  }`;
}
function executorView(ui) {
  const d = ui.data,
    p = ui.execDraft,
    assign = d.executors || [],
    pages = [...new Set(assign.map((a) => a.page))];
  const current = pages.includes(ui.execPage) ? ui.execPage : pages[0] || '';
  return (
    `<div class="section-head"><h2>Playbacks</h2><div class="actions">${toolBtn('Assign executor', 'exec-new', '', 'accent')}${toolBtn('Restore normal lighting', 'restore', '', 'halt')}</div></div>
  ${p ? `<section class="record"><h3>Executor assignment</h3><div class="field-grid">${deskInput('execName', 'Executor name', p.name)}${deskInput('execNum', 'Executor number', p.number, 'number', 'min="1" step="1"')}${deskInput('execOccasion', 'Playback page / occasion', p.page)}${deskSelect('execEffect', 'Stored effect or sequence', choiceRow(d.effects, 'Choose programming'), p.effect_id)}</div><div class="actions">${toolBtn('Save assignment', 'exec-save', '', 'accent')}${toolBtn('Cancel', 'exec-close')}${p.id ? toolBtn('Delete assignment', 'exec-delete') : ''}</div></section>` : ''}
  ${pages.length ? deskSelect('execPage', 'Playback page', Object.fromEntries(pages.map((n) => [n, n])), current) : '<p class="empty">Assign a stored look, step effect or sequence to an occasion page.</p>'}
  <div class="executors">${byNumber(assign.filter((a) => a.page === current))
    .map((a) => {
      const effect = d.effects.find((o) => o.id === a.effect_id),
        live = d.playbacks.find((o) => o.id === a.effect_id);
      return `<div><small>Executor ${e(a.number)}</small><h3>${e(a.name)}</h3><p>${e(effect?.name || 'Missing programming')}</p><small>${live ? 'Running · ' + (live.cue_name ? 'Cue ' + e(live.cue_number || live.step) + ' ' + e(live.cue_name) : 'Step ' + e(live.step)) : 'Idle'}</small>
    <div class="actions">${effect?.progression === 'manual' ? toolBtn('Go', 'go', a.effect_id, 'accent') : btn('Start', 'play', a.effect_id, 'accent')}${btn('Stop', 'stop', a.effect_id, '', live ? '' : 'disabled')}${btn('Restart', 'restart', a.effect_id)}${toolBtn('Assign', 'exec-edit', a.id)}</div></div>`;
    })
    .join('')}</div>` + playbacks(ui).replace('<h2>Playbacks</h2>', '<h3>Active playbacks</h3>')
  );
}
function sequenceView(ui) {
  const seq = byNumber(ui.data.effects.filter((o) => o.type === 'sequence'));
  return `<div class="section-head"><h2>Sequences</h2>${toolBtn('Create sequence', 'sequence-new', '', 'accent')}</div>
  ${seq.length ? `<ul class="library">${seq.map((o) => `<li><div class="item-main"><strong>${e(numbered(o))}</strong><small>${o.steps.length} cues · ${o.progression === 'manual' ? 'Manual Go' : 'Timed'}</small></div><div class="actions">${btn('Edit', 'edit-effect', o.id)}${toolBtn('Include cue', 'include', o.id)}${o.progression === 'manual' ? toolBtn('Go', 'go', o.id) : btn('Start', 'play', o.id)}</div></li>`).join('')}</ul>` : '<p class="empty">Record a cue from the Programmer or create a sequence here.</p>'}`;
}
function objectLibrary(ui) {
  const tab = ui.libraryTab || 'Effects';
  return `<div class="section-head"><h2>Library</h2></div><div class="tabs">${['Groups', 'Presets', 'Effects'].map((t) => toolBtn(t, 'lib-tab', t, tab === t ? 'picked' : '')).join('')}</div>${tab === 'Effects' ? effectsView(ui) : library(ui, tab.toLowerCase())}`;
}


const fixtureViews = { worksheet: 'Worksheet', layout: 'Layout', split: 'Split' };
const fixtureViewKey = 'grandha.programmer.fixtureView';

function preferredFixtureView(desk) {
  if (Object.hasOwn(fixtureViews, desk.fixtureView)) return desk.fixtureView;
  try {
    const preferred = globalThis.localStorage?.getItem(fixtureViewKey);
    if (Object.hasOwn(fixtureViews, preferred)) return preferred;
  } catch {
    // A restricted browser still supports view changes for the current panel.
  }
  return 'worksheet';
}

function fwSorted(rows) {
  return [...rows].sort(
    (a, b) => (a.number ?? Infinity) - (b.number ?? Infinity) || a.name.localeCompare(b.name),
  );
}

function fwValidPosition(pos) {
  return (
    Array.isArray(pos) && pos.length === 2 && pos.every((n) => Number.isInteger(n) && n >= 0 && n <= 31)
  );
}

function fwArrangement(ui) {
  const fixtures = fwSorted(ui.data.fixtures);
  const layouts = fwSorted(ui.data.layouts || []);
  const selectedId = ui.desk.layoutId ?? layouts[0]?.id;
  const layout = layouts.find((l) => l.id === selectedId);
  const width = Math.max(1, Math.ceil(Math.sqrt(fixtures.length)));
  const positions = layout
    ? layout.positions || {}
    : Object.fromEntries(fixtures.map((f, i) => [f.id, [i % width, Math.floor(i / width)]]));
  const placed = fixtures
    .filter((f) => fwValidPosition(positions[f.id]))
    .map((f) => ({ f, x: positions[f.id][0], y: positions[f.id][1] }));
  placed.sort((a, b) => a.y - b.y || a.x - b.x || a.f.number - b.f.number);
  const patched = new Set(fixtures.map((f) => f.id));
  return {
    layouts,
    layout,
    placed,
    unplaced: fixtures.filter((f) => !fwValidPosition(positions[f.id])),
    missing: Object.keys(positions).filter((id) => !patched.has(id)).length,
    cols: Math.max(1, ...placed.map((r) => r.x + 1)),
    rows: Math.max(1, ...placed.map((r) => r.y + 1)),
    removed: selectedId && !layout,
  };
}

function fixtureWorkspaceAction(ui, action, id) {
  const p = ui.desk;
  if (action === 'workspace-view' && Object.hasOwn(fixtureViews, id)) {
    p.fixtureView = id;
    try {
      globalThis.localStorage?.setItem(fixtureViewKey, id);
    } catch {
      /* In-memory view remains usable. */
    }
  } else if (action === 'layout-use') {
    if (!ui.data.layouts.some((l) => l.id === id)) throw Error('Choose an existing layout.');
    p.layoutId = id;
    p.fixtureView = 'layout';
    ui.view = 'Programmer';
  } else if (action === 'layout-order') {
    const { placed } = fwArrangement(ui);
    if (!placed.length) throw Error('Place fixtures in the layout before selecting by row.');
    if (ui.simOrigin === 'desk') ui.haltSim();
    p.select(placed.map((r) => r.f.id));
    p.readSelection();
  } else if (action === 'workspace-layer' && ['programmed', 'reported', 'simulation'].includes(id)) {
    p.fixtureLayer = id;
  } else if (action === 'workspace-unplaced') {
    p.fixtureUnplacedOpen = !p.fixtureUnplacedOpen;
  } else if (action === 'workspace-layouts') {
    ui.view = 'Layouts';
  } else return false;
  ui.render();
  if (action === 'workspace-layouts' || action === 'layout-use')
    ui.shadowRoot?.querySelector('[data-page-heading]')?.focus({ preventScroll: true });
  return true;
}

function fixtureWorkspaceInput(ui, el, commit) {
  if (el.dataset.desk !== 'layoutId') return false;
  if (commit) {
    ui.desk.layoutId = el.value;
    ui.desk.fixtureUnplacedOpen = false;
    ui.render();
  }
  return true;
}

function fwButton(label, action, id = '', attrs = '') {
  return btn(label, 'desk-' + action, id, 'fw-key', attrs);
}
function fwSwitch(choices, action, selected, label) {
  return `<div class="fw-switch" role="group" aria-label="${e(label)}">${Object.entries(choices)
    .map(([id, name]) => fwButton(name, action, id, `aria-pressed="${id === selected}"`))
    .join('')}</div>`;
}
function fwChannel(value) {
  const mode = colourKey(value);
  if (mode === 'unchanged') return '';
  if (mode === 'color_temp_kelvin') return value[mode] + ' K';
  if (mode === 'rgb_color') return displayHex(value).toUpperCase();
  return (mode === 'rgbw_color' ? 'RGBW ' : 'RGBWW ') + value[mode].join('/');
}
function fwSwatch(values) {
  const hex = displayHex(values);
  return hex ? `<i class="fw-swatch" aria-hidden="true" style="--sample:${hex}"></i>` : '';
}
function fwRecord(ui, f, index) {
  const values = ui.desk.looks[f.id] || {};
  // HA may also provide converted RGB values for a native white or temperature mode.
  const sourceKey = { color_temp: 'color_temp_kelvin', rgbww: 'rgbww_color', rgbw: 'rgbw_color' }[
    f.color_mode
  ];
  const reportedValues = sourceKey && f[sourceKey] != null ? { [sourceKey]: f[sourceKey] } : f;
  const state = f.available ? f.state || 'Unknown' : 'Unavailable';
  const reportedLevel =
    state === 'off'
      ? 0
      : state === 'on' && f.brightness != null
        ? Math.round((f.brightness * 100) / 255)
        : null;
  const reportedColour = state === 'on' ? fwChannel(reportedValues) : '';
  const reported = [state, reportedLevel == null ? '' : reportedLevel + '%'].filter(Boolean).join(' ');
  const staged = [fwChannel(values), values.power ? 'Power ' + values.power : '']
    .filter(Boolean)
    .join(' · ');
  const level = values.brightness_pct;
  return {
    f,
    values,
    state,
    reportedLevel,
    reportedColour,
    reportedValues,
    reported,
    staged,
    level,
    ordinal: index.order.get(f.id),
    owner: index.owners.get(f.id),
    simulated: index.simulated.has(f.id),
  };
}
function fwOrdinal(n) {
  return n == null ? '–' : String(n).padStart(2, '0');
}
function fwIdentity(record) {
  const f = record.f;
  return `<span class="fw-identity"><span class="fw-number">${e(String(f.number ?? '–').padStart(3, '0'))}</span><strong>${e(f.name)}</strong></span>`;
}
function fwReading(r, kind) {
  if (kind === 'reported')
    return `<span class="fw-reading fw-reported"><span>${r.state === 'on' ? fwSwatch(r.reportedValues) : ''}${e(r.reported)}</span>${r.reportedColour ? `<small>${e(r.reportedColour)}</small>` : ''}${r.owner ? `<small>${e(r.owner)}</small>` : ''}</span>`;
  return `<span class="fw-reading fw-programmed"><span>${fwSwatch(r.values)}${e(r.staged || (r.level == null ? 'Unchanged' : ''))}${r.level != null ? `<b>${e(r.level)}%</b>` : ''}</span></span>`;
}
function fwSelectionDescription(r) {
  return [
    r.ordinal == null ? 'Unselected' : 'Selection position ' + r.ordinal,
    'Home Assistant ' + r.reported,
    r.reportedColour,
    'Programmer ' +
      ([r.staged, r.level == null ? '' : r.level + '%'].filter(Boolean).join(' at ') || 'unchanged'),
    r.owner,
  ]
    .filter(Boolean)
    .join('. ');
}
function fwSimReadout(id) {
  return `<span class="fw-sim-readout" data-fw-sample="${e(id)}"><i aria-hidden="true"></i><span data-fw-percent>–</span></span>`;
}
function fwRow(r, hasSim) {
  return `<button type="button" class="fw-row" data-fixture-surface="worksheet" data-act="desk-fixture" data-id="${e(r.f.id)}" aria-pressed="${r.ordinal != null}" aria-description="${e(fwSelectionDescription(r))}"><span class="fw-ordinal">${fwOrdinal(r.ordinal)}</span>${fwIdentity(r)}${fwReading(r, 'reported')}${fwReading(r, 'programmed')}<span class="fw-meter" aria-hidden="true"><i style="--level:${Number(r.level) || 0}%;--sample:${displayHex(r.values) || 'var(--desk-select)'}"></i></span>${hasSim ? (r.simulated ? fwSimReadout(r.f.id) : '<span class="fw-no-sim">–</span>') : ''}</button>`;
}
function fwWorksheet(ui, records, hasSim) {
  const query = ui.desk.fixtureFilter?.trim().toLowerCase();
  const filtered = query
    ? records.filter(({ f }) =>
        [f.number, f.name, f.area].some((v) =>
          String(v ?? '')
            .toLowerCase()
            .includes(query),
        ),
      )
    : records;
  return `<section class="fw-sheet${hasSim ? ' fw-with-sim' : ''}" aria-label="Fixture worksheet">${records.length > 12 || query ? `<label class="fw-search"><input type="search" data-desk="fixtureFilter" aria-label="Find fixture" placeholder="Find fixture" value="${e(ui.desk.fixtureFilter || '')}"></label>` : ''}
    <div class="fw-sheet-scroll" role="group" aria-label="Worksheet fixture selection" data-desk-scroll="register"><div class="fw-column-head" aria-hidden="true"><span>Sel.</span><span>Fixture</span><span>HA reported</span><span>Programmed</span><span class="fw-meter-label">Level</span>${hasSim ? '<span>Sim.</span>' : ''}</div>${filtered.map((r) => fwRow(r, hasSim)).join('') || (records.length ? '<p class="desk-empty">No matching fixtures.</p>' : `<div class="desk-empty">No fixtures patched. ${btn('Open Patch', 'nav', 'Patch')}</div>`)}</div></section>`;
}
function fwPlotNode(r, x, y, layer) {
  const programmed = layer === 'programmed';
  const simulate = layer === 'simulation';
  const level = programmed ? r.level : r.reportedLevel;
  const hex = programmed ? displayHex(r.values) : r.state === 'on' ? displayHex(r.reportedValues) : '';
  const lit = programmed ? r.values.power !== 'off' && level !== 0 : r.state === 'on';
  const pigment = simulate
    ? 'var(--desk-raised)'
    : lit
      ? hex || (level != null ? 'var(--desk-muted)' : 'var(--desk-raised)')
      : 'var(--desk-bg)';
  const opacity = !lit && !simulate ? 0 : level == null || simulate ? 1 : Math.max(0.05, level / 100);
  const reading = simulate
    ? r.simulated
      ? fwSimReadout(r.f.id)
      : 'Outside simulation'
    : programmed
      ? [r.staged, level == null ? '' : level + '%'].filter(Boolean).join(' · ') || 'Unchanged'
      : [r.reported, r.reportedColour].filter(Boolean).join(' · ');
  return `<button type="button" class="fw-node" data-fixture-surface="plot" style="grid-column:${x + 2};grid-row:${y + 2}" data-act="desk-fixture" data-id="${e(r.f.id)}" aria-pressed="${r.ordinal != null}" aria-description="${e(fwSelectionDescription(r))}" title="${e(fwSelectionDescription(r))}"><span class="fw-symbol" style="--sample:${pigment};--level:${opacity}"${simulate && r.simulated ? ` data-fw-emitter="${e(r.f.id)}"` : ''}><i aria-hidden="true"></i><b>${e(String(r.f.number ?? '–').padStart(2, '0'))}</b>${r.ordinal != null ? `<em>${fwOrdinal(r.ordinal)}</em>` : ''}</span><strong>${e(r.f.name)}</strong><small>${simulate && r.simulated ? reading : e(reading)}</small>${!r.f.available && layer !== 'reported' ? '<small>Unavailable</small>' : ''}${r.owner ? `<small>${e(r.owner)}</small>` : ''}</button>`;
}
function fwColumn(x) {
  return x < 26 ? String.fromCharCode(65 + x) : 'A' + String.fromCharCode(65 + x - 26);
}
function fwPlot(ui, records, arrangement, hasSim) {
  const { layout, layouts, placed, unplaced, missing, cols, rows, removed } = arrangement;
  const layer =
    ui.desk.fixtureLayer === 'reported'
      ? 'reported'
      : hasSim && ui.desk.fixtureLayer !== 'programmed'
        ? 'simulation'
        : 'programmed';
  const choices = {
    programmed: 'Programmed',
    reported: 'Reported',
    ...(hasSim ? { simulation: 'Simulation' } : {}),
  };
  const index = new Map(records.map((r) => [r.f.id, r]));
  const named = Object.fromEntries(layouts.map((l) => [l.id, l.name]));
  return `<section class="fw-plot" aria-label="Fixture layout"><div class="fw-plot-controls"><label>Arrangement <select data-desk="layoutId">${options({ '': 'Patch grid', ...named }, layout?.id || '')}</select></label>${fwSwitch(choices, 'workspace-layer', layer, 'Spatial readout')}</div>${removed ? '<p class="desk-empty">The saved layout was removed. Showing the patch grid.</p>' : ''}
    ${placed.length ? `<div class="fw-plot-scroll" tabindex="0" role="region" aria-label="${e((layout?.name || 'Patch grid') + ' fixture positions')}" data-desk-scroll="fixture-plot"><div class="layout-grid fw-plot-grid" style="--cols:${cols};--rows:${rows}">${Array.from({ length: cols }, (_, i) => `<span class="fw-axis" aria-hidden="true" style="grid-column:${i + 2};grid-row:1">${fwColumn(i)}</span>`).join('')}${Array.from({ length: rows }, (_, i) => `<span class="fw-axis" aria-hidden="true" style="grid-column:1;grid-row:${i + 2}">${fwOrdinal(i + 1)}</span>`).join('')}${placed.map(({ f, x, y }) => fwPlotNode(index.get(f.id), x, y, layer)).join('')}</div></div>` : `<p class="desk-empty">${records.length ? 'This layout has no patched fixture positions.' : 'Patch fixtures to create a layout.'}</p>`}
    ${
      unplaced.length
        ? `<div class="fw-unplaced">${fwButton('Outside this layout · ' + unplaced.length, 'workspace-unplaced', '', `aria-expanded="${!!ui.desk.fixtureUnplacedOpen}"`)}${
            ui.desk.fixtureUnplacedOpen
              ? `<div>${unplaced
                  .map((f) => {
                    const r = index.get(f.id);
                    return fwButton(
                      f.name,
                      'fixture',
                      f.id,
                      `data-fixture-surface="unplaced" aria-pressed="${r.ordinal != null}"`,
                    );
                  })
                  .join('')}</div>`
              : ''
          }</div>`
        : ''
    }
    ${missing ? `<p class="desk-empty">${missing} saved ${missing === 1 ? 'position references a fixture' : 'positions reference fixtures'} missing from the patch.</p>` : ''}
    <div class="fw-plot-footer">${fwButton('Select row by row', 'layout-order', '', placed.length ? 'title="Select every placed fixture, left to right and then top to bottom"' : 'disabled')}${fwButton('Manage layouts', 'workspace-layouts')}</div></section>`;
}
function fixtureWorkspace(ui) {
  const d = ui.data,
    p = ui.desk,
    mode = preferredFixtureView(p);
  const order = new Map(p.selected.map((id, i) => [id, i + 1])),
    owners = new Map();
  for (const run of d.playbacks || [])
    for (const id of run.fixture_ids || [])
      owners.set(
        id,
        [run.preview ? 'Live Preview' : run.name || 'Playback', run.state].filter(Boolean).join(' · '),
      );
  const simulated = new Set(ui.simOrigin === 'desk' ? ui.plan?.fixture_ids || [] : []);
  const index = { order, owners, simulated };
  const records = fwSorted(d.fixtures).map((f) => fwRecord(ui, f, index));
  const areas = [...new Set(d.fixtures.map((f) => f.area).filter(Boolean))].sort();
  return `<section class="desk-register fw-workspace" aria-label="Fixture register"><div class="fw-heading"><h3 tabindex="-1">Fixture register</h3>${fwSwitch(fixtureViews, 'workspace-view', mode, 'Programmer presentation')}</div>
    <div class="fw-views fw-mode-${mode}">${mode !== 'layout' ? fwWorksheet(ui, records, simulated.size > 0) : ''}${mode !== 'worksheet' ? fwPlot(ui, records, fwArrangement(ui), simulated.size > 0) : ''}</div>
    <div class="fw-selection"><div role="group" aria-label="Ordered selection">${Object.entries({
      all: 'All',
      odd: 'Odd',
      even: 'Even',
      invert: 'Invert',
      previous: 'Previous',
      next: 'Next',
      reverse: 'Reverse order',
      'clear-selection': 'Clear selection',
    })
      .map(([act, label]) => fwButton(label, act))
      .join(
        '',
      )}</div><div class="fw-area">${areas.length ? `<label>Area <select data-desk="area">${options({ '': 'Choose area', ...Object.fromEntries(areas.map((a) => [a, a])) }, p.area || '')}</select></label>${fwButton('Select area', 'area', '', p.area ? '' : 'disabled')}` : ''}${fwButton('Select full patch', 'patch')}</div></div></section>`;
}
function paintFixtureWorkspace(root, samples) {
  for (const el of root.querySelectorAll('[data-fw-sample]')) {
    const s = samples.get(el.dataset.fwSample);
    if (!s) continue;
    el.style.setProperty('--sample', s.on ? s.color : 'var(--desk-bg)');
    el.querySelector('[data-fw-percent]').textContent = s.on ? s.brightness + '%' : 'Off';
  }
  for (const el of root.querySelectorAll('[data-fw-emitter]')) {
    const s = samples.get(el.dataset.fwEmitter);
    if (!s) continue;
    el.style.setProperty('--sample', s.on ? s.color : 'var(--desk-bg)');
    el.style.setProperty('--level', s.on ? Math.max(0.05, s.brightness / 100) : 0);
  }
}


// Edits here are control positions awaiting Set. The authoritative blind look stays in Programmer.looks.
const attributeDrafts = new WeakMap();
const attrChannels = {
  attrR: ['rgb', 0, 255, 'Red'],
  attrG: ['rgb', 1, 255, 'Green'],
  attrB: ['rgb', 2, 255, 'Blue'],
  attrHue: ['hsv', 0, 359, 'Hue'],
  attrSat: ['hsv', 1, 100, 'Saturation'],
  attrValue: ['hsv', 2, 100, 'RGB value'],
  attrCold: ['white', 3, 255, 'White'],
  attrWarm: ['white', 4, 255, 'Warm white'],
};
function attributeHex(rgb) {
  return displayHex({ rgb_color: rgb.slice(0, 3) });
}
function attributeBytes(hex) {
  return /^#[\da-f]{6}$/i.test(hex)
    ? hex
        .slice(1)
        .match(/../g)
        .map((x) => parseInt(x, 16))
    : null;
}
function attributeHsv(rgb, achromaticHue = 0) {
  const [r, g, b] = rgb.map((n) => n / 255),
    upper = Math.max(r, g, b),
    d = upper - Math.min(r, g, b);
  const angle =
    d === 0
      ? achromaticHue
      : ((upper === r ? (g - b) / d : upper === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360;
  return [angle, upper ? (100 * d) / upper : 0, upper * 100];
}
function attributeRgb([h, s, v]) {
  const sector = (((h % 360) + 360) % 360) / 60,
    c = ((v / 100) * s) / 100,
    x = c * (1 - Math.abs((sector % 2) - 1)),
    m = v / 100 - c;
  return [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ][Math.floor(sector)].map((n) => Math.round((n + m) * 255));
}
function attributeVector(row) {
  return row.rgbww_color || row.rgbw_color || row.rgb_color;
}
function attributeMeta(values) {
  if (!values.length || values.every((v) => v == null)) return 'Unchanged';
  return values.every((v) => v === values[0]) ? 'Programmed' : 'Mixed';
}
function attributeShared(values) {
  return values.length && values.every((v) => v === values[0]) ? values[0] : '';
}
function attributeSupports(f, mode) {
  if (mode === 'rgb_color') return f.supports_color;
  if (mode === 'color_temp_kelvin') return f.supports_color_temp;
  return f.supported_color_modes?.includes(mode.replace('_color', ''));
}
function freshColourEdit(hue = 0) {
  return { ops: [], white: {}, invalid: {}, hue };
}
function attributeContext(ui) {
  const p = ui.desk,
    ids = new Set(p.selected),
    rows = ui.data.fixtures.filter((f) => ids.has(f.id));
  const selection = JSON.stringify(rows.map((f) => f.id));
  let draft = attributeDrafts.get(p);
  if (!draft || draft.selection !== selection) {
    draft = {
      selection,
      colour: freshColourEdit(draft?.colour.hue),
      level: null,
      power: null,
      kelvin: null,
    };
    attributeDrafts.set(p, draft);
  }
  const looks = rows.map((f) => p.looks[f.id] || {});
  const colourSource = JSON.stringify(
    looks.map((v) => [v.rgb_color, v.rgbw_color, v.rgbww_color, v.color_temp_kelvin]),
  );
  if (draft.colourSource !== colourSource) {
    draft.colour = freshColourEdit(draft.colour.hue);
    draft.kelvin = null;
    draft.colourSource = colourSource;
  }
  for (const [key, field] of [
    ['level', 'brightness_pct'],
    ['power', 'power'],
  ]) {
    const values = JSON.stringify(looks.map((v) => v[field]));
    if (draft[key + 'Source'] !== values) {
      draft[key] = null;
      draft[key + 'Source'] = values;
    }
  }
  const modes = Object.fromEntries(
    Object.entries(colours).filter(
      ([key]) => key !== 'unchanged' && rows.some((f) => attributeSupports(f, key)),
    ),
  );
  const mode = Object.hasOwn(modes, p.attrMode) ? p.attrMode : Object.keys(modes)[0];
  const targets = mode ? rows.filter((f) => attributeSupports(f, mode)) : [];
  return { p, rows, draft, modes, mode, targets, dim: rows.filter((f) => f.supports_brightness) };
}
function attributeBase(p, f) {
  const look = p.looks[f.id] || {},
    staged = attributeVector(look),
    reported = attributeVector(f);
  const rgb = (staged || reported || attributeBytes(p.attrRGB) || [255, 0, 0]).slice(0, 3);
  return { rgb, white: staged?.[3] ?? reported?.[3] ?? 0, warm: staged?.[4] ?? reported?.[4] ?? 0 };
}
function attributeOp(colour, type, values, replace = false) {
  if (replace) colour.ops = [];
  if (colour.ops.at(-1)?.type !== type) colour.ops.push({ type, values: {} });
  Object.assign(colour.ops.at(-1).values, values);
}
function attributeProjection(ctx, f) {
  const base = attributeBase(ctx.p, f),
    edit = ctx.draft.colour;
  let rgb = base.rgb,
    hsv = attributeHsv(rgb, edit.hue);
  for (const op of edit.ops) {
    if (op.type === 'rgb') {
      rgb = Object.assign([...rgb], op.values);
      hsv = attributeHsv(rgb, hsv[0]);
    } else {
      hsv = Object.assign([...hsv], op.values);
      rgb = attributeRgb(hsv);
    }
  }
  return { rgb, hsv, white: edit.white[3] ?? base.white, warm: edit.white[4] ?? base.warm };
}
function attributeValues(ctx) {
  const vals = ctx.targets.map((f) => attributeProjection(ctx, f)),
    ref = vals[0] || { rgb: [255, 0, 0], hsv: [0, 100, 100] };
  const result = {
    attrRGB: attributeHex(ref.rgb),
    attrHex: attributeShared(vals.map((row) => attributeHex(row.rgb))),
    attrHueRail: Math.min(359, Math.round(ref.hsv[0])),
  };
  for (const [key, [type, index]] of Object.entries(attrChannels)) {
    result[key] = attributeShared(
      vals.map((row) =>
        type === 'white'
          ? index === 3
            ? row.white
            : row.warm
          : type === 'hsv' && index === 0
            ? Math.min(359, Math.round(row[type][index]))
            : Math.round(row[type][index]),
      ),
    );
  }
  // Incomplete typed input remains visible until corrected. No partial/mistyped value can enter a look.
  for (const [key, invalid] of Object.entries(ctx.draft.colour.invalid)) result[key] = invalid.value;
  return { fields: result, ref };
}
function attributeScope(count, total) {
  return count === total ? '' : ` · ${count} of ${total} fixtures`;
}
function attributeField(key, label, short, value, max, units = '') {
  return `<label class="att-field"><span>${e(short)}</span><input data-desk="${key}" aria-label="${e(label)}" type="number" inputmode="numeric" min="0" max="${max}" step="1" value="${e(value)}" placeholder="Mixed">${units ? `<small>${e(units)}</small>` : ''}</label>`;
}
function attributeGroupStatus(ctx, part) {
  return attributeMeta(
    ctx.targets.map((f) => {
      const row = ctx.p.looks[f.id] || {},
        vector = attributeVector(row);
      if (part === 'kelvin') return row.color_temp_kelvin;
      if (part === 'colour') return vector ? attributeHex(vector) : null;
      return vector?.[part];
    }),
  );
}
function attributeReadout(state, pending = false) {
  return pending ? 'Edited · ' + state : state;
}
function attributeColourZone(ctx) {
  const { p, rows, targets, mode, modes, draft } = ctx;
  if (!mode) return '';
  const selector = `<label class="att-model">Colour model<select data-desk="attrMode" aria-label="Colour model">${options(modes, mode)}</select></label>`;
  let body = '',
    blocked = false;
  if (mode === 'color_temp_kelvin') {
    const [lo, hi] = deskKelvinRange(targets);
    blocked = lo > hi;
    const raw = targets.map((f) => p.looks[f.id]?.color_temp_kelvin);
    const shown =
      draft.kelvin ??
      (attributeMeta(raw) === 'Mixed'
        ? ''
        : (attributeShared(raw) ?? Math.max(lo, Math.min(hi, p.attrKelvin))));
    body = blocked
      ? '<p class="att-note">No shared Kelvin range. Select a smaller group.</p>'
      : `<label class="att-kelvin">Kelvin<input type="number" data-desk="attrKelvin" min="${lo}" max="${hi}" step="1" value="${e(shown)}" placeholder="Mixed" aria-label="Kelvin"><small>${lo}–${hi} K</small></label>`;
  } else {
    const { fields, ref } = attributeValues(ctx),
      [h, s, v] = ref.hsv;
    const controls = (names, labels) =>
      names
        .map((key, i) =>
          attributeField(key, attrChannels[key][3], labels[i], fields[key], attrChannels[key][2]),
        )
        .join('');
    const white = (key, label, index) =>
      `<div class="att-white">${attributeField(key, label, label, fields[key], 255)}<small>${attributeGroupStatus(ctx, index)}</small></div>`;
    body = `<div class="att-picker"><div class="att-plane" data-attribute-plane role="group" aria-label="Saturation and RGB value. Numeric controls below support keyboard entry." style="--h:${h};--s:${s}%;--v:${100 - v}%"><i aria-hidden="true"></i></div>
      <label class="att-spectrum"><input type="range" data-desk="attrHueRail" aria-label="Hue slider" min="0" max="359" value="${fields.attrHueRail}"></label></div>
      <div class="att-trio">${controls(['attrHue', 'attrSat', 'attrValue'], ['H °', 'S %', 'V %'])}</div>
      <small class="att-value-tip">V scales RGB channels. Intensity sets fixture brightness.</small>
      <div class="att-trio">${controls(['attrR', 'attrG', 'attrB'], ['R', 'G', 'B'])}</div>
      <div class="att-hex"><label>Hex<input type="text" data-desk="attrHex" aria-label="Hex colour" value="${e(fields.attrHex)}" maxlength="7" placeholder="Mixed" spellcheck="false" autocomplete="off"></label><input type="color" data-desk="attrRGB" aria-label="RGB colour" value="${e(fields.attrRGB)}"></div>
      ${mode.startsWith('rgbw') ? white('attrCold', mode === 'rgbww_color' ? 'Cold white' : 'White', 3) : ''}${mode === 'rgbww_color' ? white('attrWarm', 'Warm white', 4) : ''}`;
  }
  const pending =
    Object.keys(draft.colour.white).length || draft.colour.ops.length || draft.kelvin !== null;
  const state = attributeGroupStatus(ctx, mode === 'color_temp_kelvin' ? 'kelvin' : 'colour');
  return `<div class="att-colour">${selector}${body}<div class="att-commit">${btn('Set colour', 'desk-colour', '', '', blocked ? 'disabled' : '')}<small data-att-colour-status>${attributeReadout(state, pending)}${attributeScope(targets.length, rows.length)}</small></div></div>`;
}
function attributeControls(ui) {
  const ctx = attributeContext(ui),
    { p, rows, dim, draft } = ctx,
    count = rows.length;
  const heading = `<div class="bank-head"><h3 tabindex="-1">Attribute controls</h3><small>${count ? count + ' selected' : 'No selection'}</small></div>`;
  if (!count)
    return `<section class="desk-attributes att-inspector" data-desk-scroll="attributes">${heading}<p class="desk-empty">Select fixtures or a group to programme their attributes.</p></section>`;
  const levels = dim.map((f) => p.looks[f.id]?.brightness_pct),
    state = attributeMeta(levels);
  const value = draft.level ?? (state === 'Mixed' ? '' : (attributeShared(levels) ?? p.attrPct));
  const power = rows.map((f) => p.looks[f.id]?.power),
    powerState = attributeMeta(power);
  const powerValue =
    draft.power ?? (powerState === 'Mixed' ? '' : (attributeShared(power) ?? p.attrPower ?? 'on'));
  const intensity = dim.length
    ? `<div class="att-intensity"><div class="att-scalar"><label for="att-level">Intensity</label><small data-att-level-status>${attributeReadout(state, draft.level !== null)}${attributeScope(dim.length, count)}</small><label class="att-number"><input id="att-level" type="number" min="0" max="100" step="1" data-desk="attrPct" value="${e(value)}" placeholder="Mixed" aria-label="Intensity percent"><small>%</small></label></div><div class="att-fader-row"><input type="range" data-desk="attrFader" min="0" max="100" step="1" aria-label="Intensity fader" value="${e(value === '' ? p.attrPct : value)}">${btn('Set intensity', 'desk-intensity')}</div></div>`
    : '';
  return `<section class="desk-attributes att-inspector" data-desk-scroll="attributes">${heading}<div class="att-body">${intensity}${attributeColourZone(ctx)}
    <div class="att-power"><label>Power<select data-desk="attrPower">${options({ ...(!powerValue ? { '': 'Mixed' } : {}), on: 'On', off: 'Off', preserve: 'Preserve' }, powerValue)}</select></label><div class="att-commit">${btn('Set power', 'desk-power')}<small data-att-power-status>${attributeReadout(powerState, draft.power !== null)}</small></div></div></div></section>`;
}
function attributeSync(ui, ctx, source) {
  const root = ui.shadowRoot;
  if (!root) return;
  const { fields, ref } = attributeValues(ctx);
  for (const [key, value] of Object.entries(fields)) {
    const input = root.querySelector('[data-desk="' + key + '"]');
    if (input && input !== source) input.value = value;
  }
  const plane = root.querySelector('[data-attribute-plane]');
  plane?.style.setProperty('--h', ref.hsv[0]);
  plane?.style.setProperty('--s', ref.hsv[1] + '%');
  plane?.style.setProperty('--v', 100 - ref.hsv[2] + '%');
  const status = root.querySelector('[data-att-colour-status]');
  if (status)
    status.textContent =
      attributeReadout(attributeGroupStatus(ctx, 'colour'), true) +
      attributeScope(ctx.targets.length, ctx.rows.length);
}
function attributeBound(value, label, min, max) {
  const n = Number(value);
  if (value === '' || !Number.isInteger(n) || n < min || n > max)
    throw Error(`${label} must be between ${min} and ${max}.`);
  return n;
}
function attributeInput(ui, el, commit) {
  const key = el.dataset.desk;
  if (!key?.startsWith('attr')) return false;
  const ctx = attributeContext(ui),
    { draft, p } = ctx,
    colour = draft.colour,
    value = el.value;
  if (key === 'attrMode') {
    if (commit && Object.hasOwn(ctx.modes, value)) {
      p.attrMode = value;
      draft.colour = freshColourEdit(colour.hue);
      draft.kelvin = null;
      ui.render();
    }
    return true;
  }
  if (key === 'attrPct' || key === 'attrFader') {
    draft.level = value;
    const other = ui.shadowRoot?.querySelector(
      `[data-desk="${key === 'attrPct' ? 'attrFader' : 'attrPct'}"]`,
    );
    if (other && value !== '') other.value = value;
    const state = ui.shadowRoot?.querySelector('[data-att-level-status]');
    if (state)
      state.textContent =
        attributeReadout(attributeMeta(ctx.dim.map((f) => p.looks[f.id]?.brightness_pct)), true) +
        attributeScope(ctx.dim.length, ctx.rows.length);
    return true;
  }
  if (key === 'attrPower') {
    draft.power = value;
    const status = ui.shadowRoot?.querySelector('[data-att-power-status]');
    if (status)
      status.textContent = attributeReadout(attributeMeta(ctx.rows.map((f) => p.looks[f.id]?.power)), true);
    return true;
  }
  if (key === 'attrKelvin') {
    draft.kelvin = value;
    const status = ui.shadowRoot?.querySelector('[data-att-colour-status]');
    if (status)
      status.textContent =
        attributeReadout(attributeGroupStatus(ctx, 'kelvin'), true) +
        attributeScope(ctx.targets.length, ctx.rows.length);
    return true;
  }
  if (key === 'attrRGB' || key === 'attrHex') {
    const rgb = attributeBytes(value);
    if (!rgb)
      colour.invalid[key] = { value, message: 'Enter a six-digit hex colour, for example #FF0000.' };
    else {
      for (const k of Object.keys(colour.invalid))
        if (!['attrCold', 'attrWarm'].includes(k)) delete colour.invalid[k];
      attributeOp(colour, 'rgb', rgb, true);
    }
  } else {
    const channel = attrChannels[key === 'attrHueRail' ? 'attrHue' : key];
    if (!channel) return false;
    const [type, index, max, label] = channel;
    try {
      const n = attributeBound(value, label, 0, max);
      delete colour.invalid[key];
      if (type === 'white') colour.white[index] = n;
      else {
        if (index === 0 && type === 'hsv') colour.hue = n;
        attributeOp(colour, type, { [index]: n });
      }
    } catch (err) {
      colour.invalid[key] = { value, message: err.message };
    }
  }
  attributeSync(ui, ctx, el);
  return true;
}
function attributeColourCommand(ctx, f) {
  const { mode, p } = ctx,
    out = attributeProjection(ctx, f),
    staged = p.looks[f.id] || {};
  // An RGB edit should preserve an already programmed white tuple, including independently mixed whites.
  let targetMode = mode;
  if (mode === 'rgb_color') {
    for (const native of ['rgbww_color', 'rgbw_color']) {
      if (
        attributeSupports(f, native) &&
        (staged[native] || (f[native]?.slice(3).some((n) => n > 0) && !attributeVector(staged)))
      ) {
        targetMode = native;
        break;
      }
    }
  }
  const channels = [...out.rgb];
  if (targetMode.startsWith('rgbw')) channels.push(out.white);
  if (targetMode === 'rgbww_color') channels.push(out.warm);
  return { [targetMode]: channels };
}
function attributeAction(ui, action) {
  if (!['desk-colour', 'desk-intensity', 'desk-power'].includes(action)) return false;
  const ctx = attributeContext(ui),
    { p, rows, draft } = ctx;
  if (!rows.length) throw Error('Select fixtures before programming attributes.');
  let targets = rows,
    valuesFor;
  if (action === 'desk-colour') {
    targets = ctx.targets;
    if (ctx.mode === 'color_temp_kelvin') {
      const [min, max] = deskKelvinRange(targets);
      if (min > max) throw Error('No shared Kelvin range. Select a smaller group.');
      const existing = targets.map((f) => p.looks[f.id]?.color_temp_kelvin);
      const value =
        draft.kelvin ??
        (attributeMeta(existing) === 'Mixed'
          ? ''
          : (attributeShared(existing) ?? Math.max(min, Math.min(max, p.attrKelvin))));
      const kelvin = attributeBound(value, 'Kelvin', min, max);
      valuesFor = () => ({ color_temp_kelvin: kelvin });
    } else {
      const invalid = Object.values(draft.colour.invalid)[0];
      if (invalid) throw Error(invalid.message);
      valuesFor = (f) => attributeColourCommand(ctx, f);
    }
  } else if (action === 'desk-intensity') {
    targets = ctx.dim;
    const existing = targets.map((f) => p.looks[f.id]?.brightness_pct);
    const value =
      draft.level ?? (attributeMeta(existing) === 'Mixed' ? '' : (attributeShared(existing) ?? p.attrPct));
    const level = attributeBound(value, 'Intensity', 0, 100);
    valuesFor = () => ({ brightness_pct: level });
  } else {
    const existing = rows.map((f) => p.looks[f.id]?.power);
    const v =
      draft.power ??
      (attributeMeta(existing) === 'Mixed' ? '' : (attributeShared(existing) ?? p.attrPower ?? 'on'));
    if (!['on', 'off', 'preserve'].includes(v)) throw Error('Choose a power state.');
    valuesFor = () => ({ power: v });
  }
  if (!targets.length) throw Error('Select fixtures supporting this attribute.');
  const changes = targets.map((f) => [f.id, valuesFor(f)]);
  for (const [id, values] of changes) p.apply(values, [id]);
  if (action === 'desk-colour') {
    draft.colour = freshColourEdit(draft.colour.hue);
    draft.kelvin = null;
  } else if (action === 'desk-intensity') draft.level = null;
  else draft.power = null;
  const editingMode = p.attrMode;
  p.readSelection();
  p.attrMode = editingMode;
  ui.render();
  return true;
}
function mountAttributeControls(ui) {
  const plane = ui.shadowRoot.querySelector('[data-attribute-plane]');
  if (!plane) return;
  let active = null,
    initial = null;
  const point = (event) => {
    const r = plane.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const clamp = (n) => Math.round(Math.max(0, Math.min(100, n)));
    const ctx = attributeContext(ui),
      edit = ctx.draft.colour;
    delete edit.invalid.attrSat;
    delete edit.invalid.attrValue;
    attributeOp(edit, 'hsv', {
      1: clamp((100 * (event.clientX - r.left)) / r.width),
      2: 100 - clamp((100 * (event.clientY - r.top)) / r.height),
    });
    attributeSync(ui, ctx);
  };
  plane.onpointerdown = (event) => {
    if (event.button !== 0 || active !== null) return;
    active = event.pointerId;
    initial = structuredClone(attributeContext(ui).draft.colour);
    plane.setPointerCapture(active);
    point(event);
  };
  plane.onpointermove = (event) => {
    if (event.pointerId === active) point(event);
  };
  plane.onpointerup = (event) => {
    if (event.pointerId === active) {
      point(event);
      active = null;
      initial = null;
    }
  };
  plane.onpointercancel = (event) => {
    if (event.pointerId === active) {
      active = null;
      attributeContext(ui).draft.colour = initial;
      ui.render();
    }
  };
}


function timelineSelect(key, label, values, value) {
  return field(label, `<select data-desk="${key}">${options(values, value)}</select>`);
}
function seconds(n) {
  return Number(n.toFixed(2)) + ' s';
}
// Project the compiler's frame boundaries into the first cycle, including fixture phase and stagger.
function timelineSegments(plan, index) {
  const cycle = plan.cycle_duration;
  if (!cycle) return [];
  const shift = index * plan.stagger - (plan.phase_offsets?.[index] || 0);
  const segments = [];
  for (const frame of plan.frames) {
    const start = frame.at + shift;
    for (const offset of [0, cycle]) {
      const at = start + offset;
      const from = Math.max(0, at),
        to = Math.min(cycle, at + frame.duration);
      if (to > from)
        segments.push({
          from,
          to,
          elapsed: from - at,
          step: frame.step,
          values: frame.values[index] || {},
        });
    }
  }
  return segments.sort((a, b) => a.from - b.from);
}
function timelineLane(plan, index, fixture, sample) {
  const bars = timelineSegments(plan, index)
    .map(({ from, to, elapsed, step, values }) => {
      const level = values.power === 'off' ? 0 : values.brightness_pct;
      const colour = displayHex(values);
      const duration = to - from,
        fade = values.transition ?? 0;
      const height = level == null ? 0.68 : Math.max(0.055, level / 100);
      const label = [
        `Step ${step}`,
        colour,
        level == null ? '' : level + '%',
        fade ? seconds(fade) + ' fade' : 'Step',
        seconds(from) + '–' + seconds(to),
      ]
        .filter(Boolean)
        .join(' · ');
      return `<span class="time-block" title="${e(label)}" aria-label="${e(label)}" style="left:${(100 * from) / plan.cycle_duration}%;width:${(100 * duration) / plan.cycle_duration}%;--lane-colour:${colour || 'var(--desk-select)'};--level:${height * 100}%;--fade:${100 * Math.min(1, Math.max(0, fade - elapsed) / duration)}%"><i></i>${duration / plan.cycle_duration >= 0.16 ? `<small>${e([colour?.toUpperCase(), level == null ? '' : level + '%'].filter(Boolean).join(' '))}</small>` : ''}</span>`;
    })
    .join('');
  return `<div class="time-fixture" data-timeline-fixture="${e(fixture.id)}"><span class="time-name" title="${e(fixture.name)}"><b>${e(String(fixture.number ?? '–').padStart(3, '0'))}</b> ${e(fixture.name)}</span><div class="time-rail">${bars}</div>${sample ? '<span class="time-reading" data-tile><i class="tile-emitter"></i><span data-pct></span></span>' : ''}</div>`;
}
function effectTimeline(ui) {
  const p = ui.desk;
  const kinds = Object.keys(templates).filter((k) => !['sequence', 'static'].includes(templates[k].type));
  kinds.unshift('Chase from look');
  if (p.motionSource) kinds.unshift('Stored effect');
  const targeted = p.motionIds(ui.data);
  const active = ui.simOrigin === 'desk' && ui.plan;
  const plan = active || ui.timelinePlan;
  const fixtures = new Map(ui.data.fixtures.map((f) => [f.id, f]));
  const scopes = {
    selection: 'Selected · ' + p.selected.length,
    programmed: 'Programmed · ' + p.ids().length,
  };
  if (p.motionSource) scopes.saved = p.motionSource.id ? 'Stored targets' : 'Effect targets';
  const ready = targeted.length && p.motionDuration(ui.data) != null;
  const timingField = (key, label, value) =>
    field(
      label,
      `<input type="number" min="0" max="86400" step="any" data-desk="${key}" value="${e(value)}">`,
    );
  const cycles = plan?.cycle_duration || 0;
  const warnings = plan?.warnings || [];
  const conversion = warnings.every((w) =>
    w.endsWith('Home Assistant converts RGB to its advertised colour mode'),
  );
  const warningLabel = warnings.some((w) => w.includes('exceeds command limits'))
    ? 'Timing exceeds command limits'
    : conversion
      ? 'Home Assistant colour conversion'
      : 'Timing and compatibility';
  const clock = active ? '<span data-sim-state role="timer">Running</span>' : '';
  return `<section class="desk-motion effect-timeline" data-desk-timeline aria-label="Effect Timeline"><div class="timeline-heading"><h3 tabindex="-1">Effect Timeline</h3><span>${active ? (ui.previewDefinition.type === 'static' ? 'Look simulation' : 'Chase simulation') : 'Step effect'} · <span data-cycle-readout>${e(plan ? seconds(cycles) + ' cycle' : p.motionCaption(ui.data))}</span></span>${clock}</div>
  <div class="timeline-body"><div class="timing-sheet" data-desk-scroll="timeline">
  ${plan ? `<div class="time-ruler"><span>Fixture</span><div>${[0, 0.25, 0.5, 0.75, 1].map((pos) => `<span>${seconds(pos * cycles)}</span>`).join('')}</div>${active ? '<span>Screen</span>' : ''}</div>${plan.fixture_ids.map((id, i) => timelineLane(plan, i, fixtures.get(id) || { id, name: 'Missing fixture' }, !!active)).join('')}` : `<p class="timeline-empty">${e(ui.timelineError || (ready ? 'Preparing fixture timing…' : targeted.length ? p.motionCaption(ui.data) : 'Select fixtures to see their timing lanes.'))}</p>`}</div>
  <div class="timing-controls">${timelineSelect('motionTemplate', 'Pattern', Object.fromEntries(kinds.map((k) => [k, k === 'Stored effect' ? p.motionSource.name : k])), p.motionTemplate)}${timelineSelect('motionScope', 'Targets', scopes, p.motionScope)}
  ${timingField('motionFade', 'Fade (s)', p.motionFade)}${timingField('motionHold', 'Hold (s)', p.motionHold)}${timelineSelect('motionDistribution', 'Distribution', { repeat: 'Repeating', spread: 'Spread', sync: 'Synchronised' }, p.motionDistribution)}
  <div class="timing-actions">${btn('Simulate chase', 'desk-simulate-motion', '', 'write-key', ready ? '' : 'disabled')}${btn('Edit steps', 'desk-guided', '', '', ready ? '' : 'disabled')}</div>
  ${active ? `<div class="simulation-transport">${ui.simPlaying ? btn('Pause', 'pause-sim') : !ui.simCompleted ? btn('Resume', 'simulate') : ''}${btn('Restart', 'restart-sim')}${btn('Stop simulation', 'stop-sim')}</div>` : ''}</div></div>
  ${warnings.length ? `<details class="timeline-warnings" data-disclosure="timeline-warnings" ${ui.timelineWarningsOpen ? 'open' : ''}><summary>${warningLabel} · ${warnings.length} ${warnings.length === 1 ? 'advisory' : 'advisories'}</summary><ul>${warnings.map((w) => `<li>${e(w)}</li>`).join('')}</ul></details>` : ''}</section>`;
}
// Refresh compiled readouts without replacing the input receiving a pointer or keyboard focus.
function refreshTimeline(ui) {
  const current = ui.shadowRoot.querySelector('[data-desk-timeline]');
  if (!current) return;
  const next = document.createElement('template');
  next.innerHTML = effectTimeline(ui);
  for (const selector of [
    '.timeline-heading',
    '.timing-sheet',
    '.timeline-warnings',
    '.simulation-transport',
  ]) {
    const old = current.querySelector(selector),
      replacement = next.content.querySelector(selector);
    if (old && replacement) {
      if (selector === '.timing-sheet') {
        const y = old.scrollTop;
        old.replaceChildren(...replacement.childNodes);
        old.scrollTop = y;
      } else old.replaceWith(replacement);
    } else if (old) old.remove();
    else if (replacement)
      (selector === '.simulation-transport' ? current.querySelector('.timing-controls') : current).append(
        replacement,
      );
  }
  for (const action of ['desk-guided', 'desk-simulate-motion']) {
    const selector = '[data-act="' + action + '"]';
    current.querySelector(selector).disabled = next.content.querySelector(selector).disabled;
  }
}
// All lanes come from the same read-only compiler used for explicit screen simulation.
function prepareTimeline(ui) {
  const p = ui.desk;
  let effect;
  try {
    effect = p.motionEffect(ui.data);
  } catch {
    effect = null;
  }
  const capabilities =
    effect &&
    ui.data.fixtures.map((f) => [
      f.id,
      f.available,
      f.supported_color_modes,
      f.transition,
      f.min_color_temp_kelvin,
      f.max_color_temp_kelvin,
      f.members,
    ]);
  const key = JSON.stringify([ui.data.revision, effect, capabilities, ui.generation]);
  if (key === ui.timelineKey) return;
  clearTimeout(ui.timelineTimer);
  ui.timelineKey = key;
  ui.timelinePlan = null;
  ui.timelineError = '';
  if (!effect) return;
  ui.timelineTimer = setTimeout(async () => {
    try {
      const plan = await ui.api('control', { action: 'simulate', effect });
      if (ui.timelineKey !== key) return;
      ui.timelinePlan = plan;
    } catch (err) {
      if (ui.timelineKey !== key) return;
      ui.timelineError = err.message || 'Fixture timing is unavailable.';
    }
    if (ui.isConnected && ui.view === 'Programmer' && !ui.draft && ui.simOrigin !== 'desk')
      refreshTimeline(ui);
  }, 150);
}

function editable(row) {
  const value = structuredClone(row);
  for (const k of ['entity_id', 'schema_version', 'created_at', 'updated_at']) delete value[k];
  return value;
}
function locate(rows, id, what) {
  const row = rows.find((r) => r.id === id);
  if (!row) throw Error('Choose an existing ' + what + '.');
  return row;
}
function rangeValue(value, name, min, max, integer = false) {
  if (
    value === '' ||
    !Number.isFinite(Number(value)) ||
    (integer && !Number.isInteger(Number(value))) ||
    value < min ||
    value > max
  )
    throw Error(name + ' must be between ' + min + ' and ' + max + '.');
  return Number(value);
}
function deskInputEvent(ui, el, commit) {
  if (fixtureWorkspaceInput(ui, el, commit)) return true;
  const key = el.dataset.desk;
  if (!key) return false;
  const v = el.value;
  if (key === 'fixtureFilter' || key === 'groupFilter' || key === 'presetFilter') {
    ui.desk[key] = v;
    ui.render();
    return true;
  }
  if (key.startsWith('motion')) {
    if (key === 'motionTemplate') {
      if (!commit) return true;
      if (v !== 'Stored effect') ui.desk.setMotionTemplate(v);
    } else ui.desk[key] = v;
    ui.desk.changed = true;
    const stopped = ui.simOrigin === 'desk';
    ui.haltSim();
    if (el.tagName === 'SELECT') {
      if (commit) ui.render();
    } else {
      prepareTimeline(ui);
      refreshTimeline(ui);
      if (stopped) ui.shadowRoot.querySelector('.desk-register').outerHTML = fixtureWorkspace(ui);
    }
    return true;
  }
  if (key === 'placeId' || key === 'execPage' || key === 'placeX' || key === 'placeY') ui[key] = v;
  else if (key.startsWith('exec')) {
    const prop = { execName: 'name', execNum: 'number', execOccasion: 'page', execEffect: 'effect_id' }[
      key
    ];
    if (key === 'execNum' && !v) delete ui.execDraft[prop];
    else ui.execDraft[prop] = key === 'execNum' ? Number(v) : v;
    ui.auxDirty = true;
  } else if (key === 'layoutName' || key === 'layoutNum') {
    if (key === 'layoutNum' && !v) delete ui.layoutDraft.number;
    else ui.layoutDraft[key === 'layoutName' ? 'name' : 'number'] = key === 'layoutName' ? v : Number(v);
    ui.auxDirty = true;
  } else {
    ui.desk[key] = v;
    if (commit && key === 'recallId') ui.desk.recallCue = 0;
    if (commit && ['recordDest', 'recallId', 'recordType'].includes(key))
      ui.desk.destRevision = ui.data.revision;
  }
  if (commit && el.tagName === 'SELECT') ui.render();
  return true;
}
async function store(ui, update) {
  const p = ui.desk,
    d = ui.data;
  let kind = 'effects',
    value,
    revision = d.revision;
  if (update) {
    if (!p.source) throw Error('Recall stored programming first.');
    const saved = locate(d.effects, p.source.id, 'source');
    value = editable(saved);
    revision = p.source.revision;
    if (!['static', 'sequence'].includes(saved.type)) {
      if (
        !window.confirm(
          'Update the step effect “' + saved.name + '” with the current pattern, targets and timing?',
        )
      )
        return;
      value = { ...p.motionEffect(d, saved.name), id: saved.id, number: saved.number };
    } else {
      if (
        !window.confirm(
          'Update ' +
            saved.name +
            (saved.type === 'sequence' ? ' · cue ' + (p.source.index + 1) : '') +
            ' with this fixed per-fixture look?',
        )
      )
        return;
      const old = value.steps[p.source.index];
      if (!old) throw Error('The stored cue changed. Recall it again.');
      const meta = Object.fromEntries(
        ['name', 'number', 'fade', 'hold'].filter((k) => old[k] != null).map((k) => [k, old[k]]),
      );
      value.steps[p.source.index] = { ...meta, fixture_values: p.values() };
      if (saved.type === 'static') {
        value.fixture_ids = p.ids();
        delete value.group_id;
      } else {
        const targets = targetRows(saved, d).map((f) => f.id);
        if (p.ids().some((id) => !targets.includes(id)) && value.group_id)
          throw Error('Add the fixtures to the linked sequence group before updating the cue.');
        if (!value.group_id) value.fixture_ids = [...new Set([...targets, ...p.ids()])];
      }
    }
  } else {
    const type = p.recordType,
      name = p.recordName.trim();
    if (type !== 'existing_preset' && !name) throw Error('Enter an object or cue name.');
    if (type === 'effect') value = p.motionEffect(d, name);
    if (type === 'static') value = p.asEffect(name);
    if (type === 'group') {
      if (!p.selected.length) throw Error('Select fixtures for this group.');
      kind = 'groups';
      value = { name, fixture_ids: [...p.selected] };
    }
    if (type === 'preset' || type === 'existing_preset') {
      kind = 'presets';
      value = { name, values: p.asPreset() };
      if (type === 'existing_preset') {
        const dst = locate(d.presets, p.recordDest, 'destination preset');
        if (!window.confirm('Replace programmed attributes in preset ' + dst.name + '?')) return;
        value = { ...editable(dst), values: value.values };
        revision = p.destRevision ?? revision;
      }
    }
    if (type === 'sequence') {
      value = { ...p.asEffect(name), type: 'sequence', progression: 'manual', repeat: 1 };
      value.steps[0].name = p.firstCue || 'Cue 1';
      value.steps[0].number = 1;
    }
    if (type === 'cue') {
      const seq = locate(
        d.effects.filter((o) => o.type === 'sequence'),
        p.recordDest,
        'sequence',
      );
      value = editable(seq);
      revision = p.destRevision ?? revision;
      const targets = targetRows(seq, d).map((f) => f.id);
      if (value.group_id && p.ids().some((id) => !targets.includes(id)))
        throw Error('This cue includes fixtures outside the linked target group.');
      if (!value.group_id) value.fixture_ids = [...new Set([...targets, ...p.ids()])];
      value.steps.push({
        name,
        number: Math.max(0, ...value.steps.map((s, i) => s.number ?? i + 1)) + 1,
        fixture_values: p.values(),
      });
    }
  }
  if (!value) throw Error('Select a recording destination.');
  if (kind === 'effects' && !['static', 'sequence'].includes(value.type))
    await ui.api('control', { action: 'simulate', effect: value });
  const saved = await ui.mutate(kind, 'save', value, revision);
  if (kind === 'effects') {
    p.source = {
      id: saved.id,
      index: update ? p.source.index : p.recordType === 'cue' ? value.steps.length - 1 : 0,
      revision: saved.revision,
    };
    p.recallId = saved.id;
    p.recallCue = p.source.index;
  }
  p.destRevision = saved.revision;
  p.changed = false;
  ui.notice = 'Stored ' + value.name + '.';
  ui.render();
}
function position(ui, x, y) {
  if (!ui.placeId) throw Error('Select the fixture to position.');
  const pos = [rangeValue(x, 'Column', 0, 31, true), rangeValue(y, 'Row', 0, 31, true)];
  const previous = ui.layoutDraft.positions[ui.placeId];
  for (const [id, p] of Object.entries(ui.layoutDraft.positions)) {
    if (id !== ui.placeId && p[0] === pos[0] && p[1] === pos[1]) {
      if (!previous) throw Error('Choose an empty cell for this fixture.');
      ui.layoutDraft.positions[id] = previous;
      break;
    }
  }
  ui.layoutDraft.positions[ui.placeId] = pos;
  ui.placeX = pos[0] + 1;
  ui.placeY = pos[1] + 1;
  ui.auxDirty = true;
}
async function deskAction(ui, action, id) {
  const p = ui.desk,
    d = ui.data;
  if (fixtureWorkspaceAction(ui, action, id)) return;
  if (action === 'jump') {
    const bank = ui.shadowRoot.querySelector('.' + CSS.escape(id));
    bank?.querySelector('h3')?.focus({ preventScroll: true });
    bank?.scrollIntoView({ block: 'start' });
    return;
  }
  if (
    [
      'fixture',
      'group',
      'preset',
      'all',
      'odd',
      'even',
      'invert',
      'previous',
      'next',
      'area',
      'patch',
      'reverse',
      'clear-selection',
      'clear-values',
    ].includes(action)
  )
    ui.haltSim();
  if (action === 'fixture') p.toggle(id);
  else if (action === 'group') {
    const g = locate(d.groups, id, 'group');
    p.select(g.fixture_ids, g.id);
  } else if (action === 'preset') p.apply(locate(d.presets, id, 'preset').values);
  else if (['all', 'odd', 'even', 'invert', 'previous', 'next', 'area', 'patch'].includes(action))
    p.selectTool(action, d.fixtures);
  else if (action === 'reverse') {
    p.selected.reverse();
    p.order.reverse();
    p.group = null;
  } else if (action === 'clear-selection') p.selected = [];
  else if (action === 'clear-values') p.clearValues();
  else if (action === 'clear') {
    if (
      p.changed &&
      !window.confirm('Clear all temporary programmer values? Stored programming stays available.')
    )
      return;
    if (ui.deskLive) await ui.control('stop', { playback_id: ui.deskLive });
    ui.deskLive = null;
    ui.haltSim();
    const recallId = p.recallId;
    p.clear();
    p.recallId = recallId;
    p.recordName = '';
  } else if (action === 'store' || action === 'update') return store(ui, action === 'update');
  else if (action === 'recall') {
    const row = locate(d.effects, p.recallId, 'stored look or sequence');
    if (p.changed && !window.confirm('Replace the temporary programmer with the stored values?')) return;
    ui.haltSim();
    if (['static', 'sequence'].includes(row.type))
      p.recall(row, row.type === 'static' ? 0 : Number(p.recallCue) || 0, d);
    else {
      const plan = await ui.api('control', { action: 'simulate', effect_id: row.id });
      p.recallMotion(row, d, plan);
    }
  } else if (action === 'assign-executor') {
    const row = locate(d.effects, p.recallId, 'stored programming');
    if (!(await ui.abandon())) return;
    ui.view = 'Playbacks';
    ui.execDraft = { name: row.name, effect_id: row.id, page: ui.execPage || 'Main' };
    ui.auxRevision = d.revision;
    ui.auxDirty = true;
  } else if (action === 'include') {
    ui.view = 'Programmer';
    p.recallId = id;
    p.recallCue = 0;
    ui.notice = 'Choose the cue to recall.';
  } else if (action === 'simulate-look' || action === 'simulate-motion') {
    const effect =
      action === 'simulate-look' ? p.asEffect(p.recordName || 'Programmer look') : p.motionEffect(d);
    await ui.simulate(effect, 'desk');
    return;
  } else if (action === 'guided' || action === 'sequence-new') {
    const effect =
      action === 'sequence-new'
        ? { ...draftEffect('Bedtime fade'), name: 'New sequence', progression: 'manual' }
        : p.motionEffect(d);
    ui.haltSim();
    ui.begin('effects', effect, false, action === 'guided');
    if (action === 'sequence-new') {
      ui.dirty = true;
      ui.render();
    }
    return;
  } else if (action === 'live' || action === 'reapply') {
    const effect = p.asEffect(),
      epoch = ui.stopEpoch,
      gen = ui.generation;
    const plan = await ui.api('control', { action: 'simulate', effect });
    const mode = ui.hasAttribute('demo') ? 'simulated' : 'real';
    const targets = new Set(plan.fixture_ids);
    const available = d.fixtures.filter((f) => targets.has(f.id) && f.available).length;
    const coverage = available === targets.size ? '' : ' (' + available + ' currently available)';
    if (
      epoch !== ui.stopEpoch ||
      !window.confirm(
        [
          'Start Live Preview on ' +
            plan.fixture_ids.length +
            ' ' +
            mode +
            ' fixtures' +
            coverage +
            '? The snapshot expires after ' +
            d.settings.preview_timeout +
            ' seconds.',
          ...plan.warnings,
        ].join('\n'),
      )
    )
      return;
    if (action === 'reapply') {
      if (!ui.deskLive) throw Error('The preview lease has ended. Start a new preview.');
      await ui.control('stop', { playback_id: ui.deskLive });
      ui.deskLive = null;
      if (epoch !== ui.stopEpoch || gen !== ui.generation || !ui.isConnected) return;
    }
    const result = await ui.control('preview', { effect });
    if (gen !== ui.generation || !ui.isConnected || epoch !== ui.stopEpoch) {
      await ui.api('control', { action: 'stop', playback_id: result.playback_id });
      return;
    }
    ui.deskLive = result.playback_id;
  } else if (action === 'release') {
    ui.stopEpoch = (ui.stopEpoch || 0) + 1;
    if (ui.deskLive) await ui.control('stop', { playback_id: ui.deskLive });
    ui.deskLive = null;
  } else if (action === 'lib-tab') {
    ui.libraryTab = id;
    ui.search = '';
  } else if (action === 'layout-new' || action === 'layout-edit') {
    const width = Math.max(3, Math.ceil(Math.sqrt(d.fixtures.length)));
    ui.layoutDraft =
      action === 'layout-edit'
        ? editable(locate(d.layouts, id, 'layout'))
        : {
            name: '',
            positions: Object.fromEntries(
              d.fixtures.map((f, i) => [f.id, [i % width, Math.floor(i / width)]]),
            ),
          };
    ui.auxRevision = d.revision;
    ui.auxDirty = action === 'layout-new';
    ui.placeId = '';
  } else if (action === 'place-select') {
    ui.placeId = id;
    [ui.placeX, ui.placeY] = ui.layoutDraft.positions[id].map((v) => v + 1);
  } else if (action === 'place-at') {
    position(ui, ...id.split(',').map(Number));
  } else if (action === 'place') {
    position(ui, Number(ui.placeX ?? 1) - 1, Number(ui.placeY ?? 1) - 1);
  } else if (action === 'place-remove') {
    if (ui.placeId) {
      delete ui.layoutDraft.positions[ui.placeId];
      ui.auxDirty = true;
    }
  } else if (action === 'layout-save' || action === 'exec-save') {
    const isLayout = action === 'layout-save',
      value = isLayout ? ui.layoutDraft : ui.execDraft;
    if (!value.name?.trim()) throw Error('Enter a name.');
    if (isLayout && !Object.keys(value.positions).length) throw Error('Position a fixture first.');
    if (!isLayout && (!value.page?.trim() || !value.effect_id))
      throw Error('Choose an effect and name the playback page.');
    await ui.mutate(isLayout ? 'layouts' : 'executors', 'save', value, ui.auxRevision);
    if (!isLayout) ui.execPage = value.page;
    ui.execDraft = null;
    ui.layoutDraft = null;
    ui.auxDirty = false;
  } else if (action === 'layout-delete' || action === 'exec-delete') {
    const isLayout = action === 'layout-delete',
      row = isLayout ? ui.layoutDraft : ui.execDraft;
    if (!window.confirm('Delete ' + row.name + '?')) return;
    await ui.mutate(isLayout ? 'layouts' : 'executors', 'delete', { id: row.id }, ui.auxRevision);
    ui.execDraft = null;
    ui.layoutDraft = null;
    ui.auxDirty = false;
  } else if (action === 'layout-close' || action === 'exec-close') {
    if (ui.auxDirty && !window.confirm('Discard unsaved assignment or layout changes?')) return;
    ui.execDraft = null;
    ui.layoutDraft = null;
    ui.auxDirty = false;
  } else if (action === 'exec-new' || action === 'exec-edit') {
    ui.execDraft =
      action === 'exec-edit'
        ? editable(locate(d.executors, id, 'executor'))
        : { name: '', effect_id: id || '', page: ui.execPage || 'Christmas' };
    ui.auxRevision = d.revision;
    ui.auxDirty = action === 'exec-new';
  } else if (action === 'go') {
    const epoch = ui.stopEpoch,
      gen = ui.generation;
    const run = d.playbacks.find((r) => r.id === id);
    if (!run) {
      const plan = await ui.api('control', { action: 'simulate', effect_id: id });
      if (
        !window.confirm(
          [
            'Start cue 1 on ' +
              plan.fixture_ids.length +
              (ui.hasAttribute('demo') ? ' simulated' : ' real') +
              ' fixtures?',
            ...plan.warnings,
          ].join('\n'),
        )
      )
        return;
    }
    if (gen === ui.generation && epoch === ui.stopEpoch && ui.isConnected)
      await ui.control('go', { effect_id: id });
  } else if (action === 'restore') {
    const targets = ui.targetNames(d.playbacks);
    if (
      !window.confirm(
        'Stop active GrandHA output and restore eligible fixtures to their captured states?\n\n' +
          (targets ? 'Last reported targets: ' + targets : 'No active fixtures were reported.'),
      )
    )
      return;
    ui.stopEpoch = (ui.stopEpoch || 0) + 1;
    await ui.control('restore_normal');
    ui.deskLive = null;
    ui.liveId = null;
  }
  if (
    [
      'fixture',
      'group',
      'preset',
      'all',
      'odd',
      'even',
      'invert',
      'previous',
      'next',
      'area',
      'patch',
      'recall',
      'layout-use',
    ].includes(action)
  )
    p.readSelection();
  ui.render();
}


const feedbackForms = {
  feature_request: {
    name: 'Request a Feature',
    title: 'Feature request',
    fields: [
      'Title',
      'Category',
      'Problem or limitation',
      'Proposed functionality',
      'Practical use case',
      'Professional workflow reference (optional)',
      'Importance',
      'Willing to beta test',
      'Related requests checked',
      'Additional information',
    ],
  },
  bug_report: {
    name: 'Report a Bug',
    title: 'Bug report',
    fields: [
      'Title',
      'GrandHA and Home Assistant versions',
      'Installation method',
      'Lighting integration',
      'Expected behaviour',
      'Actual behaviour',
      'Steps to reproduce',
      'Reproducibility',
      'Physical lighting affected',
      'Sanitised observations or logs (optional)',
    ],
  },
  beta_feedback: {
    name: 'Beta Tester Feedback',
    title: 'Beta tester feedback',
    fields: [
      'GrandHA version',
      'Lighting experience (optional)',
      'Fixtures tested',
      'Workflows attempted',
      'Patching and selection',
      'Programming and recording',
      'Playback reliability',
      'Interface clarity',
      'Unexpected lighting behaviour',
      'Most useful or frustrating functionality',
      'Missing functionality and suggestions',
    ],
  },
  device_compatibility: {
    name: 'Device Compatibility',
    title: 'Device compatibility',
    fields: [
      'Manufacturer and model',
      'Home Assistant integration',
      'Communication protocol',
      'Advertised colour modes',
      'Observed brightness behaviour',
      'Native transition behaviour',
      'Native effects',
      'Timing limitations',
      'GrandHA overrides',
      'Observation method and test version',
    ],
  },
};
const resources = {
  contribute: {
    name: 'Contribute to GrandHA',
    path: 'CONTRIBUTING.md',
    text: 'Lighting experience, fixture testing, documentation, translations and code all help shape GrandHA. Describe the household workflow, expected behaviour and how you tested it. Discuss substantial changes with the maintainers before implementation. Maintainers review contributions and the project owner approves official releases.',
  },
  roadmap: {
    name: 'Development Roadmap',
    path: 'docs/ROADMAP.md',
    text: 'The beta prioritises patch reliability, blind per-fixture programming, reusable objects, cue operation and safe release. Professional usability sessions and physical fixture validation inform the next milestones. Playback masters, advanced tracking and temporary overrides are future work.',
  },
  documentation: {
    name: 'Documentation',
    path: 'docs/USER_GUIDE.md',
    text: 'Open Patch to discover lights and patch individual fixtures. In Programmer, select fixtures or a group, apply attributes and Store a look. Use Effect Timeline to programme and simulate a chase, then store it as a step effect. Assign stored programming to an occasion page in Playbacks. Use the effect switch in Home Assistant automations. Stop All ends GrandHA output. Restore normal lighting requests restoration for the fixtures that GrandHA still controls.',
  },
  release: {
    name: 'Release Notes',
    path: 'CHANGELOG.md',
    text: 'The beta includes a numbered patch, sparse per-fixture looks, ordered groups, linked presets, step effects, cue sequences, layouts and named executor assignments. This release adds public feedback forms, installation packages and matching source. Device support and physical fade timing depend on the underlying Home Assistant integration.',
  },
  about: {
    name: 'About GrandHA',
    path: 'README.md',
    text: 'GrandHA brings lighting programming to domestic fixtures in Home Assistant. It operates locally and sends no telemetry. GrandHA is an independent community project. It has no affiliation with MA Lighting International GmbH or its grandMA product range. The software uses GPL-3.0-only. The provisional GrandHA name and official release identity are covered separately by the branding policy. Official releases and project policies are maintained in the GrandHA repository.',
  },
};
function officialUrl(repository, path) {
  if (!repository) return null;
  let u;
  try {
    u = new URL(repository);
  } catch {
    return null;
  }
  if (
    u.protocol !== 'https:' ||
    u.host !== 'github.com' ||
    u.username ||
    u.password ||
    u.search ||
    u.hash ||
    !/^\/[\w.-]+\/[\w.-]+\/?$/.test(u.pathname)
  )
    return null;
  return u.origin + u.pathname.replace(/\/$/, '') + '/' + path;
}
function environmentInfo(snapshot, demo) {
  const cleanVersion = (v) => {
    const release = typeof v === 'string' ? v.split('+', 1)[0] : '';
    return /^\d{1,4}\.\d{1,2}\.\d{1,3}(?:(?:-(?:alpha|beta|rc)\.?(?:\d+))|(?:(?:b|rc|dev)\d+))?$/.test(
      release,
    )
      ? release
      : 'Unavailable';
  };
  return [
    'GrandHA ' + cleanVersion(snapshot.diagnostics.version),
    'Home Assistant ' +
      (demo ? 'standalone simulator' : cleanVersion(snapshot.diagnostics.home_assistant_version)),
    'Panel ' + panelVersion,
    'Environment: ' + (demo ? 'synthetic fixtures' : 'Home Assistant integration'),
    'Patched fixture count: ' + snapshot.fixtures.length,
    'Available fixture count: ' + snapshot.fixtures.filter((f) => f.available).length,
    'Saved effect and sequence count: ' + snapshot.effects.length,
    'Active playback count: ' + snapshot.playbacks.length,
  ].join('\n');
}
function draftFor(form) {
  return '# ' + form.title + '\n\n' + form.fields.map((f) => '## ' + f + '\n\n').join('\n');
}
function anchor(label, url) {
  return `<a class="help-link" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" href="${e(url)}">${e(label)} ↗</a>`;
}
function community(ui, repo) {
  const current = ui.helpKey,
    form = feedbackForms[current],
    guide = resources[current];
  const destination = form
    ? officialUrl(repo, 'issues/new?template=' + current + '.yml')
    : guide
      ? officialUrl(repo, 'blob/main/' + guide.path)
      : null;
  const security = officialUrl(repo, 'blob/main/SECURITY.md');
  const environment = environmentInfo(ui.data, ui.hasAttribute('demo'));
  return `<section class="community"><div class="section-head"><h3>Help &amp; Community</h3></div><div class="actions help-actions">${Object.entries(
    { ...feedbackForms, ...resources },
  )
    .map(([k, v]) => btn(v.name, 'help-open', k, k === current ? 'picked' : ''))
    .join('')}</div>
  ${
    form
      ? `<section><h4>${e(form.title)}</h4><p class="caption">Review this draft privately. Reports submitted to the public issue tracker are visible to everyone. Remove credentials, addresses, identities and household details before sharing. Use private reporting for security concerns.</p>${security ? anchor('Security reporting policy', security) : ''}${destination ? anchor('Open GitHub Issue Form', destination) : '<p class="caption">This build has no configured issue tracker. Copy or download your draft locally.</p>'}
  <label class="field"><span>Feedback draft</span><textarea data-help-draft rows="8" maxlength="24000">${e(ui.helpDrafts[current] ?? draftFor(form))}</textarea></label><div class="actions">${btn('Copy draft', 'help-copy-draft')}${btn('Download draft', 'help-download')}</div></section>`
      : guide
        ? `<section><h4>${e(guide.name)}</h4><p>${e(guide.text)}</p>${destination ? anchor('Open project document', destination) : `<small>Included in the GrandHA source repository · ${e(guide.path)}</small>`}</section>`
        : ''
  }
  <details class="help-environment" ${ui.envOpen ? 'open' : ''} data-disclosure="environment"><summary>Environment information</summary><p class="caption">Review the version information and counts below before copying.</p><pre>${e(environment)}</pre>${btn('Copy Environment Information', 'help-copy-env')}</details></section>`;
}
async function communityAction(ui, action, id) {
  if (action === 'section') {
    ui.settingsTab = id;
    ui.render();
    return;
  }
  if (action === 'open') {
    ui.helpKey = id;
    ui.render();
    return;
  }
  const form = feedbackForms[ui.helpKey],
    content =
      action === 'copy-env'
        ? ui.shadowRoot.querySelector('.help-environment pre').textContent
        : (ui.helpDrafts[ui.helpKey] ?? draftFor(form));
  if (action === 'download') {
    const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown' })),
      link = document.createElement('a');
    link.download = 'grandha-' + ui.helpKey + '.md';
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(content);
      ui.notice = 'Copied the reviewed text.';
      ui.render();
      return;
    } catch {
      /* Local HA may lack clipboard permission. */
    }
  }
  const source =
    action === 'copy-env'
      ? ui.shadowRoot.querySelector('.help-environment pre')
      : ui.shadowRoot.querySelector('[data-help-draft]');
  if (source?.select) {
    source.focus();
    source.select();
  } else if (source) {
    const range = document.createRange();
    range.selectNodeContents(source);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
  ui.notice = 'Copy the selected text using your browser’s Copy command.';
  const feedback = ui.shadowRoot.querySelector('[role="status"]');
  feedback.hidden = false;
  feedback.textContent = ui.notice;
}


class GrandHAPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.view = 'Overview';
    this.desk = new Programmer();
    this.helpDrafts = {};
    this.libraryTab = 'Effects';
    this.resetFilters();
    this.sort = 'name';
    this.stepIndex = 0;
    this.inspectorOpen = true;
    this.selectionOpen = true;
    this.onNavigate = (event) => {
      if (
        (this.dirty || this.desk.changed || this.auxDirty) &&
        event.cancelable &&
        event.destination?.sameDocument &&
        new URL(event.destination.url).pathname !== location.pathname &&
        !window.confirm('Discard your unsaved changes?')
      )
        event.preventDefault();
    };
    this.beforeUnload = (event) => {
      if (this.dirty || this.settingsDraft || this.desk.changed || this.auxDirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    this.reconnect = () => this.reload().catch((err) => this.fail(err));
    this.disconnect = () => {
      this.error = 'Disconnected from Home Assistant. Reconnecting…';
      this.offline = true;
      this.render();
    };
    this.shadowRoot.addEventListener('click', (event) => {
      const b = event.target.closest('[data-act]');
      if (b && !b.disabled) this.run(b.dataset.act, b.dataset.id);
    });
    this.shadowRoot.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.mobileNav) {
        this.mobileNav = false;
        this.render();
        this.shadowRoot.querySelector('[data-act="menu"]').focus();
      }
    });
    this.shadowRoot.addEventListener('input', (ev) => {
      try {
        this.input(ev.target, false);
      } catch (err) {
        this.fail(err);
      }
    });
    this.shadowRoot.addEventListener('change', (ev) => {
      try {
        this.input(ev.target, true);
      } catch (err) {
        this.fail(err);
      }
    });
    this.shadowRoot.addEventListener(
      'toggle',
      (ev) => {
        if (ev.target.dataset.disclosure === 'environment') this.envOpen = ev.target.open;
        if (ev.target.dataset.disclosure === 'inspector') this.inspectorOpen = ev.target.open;
        if (ev.target.dataset.disclosure === 'selection') this.selectionOpen = ev.target.open;
        if (ev.target.dataset.disclosure === 'timeline-warnings')
          this.timelineWarningsOpen = ev.target.open;
        if (ev.target.dataset.disclosure === 'effect-meta') this.effectMetaOpen = ev.target.open;
      },
      true,
    );
    this.shadowRoot.addEventListener('dragstart', (ev) => {
      const tile = ev.target.closest('[data-place]');
      if (tile) {
        this.placeId = tile.dataset.place;
        ev.dataTransfer.setData('text/plain', tile.dataset.place);
      }
    });
    this.shadowRoot.addEventListener('dragover', (ev) => {
      if (this.layoutDraft && ev.target.closest('[data-cell]')) ev.preventDefault();
    });
    this.shadowRoot.addEventListener('drop', (ev) => {
      const cell = ev.target.closest('[data-cell]');
      if (this.layoutDraft && cell && ev.dataTransfer.getData('text/plain') === this.placeId) {
        ev.preventDefault();
        this.run('desk-place-at', cell.dataset.cell);
      }
    });
    this.shadowRoot.addEventListener('dragstart', (ev) => {
      const li = ev.target.closest('[data-order]');
      if (li) {
        ev.dataTransfer.setData('text/plain', li.dataset.order);
        this.dragIndex = Number(li.dataset.order);
      }
    });
    this.shadowRoot.addEventListener('dragover', (ev) => {
      if (this.dragIndex != null && ev.target.closest('[data-order]')) ev.preventDefault();
    });
    this.shadowRoot.addEventListener('drop', (ev) => {
      const li = ev.target.closest('[data-order]');
      if (li && this.dragIndex != null) {
        ev.preventDefault();
        shiftItem(this.draft.fixture_ids, this.dragIndex, Number(li.dataset.order) - this.dragIndex);
        this.mark();
        this.render();
      }
      this.dragIndex = null;
    });
    this.shadowRoot.addEventListener('dragend', () => {
      this.dragIndex = null;
    });
  }
  resetFilters() {
    this.search = '';
    this.area = '';
    this.cap = '';
    this.platform = '';
    this.selectionArea = '';
    this.selectionCap = '';
    this.selectionSearch = '';
  }
  set hass(hass) {
    const changed = this._hass?.connection !== hass.connection;
    this._hass = hass;
    if (typeof hass.themes?.darkMode === 'boolean')
      this.style.colorScheme = hass.themes.darkMode ? 'dark' : 'light';
    if (changed && this.isConnected) this.connect();
  }
  connectedCallback() {
    this.inspectorOpen = window.innerWidth > 1000;
    window.addEventListener('beforeunload', this.beforeUnload);
    window.navigation?.addEventListener('navigate', this.onNavigate);
    this.render();
    if (this._hass) this.connect();
  }
  disconnectedCallback() {
    this.generation = (this.generation || 0) + 1;
    window.removeEventListener('beforeunload', this.beforeUnload);
    window.navigation?.removeEventListener('navigate', this.onNavigate);
    this.detach();
    this.haltSim();
    if (this.deskLive) {
      this.api('control', { action: 'stop', playback_id: this.deskLive }).catch(() => {});
      this.deskLive = null;
    }
    if (this.liveId) {
      this.api('control', { action: 'stop', playback_id: this.liveId }).catch(() => {});
      this.liveId = null;
    }
  }
  detach() {
    this.unsub?.().catch?.(() => {});
    this.unsub = null;
    this.boundConnection?.removeEventListener?.('ready', this.reconnect);
    this.boundConnection?.removeEventListener?.('disconnected', this.disconnect);
    this.boundConnection = null;
    clearTimeout(this.invalidateTimer);
    clearInterval(this.playTimer);
    this.playTimer = null;
  }
  async connect() {
    this.detach();
    const gen = (this.generation = (this.generation || 0) + 1);
    const c = (this.boundConnection = this._hass.connection);
    c?.addEventListener?.('ready', this.reconnect);
    c?.addEventListener?.('disconnected', this.disconnect);
    try {
      const un = await c.subscribeMessage(
        (event) => {
          if (gen !== this.generation) return;
          if (event.kind === 'unloaded') {
            this.error = 'GrandHA has been unloaded. Reload the integration, then reconnect.';
            this.offline = true;
            this.render();
            return;
          }
          clearTimeout(this.invalidateTimer);
          this.invalidateTimer = setTimeout(() => this.reload().catch((err) => this.fail(err)), 160);
        },
        { type: 'lighting_studio/subscribe' },
      );
      if (gen !== this.generation) {
        await un();
        return;
      }
      this.unsub = un;
      await this.reload();
    } catch (err) {
      if (gen === this.generation) {
        this.offline = true;
        this.fail(err);
      }
    }
  }
  async api(command, data = {}) {
    if (!this._hass) throw Error('Home Assistant connection is unavailable.');
    return await this._hass.callWS({ type: 'lighting_studio/' + command, ...data });
  }
  async reload(force = false) {
    const serial = (this.fetchSerial = (this.fetchSerial || 0) + 1);
    const gen = this.generation;
    let data;
    try {
      data = await this.api('bootstrap');
    } catch (err) {
      if (serial !== this.fetchSerial || gen !== this.generation || !this.isConnected) return;
      this.offline = true;
      throw err;
    }
    if (serial !== this.fetchSerial || gen !== this.generation || !this.isConnected) return;
    if (data.api_version !== 1)
      throw Error('This panel needs API version 1. Reload Home Assistant and refresh the browser.');
    const wasOffline = this.offline;
    this.offline = false;
    if (wasOffline) {
      this.error = '';
      this.timelineKey = null;
    }
    this.data = data;
    const expired = this.liveId && !data.playbacks.some((p) => p.id === this.liveId);
    if (expired) this.liveId = null;
    if (this.deskLive && !data.playbacks.some((p) => p.id === this.deskLive)) this.deskLive = null;
    if (this.view === 'Playbacks' && data.playbacks.length && !this.playTimer)
      this.playTimer = setInterval(() => this.reload().catch((err) => this.fail(err)), 2000);
    if (this.view !== 'Playbacks' || !data.playbacks.length) {
      clearInterval(this.playTimer);
      this.playTimer = null;
    }
    const reviewingHelp = this.view === 'Settings' && this.settingsTab === 'community';
    const adjusting = this.shadowRoot.querySelector('input[type="range"]:active');
    if (
      (!this.draft && !this.settingsDraft && !reviewingHelp && !adjusting) ||
      force ||
      wasOffline ||
      expired
    )
      this.render();
    else this.updateStatus();
  }
  fail(err) {
    this.error = err?.message || String(err);
    this.conflict = err?.code === 'revision_conflict' || this.error.includes('library changed');
    this.render();
  }
  updateStatus() {
    const badge = this.shadowRoot.querySelector('[data-active]');
    if (badge) badge.textContent = this.data.playbacks.length + ' active';
    const foot = this.shadowRoot.querySelector('[data-foot-active]');
    if (foot) foot.textContent = this.data.playbacks.length + ' playbacks';
    const live = this.shadowRoot.querySelector('[data-live-banner]');
    if (live) {
      live.hidden = !this.data.playbacks.some((p) => p.preview);
      live.querySelector('[data-preview-targets]').textContent = this.targetNames(
        this.data.playbacks.filter((run) => run.preview),
      );
    }
  }
  targetNames(runs) {
    const ids = new Set(runs.flatMap((run) => run.fixture_ids));
    const names = new Map((this.data?.fixtures || []).map((fixture) => [fixture.id, fixture.name]));
    return [...ids].map((id) => names.get(id) || id).join(', ');
  }
  render() {
    const demo = this.hasAttribute('demo');
    const programmer = this.view === 'Programmer';
    const icons = ['◫', '▦', '≋', '⊞', '☷', '▷', '◈', '⚙'];
    const d = this.data;
    const key = this.view + ' / ' + (this.kind || '') + ' / ' + (this.draft?.id || '');
    const sameView = key === this.displayKey;
    this.displayKey = key;
    const focus = this.shadowRoot.activeElement;
    const identity = focus?.getAttributeNames().filter((a) => a.startsWith('data-')) || [];
    const selector = identity.length
      ? focus.tagName +
        identity.map((a) => '[' + a + '="' + CSS.escape(focus.getAttribute(a)) + '"]').join('')
      : null;
    const caret = focus?.selectionStart;
    const scroll = this.shadowRoot.querySelector('main')?.scrollTop || 0;
    const deskScroll = new Map(
      [...this.shadowRoot.querySelectorAll('[data-desk-scroll]')].map((el) => [
        el.dataset.deskScroll,
        [el.scrollLeft, el.scrollTop],
      ]),
    );
    if (d && programmer && !this.draft) prepareTimeline(this);
    let page = '';
    if (!d)
      page = `<div class="loading">${this.error ? 'Connection unavailable' : 'Connecting to GrandHA…'}</div>`;
    else if (this.draft) page = editView(this);
    else {
      const pages = {
        Overview: overview,
        Patch: patch,
        Programmer: deskView,
        Layouts: layoutView,
        Sequences: sequenceView,
        Library: objectLibrary,
        Playbacks: executorView,
        Settings: () =>
          '<div class="tabs">' +
          btn(
            'Engine & diagnostics',
            'help-section',
            'engine',
            this.settingsTab === 'community' ? '' : 'picked',
          ) +
          btn(
            'Help & Community',
            'help-section',
            'community',
            this.settingsTab === 'community' ? 'picked' : '',
          ) +
          '</div>' +
          (this.settingsTab === 'community' ? community(this, officialRepository) : settings(this)),
      };
      page = `<article class="page">${pages[this.view](this)}</article>`;
    }
    const nav = `<nav id="workspaces" aria-label="Workspace" class="${this.mobileNav ? 'show' : ''}"><div class="nav-head">Workspace</div>${!demo ? '<button class="mobile-home" data-act="ha-menu">Home Assistant menu</button>' : ''}${views.map((v, i) => `<button data-act="nav" data-id="${v}" ${this.view === v ? 'aria-current="page"' : ''}>${programmer ? '' : `<span aria-hidden="true">${icons[i]}</span>`}${v}</button>`).join('')}</nav>`;
    this.shadowRoot.innerHTML = `<style>${panelStyles}</style><div class="shell${programmer ? ' programmer-workspace' : ''}">
    <header class="mast"><button class="mobile-menu" aria-label="Toggle navigation" aria-controls="workspaces" data-act="menu" aria-expanded="${!!this.mobileNav}">☰</button>
    ${!demo ? '<button data-act="ha-menu" class="ha-menu" aria-label="Open Home Assistant menu">☰</button>' : ''}
    <div class="brand"><i aria-hidden="true"><b></b><b></b><b></b><b></b></i>GrandHA${demo ? '<small class="demo-short">Demo</small>' : ''}</div><span class="environment">${demo ? 'Demo simulation' : 'Lighting studio'}</span>
    ${programmer ? nav : ''}<div class="mast-actions"><span class="health" data-connected="${!!d && !this.offline}"><i></i>${this.offline ? 'Disconnected' : d ? 'Engine ' + e(d.diagnostics.health || (d.playbacks.length ? 'active' : 'ready')) : 'Connecting'}</span><span class="active" data-active>${d?.playbacks?.length ?? 0} active</span>${btn('■ Stop All', 'stop-all', '', 'stopall', d ? '' : 'disabled')}</div></header>
    <div class="body">${programmer ? '' : nav}
    <main><div class="banner-error" role="alert" ${this.error ? '' : 'hidden'}>${e(this.error || '')}${this.conflict ? btn('Reload saved version', 'reload-draft') : this.offline || !d ? btn('Retry connection', 'reconnect') : ''}${btn('Dismiss', 'dismiss')}</div>
    <div class="banner-live" data-live-banner ${d?.playbacks?.some((p) => p.preview) ? '' : 'hidden'}><strong>${demo ? 'Simulated live preview active' : 'Live preview controls real fixtures'}</strong><span data-preview-targets>${e(this.targetNames(d?.playbacks.filter((run) => run.preview) || []))}</span>${btn('Open playbacks', 'nav', 'Playbacks')} ${btn('Stop previews', 'stop-previews', '', 'halt')}</div>
    <div role="status" class="notice" ${this.notice ? '' : 'hidden'}>${e(this.notice || '')}</div>${page}</main></div>
    <footer><span class="footer-brand">GRANDHA</span><span>${e(this.view)}</span><span>${this.draft?.fixture_ids?.length ?? (this.draft?.group_id && d ? targetRows(this.draft, d).length : this.desk.selected.length)} selected</span><span data-foot-active>${d?.playbacks?.length ?? 0} playbacks</span></footer></div>`;
    if (d && programmer && !this.draft) mountAttributeControls(this);
    const heading = this.shadowRoot.querySelector('main h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.setAttribute('data-page-heading', '');
    }
    if (sameView) {
      this.shadowRoot.querySelector('main').scrollTop = scroll;
      for (const el of this.shadowRoot.querySelectorAll('[data-desk-scroll]')) {
        const position = deskScroll.get(el.dataset.deskScroll);
        if (position) el.scrollTo(...position);
      }
      const replacement = selector ? this.shadowRoot.querySelector(selector) : null;
      if (replacement && !replacement.disabled) {
        replacement.focus({ preventScroll: true });
        if (caret != null && replacement.setSelectionRange) replacement.setSelectionRange(caret, caret);
      }
    }
    if (this.plan) this.paint();
  }
  haltSim() {
    this.simRequest = (this.simRequest || 0) + 1;
    this.simOrigin = null;
    cancelAnimationFrame(this.animation);
    this.animation = 0;
    this.simPlaying = false;
    this.simTime = 0;
    this.plan = null;
  }
  mark() {
    this.dirty = true;
    this.editVersion = (this.editVersion || 0) + 1;
    this.notice = '';
    this.haltSim();
    const label = this.shadowRoot.querySelector('[data-dirty]');
    if (label) label.textContent = 'Unsaved changes';
    const sim = this.shadowRoot.querySelector('[data-sim-state]');
    if (sim) sim.textContent = 'Changed · simulate again';
    this.shadowRoot.querySelector('.compiled-timing')?.remove();
  }
  setPath(path, value) {
    const parts = path.split('.'),
      key = parts.pop();
    let obj = this.draft || this.settingsDraft;
    for (const p of parts) {
      obj[p] ??= {};
      obj = obj[p];
    }
    if (value === undefined || value === '') delete obj[key];
    else obj[key] = value;
  }
  input(el, commit) {
    if (el.hasAttribute('data-help-draft')) {
      this.helpDrafts[this.helpKey] = el.value;
      return;
    }
    if (attributeInput(this, el, commit) || deskInputEvent(this, el, commit)) return;
    if (el.dataset.filter) {
      if (el.tagName === 'SELECT' && !commit) return;
      this[el.dataset.filter] = el.value;
      this.render();
      return;
    }
    if (!this.draft && this.view !== 'Settings') return;
    if (el.hasAttribute('data-template') && commit && el.value) {
      const original = this.draft;
      this.draft = {
        ...draftEffect(el.value),
        id: original.id,
        ...(original.group_id
          ? { group_id: original.group_id }
          : { fixture_ids: original.fixture_ids || [] }),
      };
      if (this.draft.group_id) delete this.draft.fixture_ids;
      this.stepIndex = 0;
      this.mark();
      this.render();
      return;
    }
    if (el.dataset.member && commit) {
      const ids = this.draft.fixture_ids;
      const id = el.dataset.member;
      if (el.checked && !ids.includes(id)) ids.push(id);
      else if (!el.checked) this.draft.fixture_ids = ids.filter((i) => i !== id);
      this.mark();
      this.render();
      return;
    }
    if (el.dataset.mode && commit) {
      const obj = this.objectAt(el.dataset.mode),
        mode = el.value,
        old = obj[colourKey(obj)];
      for (const k of Object.keys(colours)) delete obj[k];
      if (channels[mode])
        obj[mode] = Array.from({ length: channels[mode] }, (_, i) =>
          Array.isArray(old) ? (old[i] ?? 0) : i < 3 ? 255 : 0,
        );
      else if (mode === 'color_temp_kelvin') obj[mode] = 2700;
      this.mark();
      this.render();
      return;
    }
    const colorPath = el.dataset.color || el.dataset.hex;
    if (colorPath && commit) {
      if (!/^#[a-f0-9]{6}$/i.test(el.value)) throw Error('Enter a six-digit HEX colour beginning with #.');
      const arr = this.objectAt(colorPath);
      arr.splice(
        0,
        3,
        ...el.value
          .slice(1)
          .match(/../g)
          .map((x) => parseInt(x, 16)),
      );
      this.mark();
      this.render();
      return;
    }
    const path = el.dataset.bind;
    if (!path) return;
    if (!this.draft && !this.settingsDraft) {
      this.settingsRevision = this.data.revision;
      this.settingsDraft = structuredClone(this.data.settings);
    }
    const val =
      el.type === 'checkbox' ? el.checked : el.type === 'number' ? numberValue(el.value) : el.value;
    this.setPath(path, val);
    if (this.draft) this.mark();
    if (commit && path.endsWith('.preset_id') && val) {
      const step = this.objectAt(path.substring(0, path.lastIndexOf('.')));
      const values = this.data.presets.find((p) => p.id === val)?.values || {};
      if (colourKey(values) !== 'unchanged') for (const k of Object.keys(colours)) delete step[k];
      for (const k of ['power', 'brightness_pct']) if (k in values) delete step[k];
    }
    if (commit && path === 'phase' && val !== 'none') {
      this.draft.stagger = 0;
      this.draft.distribution = 'sync';
    }
    if (commit && path === 'type') {
      const d = this.draft;
      if (val === 'static') d.steps = d.steps.slice(0, 1);
      if (val === 'sequence') {
        d.distribution = 'sync';
        delete d.phase;
      } else delete d.progression;
      if (['colour_chase', 'intensity_chase', 'pulse'].includes(val) && d.steps.length === 1)
        d.steps.push(structuredClone(d.steps[0]));
      if (val === 'intensity_chase' || val === 'pulse')
        d.steps = d.steps.map((s, i) => ({ brightness_pct: s.brightness_pct ?? (i % 2 ? 75 : 25) }));
      this.stepIndex = 0;
    }
    if (commit && path === 'entity_id' && this.kind === 'fixtures') {
      const prior = this.data.fixtures.find((f) => f.id === this.draft.id);
      if (prior && !prior.orphaned) this.draft.reassign = val !== prior.entity_id;
    }
    if (commit && path === 'group_id') {
      if (val) delete this.draft.fixture_ids;
      else this.draft.fixture_ids = [];
    }
    if (commit && ['repeat', 'max_duration'].includes(path) && val == null) this.setPath(path, null);
    if (commit && (el.tagName === 'SELECT' || el.type === 'checkbox' || /^steps\.|^values\./.test(path)))
      this.render();
  }
  objectAt(path) {
    return path.split('.').reduce((o, k) => o[k], this.draft);
  }
  async abandon() {
    if (
      (this.dirty || this.settingsDraft || this.auxDirty) &&
      !window.confirm('Discard your unsaved changes?')
    )
      return false;
    if (this.deskLive) await this.api('control', { action: 'stop', playback_id: this.deskLive });
    this.deskLive = null;
    this.auxDirty = false;
    this.layoutDraft = null;
    this.execDraft = null;
    if (this.liveId) await this.api('control', { action: 'stop', playback_id: this.liveId });
    this.liveId = null;
    this.closeEditor();
    this.settingsDraft = null;
    this.notice = '';
    this.error = '';
    return true;
  }
  closeEditor() {
    this.haltSim();
    this.draft = null;
    this.kind = null;
    this.programmerEffectEditor = false;
    this.conflict = false;
    this.dirty = false;
  }
  begin(kind, row, dupe = false, programmerEffect = false) {
    this.kind = kind;
    this.programmerEffectEditor = programmerEffect;
    this.draftRevision = this.data.revision;
    this.view = programmerEffect
      ? 'Programmer'
      : kind === 'fixtures'
        ? 'Patch'
        : kind === 'effects' && row?.type === 'sequence'
          ? 'Sequences'
          : 'Library';
    this.libraryTab = { effects: 'Effects', groups: 'Groups', presets: 'Presets' }[kind] || 'Effects';
    this.draft = row
      ? structuredClone(row)
      : kind === 'effects'
        ? draftEffect()
        : kind === 'groups'
          ? { name: '', fixture_ids: [] }
          : { name: '', values: { rgb_color: [255, 0, 0] } };
    // Only editable fields go back to the server.
    for (const key of ['created_at', 'updated_at', 'modified_at', 'schema_version', 'entity_id'])
      if (key !== 'entity_id' || kind !== 'fixtures') delete this.draft[key];
    if (dupe) {
      delete this.draft.id;
      delete this.draft.number;
      this.draft.name += ' copy';
    }
    this.dirty = !row || dupe || programmerEffect;
    this.stepIndex = 0;
    this.selectionOpen = true;
    this.resetFilters();
    this.render();
  }
  async mutate(collection, op, value, revision = this.data.revision) {
    const result = await this.api('mutate', { collection, op, value, revision });
    await this.reload();
    return result;
  }
  async control(action, props = {}) {
    const result = await this.api('control', { action, ...props });
    await this.reload(true);
    return result;
  }
  async simulate(effect = this.draft, origin = 'editor') {
    validatedDraft(effect, 'effects');
    const version = this.editVersion;
    const request = (this.simRequest = (this.simRequest || 0) + 1);
    effect = structuredClone(effect);
    const plan = await this.api('control', { action: 'simulate', effect });
    if (
      request !== this.simRequest ||
      version !== this.editVersion ||
      (origin === 'desk' ? this.view !== 'Programmer' || this.draft : !this.draft)
    )
      return;
    this.haltSim();
    this.plan = plan;
    this.simOrigin = origin;
    const fixtures = new Map(this.data.fixtures.map((f) => [f.id, f]));
    this.previewFixtures = plan.fixture_ids.map((id) => structuredClone(fixtures.get(id)));
    this.previewDefinition = structuredClone(effect);
    this.simTime = 0;
    this.simCue = 0;
    this.manualCycle = 0;
    this.manualTotal = 0;
    this.simCompleted = false;
    this.simPlaying = true;
    this.simStart = performance.now();
    this.render();
    this.tickSim();
  }
  paint() {
    if (!this.plan) return;
    const clock = this.simTime + (this.simPlaying ? (performance.now() - this.simStart) / 1000 : 0);
    const cue = this.plan.progression === 'manual' ? this.plan.frames[this.simCue || 0] : null;
    const elapsed = cue
      ? this.manualCycle * this.plan.cycle_duration +
        cue.at +
        Math.min(clock, Math.max(0, cue.duration - 0.00001))
      : clock;
    const samplePlan = cue ? { ...this.plan, max_duration: null } : this.plan;
    const sampleDefinition = cue
      ? { ...this.previewDefinition, repeat: null, max_duration: null }
      : this.previewDefinition;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const samples = new Map();
    for (const [i, id] of this.plan.fixture_ids.entries()) {
      if (this.previewFixtures[i])
        samples.set(
          id,
          fixtureSample(samplePlan, i, elapsed, this.previewFixtures[i], sampleDefinition, reduced),
        );
    }
    if (this.simOrigin === 'desk') paintFixtureWorkspace(this.shadowRoot, samples);
    this.shadowRoot.querySelectorAll('[data-tile]').forEach((el, i) => {
      const sample = samples.get(this.plan.fixture_ids[i]);
      if (!sample) return;
      const emitter = el.querySelector('.tile-emitter');
      emitter.style.backgroundColor = sample.color;
      emitter.style.opacity = sample.on ? Math.max(0.04, sample.brightness / 100) : 0.03;
      el.querySelector('[data-pct]').textContent = sample.on ? sample.brightness + '%' : 'Off';
    });
    const reachedLimit = cue
      ? this.plan.max_duration != null && this.manualTotal + clock >= this.plan.max_duration
      : samples.values().next().value?.done;
    if (reachedLimit && this.simPlaying) {
      this.simCompleted = true;
      this.simPlaying = false;
      this.simTime = clock;
      this.render();
      return;
    }
    const status = this.shadowRoot.querySelector('[data-sim-state]');
    const track = this.shadowRoot.querySelector('.compiled-timing ol');
    const cycle = this.plan.cycle_duration;
    const position = cycle > 0 ? elapsed % cycle : 0;
    const frame = cue ?? this.plan.frames.findLast((f) => f.at <= position);
    const lanes = this.shadowRoot.querySelector('.timing-sheet');
    if (lanes && cycle > 0) lanes.style.setProperty('--playhead', (100 * position) / cycle + '%');
    if (track && cycle > 0) track.style.setProperty('--position', (100 * position) / cycle + '%');
    if (status)
      status.textContent =
        (this.simCompleted ? 'Complete' : this.simPlaying ? 'Running' : 'Paused') +
        ' · Step ' +
        (frame?.step ?? 1) +
        ' · ' +
        Math.floor(cue ? this.manualTotal + clock : elapsed) +
        ' s';
  }
  tickSim() {
    if (!this.lastPaint || performance.now() - this.lastPaint >= 100) {
      this.paint();
      this.lastPaint = performance.now();
    }
    if (this.simPlaying) this.animation = requestAnimationFrame(() => this.tickSim());
  }
  async run(action, id) {
    // Emergency stop remains available while an unrelated request is pending.
    if (
      this.busy &&
      !['stop-all', 'stop-live', 'stop-previews', 'stop-id', 'desk-release', 'desk-restore'].includes(
        action,
      )
    )
      return;
    const token = Symbol();
    this.busy = token;
    try {
      this.error = '';
      await this.act(action, id);
    } catch (err) {
      this.fail(err);
    } finally {
      if (this.busy === token) this.busy = null;
    }
  }
  async act(action, id) {
    if (['desk-colour', 'desk-power', 'desk-intensity'].includes(action)) this.haltSim();
    if (attributeAction(this, action)) return;
    if (action.startsWith('help-')) return communityAction(this, action.slice(5), id);
    if (action.startsWith('desk-')) return deskAction(this, action.slice(5), id);
    const d = this.draft,
      data = this.data;
    if (action === 'menu') {
      this.mobileNav = !this.mobileNav;
      this.render();
      return;
    }
    if (action === 'ha-menu') {
      this.dispatchEvent(new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true }));
      return;
    }
    if (action === 'dismiss') {
      this.error = '';
      this.render();
      return;
    }
    if (action === 'reconnect') {
      await this.connect();
      this.render();
      return;
    }
    if (action === 'nav' || action === 'cancel') {
      if (!(await this.abandon())) return;
      if (action === 'nav') {
        if (['Groups', 'Presets', 'Effects'].includes(id)) {
          this.view = 'Library';
          this.libraryTab = id;
        } else this.view = id;
      }
      this.mobileNav = false;
      this.settingsDraft = null;
      this.resetFilters();
      this.render();
      this.shadowRoot.querySelector('[data-page-heading]')?.focus({ preventScroll: true });
      await this.reload();
      return;
    }
    if (action === 'skip-welcome') {
      this.skipWelcome = true;
      this.render();
      return;
    }
    if (action === 'refresh') {
      await this.reload(true);
      return;
    }
    if (action === 'reload-draft') {
      const { kind, draft } = this;
      if (!(await this.abandon())) return;
      await this.reload(true);
      if (kind && draft?.id) {
        const latest = this.data[kind].find((r) => r.id === draft.id);
        if (latest)
          await this.act(
            'edit-' + { fixtures: 'fixture', groups: 'group', presets: 'preset', effects: 'effect' }[kind],
            latest.id,
          );
      } else if (kind) this.begin(kind);
      this.conflict = false;
      this.render();
      return;
    }
    if (action === 'stop-all') {
      this.stopEpoch = (this.stopEpoch || 0) + 1;
      await this.control('stop_all');
      this.liveId = null;
      this.notice = 'All GrandHA playbacks stopped.';
      this.render();
      return;
    }
    if (action === 'new' || action.startsWith('new-')) {
      this.begin(
        action === 'new'
          ? id
          : { 'new-effect': 'effects', 'new-group': 'groups', 'new-preset': 'presets' }[action],
      );
      return;
    }
    if (action === 'patch') {
      await this.mutate('fixtures', 'save', { entity_id: id });
      return;
    }
    if (action === 'identify') {
      if (
        window.confirm('Identify this fixture with a brief lighting change and restore its reported state?')
      )
        await this.control('identify', { fixture_id: id });
      return;
    }
    if (action.startsWith('edit-') || (action.startsWith('duplicate-') && action !== 'duplicate-step')) {
      const kind = { effect: 'effects', group: 'groups', preset: 'presets', fixture: 'fixtures' }[
        action.split('-')[1]
      ];
      let row = data[kind].find((r) => r.id === id);
      if (kind === 'fixtures')
        row = Object.fromEntries(
          ['id', 'entity_id', 'name', 'number', 'notes', 'overrides']
            .filter((k) => row[k] != null)
            .map((k) => [k, row[k]]),
        );
      this.begin(kind, row, action.startsWith('duplicate'));
      return;
    }
    if (action === 'delete') {
      if (!window.confirm('Delete “' + d.name + '”? Referenced programming must be updated first.')) return;
      await this.mutate(this.kind, 'delete', { id: d.id }, this.draftRevision);
      this.dirty = false;
      await this.abandon();
      this.render();
      return;
    }
    if (action === 'save' || action === 'use-in-programmer') {
      const inProgrammer = action === 'use-in-programmer';
      if (
        inProgrammer &&
        (!this.programmerEffectEditor || this.kind !== 'effects' || ['static', 'sequence'].includes(d.type))
      )
        throw Error('Use Save for static looks and sequences.');
      const invalid = this.shadowRoot.querySelector('input:invalid');
      if (invalid) {
        invalid.reportValidity();
        return;
      }
      const value = structuredClone(validatedDraft(d, this.kind));
      const version = this.editVersion,
        gen = this.generation;
      if (this.kind === 'effects') await this.api('control', { action: 'simulate', effect: value });
      if (!this.isConnected || gen !== this.generation || !this.draft) return;
      if (this.draft !== d || version !== this.editVersion) {
        this.notice = inProgrammer
          ? 'Draft changed during validation. Choose Use in Programmer again.'
          : 'Draft changed during validation. Save again to use the latest values.';
        this.render();
        return;
      }
      if (inProgrammer) {
        const lease = this.liveId;
        if (lease) {
          await this.control('stop', { playback_id: lease });
          if (this.liveId === lease) this.liveId = null;
          if (
            !this.isConnected ||
            gen !== this.generation ||
            this.draft !== d ||
            version !== this.editVersion
          ) {
            if (this.draft) {
              this.notice = 'Draft changed while releasing Live Preview. Choose Use in Programmer again.';
              this.render();
            }
            return;
          }
        }
        this.desk.useWorkingMotion(value, this.data);
        this.closeEditor();
        this.notice =
          'Using ' + value.name + ' in the Programmer. Store to keep this effect in the Library.';
        this.render();
        this.shadowRoot.querySelector('[data-page-heading]')?.focus({ preventScroll: true });
        return;
      }
      const saved = await this.mutate(this.kind, 'save', value, this.draftRevision);
      if (version !== this.editVersion) {
        this.draft.id = saved.id;
        this.draftRevision = saved.revision;
        this.notice = 'Saved the submitted version. Your newer changes remain in the editor.';
        this.render();
        return;
      }
      this.dirty = false;
      await this.abandon();
      this.notice = 'Saved ' + value.name + '.';
      this.render();
      return;
    }
    if (action === 'save-settings') {
      const invalid = this.shadowRoot.querySelector('input:invalid');
      if (invalid) {
        invalid.reportValidity();
        return;
      }
      await this.mutate(
        'settings',
        'save',
        this.settingsDraft || data.settings,
        this.settingsDraft ? this.settingsRevision : data.revision,
      );
      this.settingsDraft = null;
      this.notice = 'Engine settings saved.';
      this.render();
      return;
    }
    if (action === 'export') {
      const backup = await this.api('export');
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }),
      );
      const a = document.createElement('a');
      a.href = url;
      a.download = 'grandha-programming.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
    if (['select-all', 'invert', 'clear-selection'].includes(action)) {
      const visible = id ? id.split(',') : [];
      d.fixture_ids =
        action === 'clear-selection'
          ? []
          : action === 'select-all'
            ? [...new Set([...d.fixture_ids, ...visible])]
            : [
                ...d.fixture_ids.filter((i) => !visible.includes(i)),
                ...visible.filter((i) => !d.fixture_ids.includes(i)),
              ];
      this.mark();
      this.render();
      return;
    }
    if (action.startsWith('member-')) {
      shiftItem(d.fixture_ids, Number(id), action === 'member-up' ? -1 : 1);
      this.mark();
      this.render();
      return;
    }
    if (action === 'step') {
      this.stepIndex = Number(id);
      this.render();
      return;
    }
    if (action === 'sim-go') {
      if (this.plan?.progression !== 'manual' || this.simCompleted) return;
      this.manualTotal += this.simTime + (this.simPlaying ? (performance.now() - this.simStart) / 1000 : 0);
      if (this.simCue + 1 >= this.plan.frames.length) {
        if (this.plan.repeat != null && this.manualCycle + 1 >= this.plan.repeat) {
          this.simCompleted = true;
          this.simPlaying = false;
          cancelAnimationFrame(this.animation);
          this.simTime = 0;
          this.render();
          return;
        }
        this.manualCycle++;
      }
      this.simCue = (this.simCue + 1) % this.plan.frames.length;
      this.simTime = 0;
      this.simStart = performance.now();
      this.render();
      return;
    }
    if (action === 'simulate-cue') {
      const s = d.steps[this.stepIndex];
      await this.simulate({
        ...d,
        type: 'static',
        progression: 'timed',
        steps: [s],
        mode: d.mode,
        fade: s.fade ?? d.fade,
        hold: s.hold ?? d.hold,
      });
      return;
    }
    if (action === 'simulate') {
      if (this.plan && !this.simPlaying && !this.simCompleted) {
        this.simStart = performance.now();
        this.simPlaying = true;
        this.render();
        this.tickSim();
      } else await this.simulate();
      return;
    }
    if (action === 'stop-sim') {
      this.haltSim();
      this.render();
      return;
    }
    if (action === 'pause-sim') {
      this.simTime += (performance.now() - this.simStart) / 1000;
      this.simPlaying = false;
      cancelAnimationFrame(this.animation);
      this.render();
      return;
    }
    if (action === 'restart-sim') {
      this.simCue = 0;
      this.manualCycle = 0;
      this.manualTotal = 0;
      this.simCompleted = false;
      cancelAnimationFrame(this.animation);
      this.simTime = 0;
      this.simStart = performance.now();
      this.simPlaying = true;
      this.render();
      this.tickSim();
      return;
    }
    if (action === 'live' || action === 'play' || action === 'restart')
      return this.startPlayback(action, id);
    if (action === 'stop-previews') {
      await Promise.all(
        data.playbacks
          .filter((p) => p.preview)
          .map((p) => this.api('control', { action: 'stop', playback_id: p.id })),
      );
      this.liveId = null;
      await this.reload(true);
      return;
    }
    if (['stop', 'stop-id', 'stop-live'].includes(action)) {
      await this.control(
        'stop',
        action === 'stop' ? { effect_id: id } : { playback_id: action === 'stop-live' ? this.liveId : id },
      );
      if (action === 'stop-live') this.liveId = null;
      this.render();
      return;
    }
    const index = this.stepIndex;
    if (action === 'add-step') {
      d.steps.push(
        d.type === 'sequence'
          ? { name: 'Cue ' + (d.steps.length + 1), brightness_pct: 60 }
          : d.type === 'colour_chase'
            ? { rgb_color: [255, 180, 0] }
            : { brightness_pct: 50 },
      );
      this.stepIndex = d.steps.length - 1;
    } else if (action === 'duplicate-step') {
      d.steps.splice(index + 1, 0, structuredClone(d.steps[index]));
      this.stepIndex++;
    } else if (action === 'remove-step') {
      d.steps.splice(index, 1);
      this.stepIndex = Math.min(index, d.steps.length - 1);
    } else if (action === 'step-up' || action === 'step-down') {
      const dx = action === 'step-up' ? -1 : 1;
      shiftItem(d.steps, index, dx);
      this.stepIndex += dx;
    } else if (action === 'clear-values') {
      const s = d.steps[index];
      for (const k of ['preset_id', 'power', 'brightness_pct', ...Object.keys(colours)]) delete s[k];
    } else if (action === 'store-look') {
      const s = d.steps[index],
        values = { ...data.presets.find((p) => p.id === s.preset_id)?.values, ...s };
      for (const k of ['preset_id', 'name', 'number', 'fade', 'hold']) delete values[k];
      const name = window.prompt('Name this preset');
      if (!name?.trim()) return;
      const saved = await this.mutate(
        'presets',
        'save',
        validatedDraft({ name, values }, 'presets'),
        this.draftRevision,
      );
      this.draftRevision = saved.revision;
      this.notice = 'Preset saved.';
      this.render();
      return;
    } else return;
    this.mark();
    this.render();
  }
  async startPlayback(action, id) {
    const data = this.data;
    const d = this.draft;
    const epoch = this.stopEpoch;
    const generation = this.generation;
    const version = this.editVersion;
    const effect =
      action === 'live'
        ? structuredClone(validatedDraft(d, 'effects'))
        : data.effects.find((o) => o.id === id);
    if (!effect) throw Error('The saved effect is unavailable.');
    const plan = await this.api(
      'control',
      action === 'live' ? { action: 'simulate', effect } : { action: 'simulate', effect_id: id },
    );
    const wording = this.hasAttribute('demo') ? 'simulated fixtures' : 'real fixtures';
    const confirmation =
      (action === 'live'
        ? 'Start live preview'
        : action === 'restart'
          ? 'Restart playback'
          : 'Start playback') +
      ' on ' +
      plan.fixture_ids.length +
      ' ' +
      wording +
      '?';
    const details =
      action === 'live'
        ? 'Preview restores reported states and expires after ' +
          data.settings.preview_timeout +
          ' seconds.'
        : 'On stop: ' + effect.stop + '.';
    if (
      epoch !== this.stopEpoch ||
      generation !== this.generation ||
      (action === 'live' && version !== this.editVersion) ||
      !window.confirm([confirmation, details, ...(plan.warnings || [])].join('\n'))
    )
      return;
    const operation = action === 'live' ? 'preview' : action === 'play' ? 'start' : 'restart';
    const args = action === 'live' ? { effect } : { effect_id: id };
    let result;
    try {
      result = await this.control(operation, args);
    } catch (err) {
      const reason = err?.message || String(err);
      if (epoch !== this.stopEpoch || !reason.startsWith('Fixtures already owned by ')) throw err;
      if (
        !window.confirm(
          reason +
            '. Stop the overlapping playbacks and start this one? Their stop policies also affect their other fixtures.',
        )
      )
        throw err;
      result = await this.control(operation, { ...args, replace: true });
    }
    if (action === 'live') {
      if (!this.isConnected || this.generation !== generation || epoch !== this.stopEpoch) {
        await this.api('control', { action: 'stop', playback_id: result.playback_id });
        return;
      }
      this.liveId = result.playback_id;
    }
    this.render();
  }
}
if (!customElements.get('grandha-panel')) customElements.define('grandha-panel', GrandHAPanel);

})();
