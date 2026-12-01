// GrandHA 0.1.0-beta.2 | Built with node frontend/build.mjs
(() => {
"use strict";
const officialRepository = "https://github.com/danoev/GrandHA";
const panelStyles = ":host {\n  display: block;\n  height: 100%;\n  min-height: 0;\n  color-scheme: inherit;\n  --canvas: var(--primary-background-color, light-dark(#f2f2ed, #141817));\n  --surface: var(--card-background-color, light-dark(#fdfdf9, #1d2221));\n  --inset: light-dark(#e9ece6, #181d1b);\n  --line: var(--divider-color, light-dark(#cdd3cb, #3a413c));\n  --ink: var(--primary-text-color, light-dark(#172019, #e9eee8));\n  --soft: var(--secondary-text-color, light-dark(#48594e, #acb9ae));\n  --accent: light-dark(#b9dd72, #c6e891);\n  --accent-ink: #223319;\n  --warning: light-dark(#885508, #edc981);\n  --danger: light-dark(#963628, #ffb4a1);\n  font: 14px/1.45 var(--ha-font-family-body, Roboto, 'Helvetica Neue', Arial, sans-serif);\n  color: var(--ink);\n  background: var(--canvas);\n}\n* {\n  box-sizing: border-box;\n}\n[hidden] {\n  display: none !important;\n}\n.shell {\n  min-height: 380px;\n  height: 100%;\n  display: flex;\n  flex-direction: column;\n}\nbutton,\ninput,\nselect,\ntextarea {\n  font: inherit;\n  color: inherit;\n}\nbutton {\n  cursor: pointer;\n}\nbutton {\n  min-height: 32px;\n  border: 1px solid var(--line);\n  background: var(--surface);\n  border-radius: 4px;\n  padding: 5px 11px;\n  line-height: 1.3;\n  font-size: 13px;\n  font-weight: 550;\n}\nbutton:hover {\n  border-color: var(--soft);\n}\nbutton:disabled {\n  opacity: 0.45;\n  cursor: default;\n}\nbutton:focus-visible,\ninput:focus-visible,\nselect:focus-visible,\nsummary:focus-visible {\n  outline: 3px solid #83aafb;\n  outline-offset: 2px;\n}\nbutton.accent,\n.picked {\n  background: var(--accent);\n  color: var(--accent-ink);\n  border-color: var(--accent);\n}\nbutton.halt,\nbutton.live {\n  color: var(--warning);\n  border-color: var(--warning);\n}\n.danger-link {\n  color: var(--danger);\n  margin-left: auto;\n}\n.mast {\n  display: flex;\n  align-items: center;\n  gap: 17px;\n  min-height: 54px;\n  padding: 0 20px;\n  background: #161b18;\n  color: #eef3ec;\n  border-bottom: 1px solid #414a40;\n}\n.brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  font-weight: 760;\n  font-size: 22px;\n  letter-spacing: -1px;\n}\n.brand > i {\n  display: flex;\n  gap: 2px;\n  align-items: center;\n  height: 25px;\n  width: 26px;\n  transform: skewY(-9deg);\n}\n.brand b {\n  width: 4px;\n  background: #c6e891;\n  height: 12px;\n  border-radius: 1px;\n}\n.brand b:nth-child(2) {\n  height: 22px;\n}\n.brand b:nth-child(3) {\n  height: 16px;\n}\n.brand b:nth-child(4) {\n  height: 8px;\n}\n.environment {\n  font-size: 12px;\n  border-left: 1px solid #52604f;\n  padding-left: 15px;\n  color: #c1cdc0;\n}\n.mast-actions {\n  display: flex;\n  align-items: center;\n  gap: 18px;\n  margin-left: auto;\n  font-size: 12px;\n}\n.health {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  color: #c2d6b2;\n}\n.health i,\n.state i {\n  display: inline-block;\n  background: #88ad59;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n}\n.active {\n  font-variant-numeric: tabular-nums;\n  color: #e2e8dd;\n}\n.stopall {\n  color: #ffd4c8;\n  border-color: #b67865;\n  background: #392723;\n  font-weight: 650;\n}\n.mobile-menu,\n.ha-menu {\n  color: #edf1ea;\n  background: transparent;\n  border: 1px solid #536052;\n  min-width: 34px;\n}\n.mobile-menu,\n.mobile-home,\n.demo-short {\n  display: none;\n}\n.body {\n  display: flex;\n  flex: 1;\n  min-height: 0;\n  overflow: hidden;\n}\nnav {\n  background: var(--inset);\n  border-right: 1px solid var(--line);\n  width: 184px;\n  flex: none;\n  padding: 22px 10px;\n  overflow: auto;\n}\n.nav-head,\n.footer-brand,\nh4 {\n  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;\n  font-size: 11px;\n  text-transform: uppercase;\n  letter-spacing: 1.4px;\n}\n.nav-head {\n  font-size: 10px;\n  margin: 0 10px 15px;\n  color: var(--soft);\n  font-weight: 650;\n}\nnav button {\n  display: flex;\n  align-items: center;\n  width: 100%;\n  gap: 12px;\n  background: none;\n  border: 1px solid transparent;\n  border-radius: 4px;\n  padding: 8px 10px;\n  margin: 2px 0;\n  text-align: left;\n  font-weight: 550;\n  color: var(--soft);\n}\nnav button span {\n  width: 16px;\n  font-size: 17px;\n  text-align: center;\n  line-height: 1;\n}\nnav button[aria-current] {\n  background: var(--surface);\n  color: var(--ink);\n  border-color: var(--line);\n  box-shadow: inset 2px 0 0 #86a94e;\n}\nmain {\n  min-width: 0;\n  flex: 1;\n  overflow: auto;\n  overscroll-behavior: contain;\n  background: var(--canvas);\n  position: relative;\n}\n.page,\n.editor {\n  padding: 24px;\n  min-width: 0;\n}\n.page {\n  max-width: 1500px;\n  margin: auto;\n}\n.workspace.with-inspector {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) minmax(244px, 284px);\n  min-height: 100%;\n}\n.inspector {\n  background: var(--inset);\n  border-left: 1px solid var(--line);\n  padding: 24px 16px;\n  min-width: 0;\n}\n.inspector summary,\n.selection summary {\n  cursor: pointer;\n  font-weight: 650;\n  list-style-position: inside;\n}\n.inspector summary {\n  font-size: 16px;\n}\n.inspector .inspector-fields {\n  margin-top: 16px;\n  display: grid;\n  gap: 9px;\n}\n.inspector h4 {\n  margin: 12px 0 0;\n}\n.cap-row {\n  border-top: 1px solid var(--line);\n  padding-top: 6px;\n  font-size: 12px;\n}\nh2,\nh3,\nh4,\np {\n  margin: 0;\n}\nh2 {\n  font-size: 24px;\n  letter-spacing: -0.8px;\n  line-height: 1.2;\n}\nh3 {\n  font-size: 17px;\n  letter-spacing: -0.3px;\n}\nh4 {\n  font-size: 11px;\n  color: var(--soft);\n}\n.section-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  margin-bottom: 14px;\n}\n.section-head h3 {\n  margin: 0;\n}\nsection {\n  border-top: 1px solid var(--line);\n  padding-top: 18px;\n  margin-top: 20px;\n}\nsection h3 {\n  margin-bottom: 12px;\n}\n.muted,\nsmall,\n.caption {\n  color: var(--soft);\n}\nsmall {\n  font-size: 12px;\n}\n.caption {\n  font-size: 12px;\n  margin: 10px 0;\n}\n.actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n  align-items: center;\n}\n.field-grid,\n.filterbar {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr));\n  gap: 12px;\n}\n.field-grid + .field-grid,\n.field-grid + .field,\n.field-grid + div {\n  margin-top: 12px;\n}\n.field {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n}\n.field > span,\n.check {\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--soft);\n}\n.check {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\ninput,\nselect {\n  min-width: 0;\n  max-width: 100%;\n  border: 1px solid var(--line);\n  border-radius: 4px;\n  background: var(--surface);\n  padding: 6px 9px;\n  min-height: 34px;\n  color: var(--ink);\n}\ninput[type='color'] {\n  width: 100%;\n  padding: 3px;\n  cursor: pointer;\n}\ninput[type='checkbox'] {\n  accent-color: #719746;\n  min-height: 18px;\n  width: 18px;\n  margin: 0;\n}\n.state {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n.state.caution i {\n  background: var(--warning);\n}\n.swatch {\n  width: 13px;\n  height: 13px;\n  display: inline-block;\n  vertical-align: -2px;\n  border: 1px solid #7778;\n  border-radius: 3px;\n  margin-right: 5px;\n}\n.cap {\n  display: inline-block;\n  margin: 1px 2px 1px 0;\n  border: 1px solid var(--line);\n  padding: 1px 4px;\n  border-radius: 3px;\n  font-size: 10px;\n  font-family: ui-monospace, monospace;\n  color: var(--soft);\n}\n.table-scroll {\n  max-width: 100%;\n  overflow: auto;\n}\ntable {\n  width: 100%;\n  border-spacing: 0;\n  font-size: 13px;\n  background: var(--surface);\n  color: var(--ink);\n}\ntd,\nth {\n  padding: 9px 10px;\n  text-align: left;\n  border-bottom: 1px solid var(--line);\n  vertical-align: middle;\n}\nth {\n  font-size: 11px;\n  font-weight: 650;\n  color: var(--soft);\n  background: var(--inset);\n}\ntd small,\n.item-main small {\n  display: block;\n}\n.code {\n  font-variant-numeric: tabular-nums;\n}\n.selected td:first-child {\n  box-shadow: inset 2px 0 0 #82a75a;\n}\n.library {\n  list-style: none;\n  padding: 0;\n  margin: 0;\n  border-top: 1px solid var(--line);\n}\n.library > li {\n  display: flex;\n  align-items: center;\n  gap: 15px;\n  justify-content: space-between;\n  padding: 12px 0;\n  border-bottom: 1px solid var(--line);\n}\n.item-main {\n  min-width: 0;\n  overflow-wrap: anywhere;\n  display: grid;\n  justify-items: start;\n  gap: 3px;\n}\n.swatches {\n  height: 8px;\n  display: inline-flex;\n  gap: 2px;\n}\n.swatches i {\n  width: 16px;\n  border-radius: 1px;\n}\n.metrics {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));\n  border: 1px solid var(--line);\n  border-right: 0;\n  background: var(--surface);\n}\n.metrics button {\n  border: 0;\n  border-right: 1px solid var(--line);\n  border-radius: 0;\n  padding: 15px;\n  display: grid;\n  justify-content: start;\n  text-align: left;\n  gap: 4px;\n}\n.metrics strong {\n  font-size: 24px;\n  font-weight: 660;\n  line-height: 1;\n}\n.metrics span {\n  color: var(--soft);\n  font-size: 12px;\n}\n.welcome,\n.empty,\n.loading {\n  padding: 18px;\n  background: var(--surface);\n  border: 1px solid var(--line);\n  margin: 0 0 16px;\n}\n.welcome p {\n  max-width: 66ch;\n  margin: 8px 0 14px;\n}\n.warnings,\n.notice,\n.banner-live,\n.banner-error {\n  padding: 10px 14px;\n  margin: 0 0 12px;\n  border-left: 3px solid var(--warning);\n  background: var(--inset);\n  color: var(--ink);\n}\n.warnings {\n  margin: 10px 0 0;\n  padding-left: 26px;\n  font-size: 12px;\n}\n.banner-live,\n.banner-error,\n.notice {\n  margin: 0;\n}\n.banner-error {\n  border-color: var(--danger);\n}\n.banner-error button,\n.banner-live button {\n  margin: 3px;\n}\n.selection {\n  border: 1px solid var(--line);\n  background: var(--surface);\n  margin-top: 12px;\n  padding: 10px 12px;\n}\n.selection summary b {\n  font-family: ui-monospace, monospace;\n  font-size: 11px;\n  background: var(--inset);\n  padding: 1px 5px;\n}\n.selection[open] > summary {\n  margin-bottom: 12px;\n}\n.selection .actions,\n.step-detail .actions {\n  margin-top: 8px;\n}\n.fixture-checks {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));\n  gap: 8px;\n  margin: 10px 0;\n}\n.fixture-checks label {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  font-size: 12px;\n}\n.fixture-checks small {\n  display: block;\n}\n.ordered {\n  padding-left: 23px;\n  margin: 12px 0 0;\n}\n.ordered li {\n  border-top: 1px solid var(--line);\n  padding: 5px;\n}\n.ordered li strong {\n  font-weight: 500;\n  display: inline-block;\n  min-width: 44%;\n}\n.ordered button {\n  min-width: 30px;\n  margin: 1px;\n}\n.sim {\n  padding: 14px;\n  background: var(--surface);\n  border: 1px solid var(--line);\n  border-radius: 4px;\n}\n.sim .section-head {\n  margin-bottom: 12px;\n}\n.sim h3 {\n  margin: 0;\n}\n.sim-label {\n  font-size: 11px;\n  font-family: ui-monospace, monospace;\n  color: var(--soft);\n}\n.tile-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(95px, 100%), 1fr));\n  gap: 5px;\n  margin: 0 0 12px;\n}\n.tile {\n  position: relative;\n  background: var(--inset);\n  border: 1px solid var(--line);\n  border-radius: 4px;\n  padding: 9px;\n  overflow: hidden;\n}\n.tile-emitter {\n  height: 16px;\n  border: 1px solid #7775;\n  border-radius: 2px;\n  transition-property: background-color, opacity;\n  transition-timing-function: linear;\n}\n.tile-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  color: var(--soft);\n  font:\n    10px ui-monospace,\n    monospace;\n  margin: 9px 0 2px;\n}\n.tile strong {\n  font-size: 12px;\n  display: block;\n}\n.tile small {\n  display: block;\n  font-size: 9px;\n}\n.step-detail {\n  background: var(--surface);\n  border: 1px solid var(--line);\n  padding: 12px;\n}\n.step-detail .section-head .actions {\n  margin: 0;\n}\n.attributes {\n  grid-template-columns: repeat(auto-fit, minmax(min(115px, 100%), 1fr));\n}\n.editor-actions {\n  position: sticky;\n  bottom: 0;\n  margin-top: 18px;\n  padding: 10px 0;\n  background: var(--canvas);\n  border-top: 1px solid var(--line);\n  z-index: 1;\n}\nfooter {\n  display: flex;\n  gap: 18px;\n  min-height: 28px;\n  align-items: center;\n  padding: 4px 16px;\n  font-size: 11px;\n  color: var(--soft);\n  border-top: 1px solid var(--line);\n  background: var(--inset);\n}\n.footer-brand {\n  font-size: 9px;\n}\nfooter span:last-child {\n  margin-left: auto;\n}\n.diagnostics {\n  margin: 0;\n}\n.diagnostics div {\n  display: grid;\n  grid-template-columns: minmax(130px, 0.45fr) minmax(0, 1fr);\n  gap: 8px;\n  padding: 6px;\n  border-bottom: 1px solid var(--line);\n}\ndd {\n  margin: 0;\n  overflow-wrap: anywhere;\n}\n@media (max-width: 1100px) {\n  nav {\n    width: 150px;\n  }\n  .editor,\n  .page {\n    padding: 16px;\n  }\n  .workspace.with-inspector {\n    grid-template-columns: minmax(0, 1fr) 228px;\n  }\n  .inspector {\n    padding: 16px 12px;\n  }\n}\n@media (max-width: 900px) {\n  .mobile-menu {\n    display: block;\n  }\n  .body {\n    position: relative;\n  }\n  nav {\n    display: none;\n  }\n  nav.show {\n    display: block;\n    position: absolute;\n    z-index: 4;\n    left: 0;\n    top: 0;\n    bottom: 0;\n    width: 200px;\n    box-shadow: 4px 0 14px #0003;\n  }\n  .mast {\n    padding: 0 10px;\n    gap: 9px;\n  }\n  .ha-menu {\n    min-width: 30px;\n  }\n  .workspace.with-inspector {\n    display: flex;\n    flex-direction: column;\n  }\n  .inspector {\n    border: 0;\n    border-top: 1px solid var(--line);\n    order: -1;\n  }\n  .inspector-fields {\n    grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));\n  }\n  .tile-grid {\n    grid-template-columns: repeat(auto-fit, minmax(85px, 1fr));\n  }\n}\n@media (max-width: 600px) {\n  .demo-short {\n    display: block;\n    font:\n      10px/1.2 ui-monospace,\n      monospace;\n    letter-spacing: 0;\n    color: #c3d8af;\n  }\n  .mobile-home {\n    display: block;\n  }\n  .health,\n  .environment,\n  .footer-brand {\n    display: none;\n  }\n  .mast-actions {\n    gap: 7px;\n  }\n  .brand {\n    font-size: 19px;\n    gap: 6px;\n  }\n  .mast .ha-menu {\n    display: none;\n  }\n  .mast {\n    min-height: 50px;\n  }\n  .page,\n  .editor {\n    padding: 12px;\n  }\n  .section-head {\n    gap: 6px;\n    flex-wrap: wrap;\n  }\n  .library > li {\n    align-items: flex-start;\n    flex-direction: column;\n    gap: 7px;\n  }\n  .library .actions {\n    align-self: flex-end;\n  }\n  .field-grid,\n  .filterbar {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .tile-grid {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n  .inspector {\n    padding: 10px 12px;\n  }\n  button,\n  input,\n  select,\n  summary {\n    min-height: 40px;\n  }\n  summary {\n    align-content: center;\n  }\n  .metrics {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n  .metrics button {\n    padding: 10px;\n  }\n  .sim {\n    padding: 10px;\n  }\n  .diagnostics div {\n    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);\n  }\n  .editor-actions {\n    position: static;\n  }\n  .section-head h2 {\n    font-size: 21px;\n  }\n  .active {\n    font-size: 11px;\n  }\n  .brand > i {\n    width: 21px;\n  }\n  .mast .mobile-menu {\n    min-width: 32px;\n  }\n  .tile small {\n    overflow-wrap: anywhere;\n  }\n  footer {\n    gap: 9px;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  *,\n  *::after,\n  *::before {\n    transition-duration: 0s !important;\n  }\n}\n.desk-shell {\n  display: grid;\n  grid-template-columns: minmax(170px, 220px) minmax(0, 1fr);\n  gap: 20px;\n}\n.desk-pools,\n.desk-body {\n  min-width: 0;\n}\n.desk-pools section:first-child,\n.desk-body section:first-child {\n  margin-top: 0;\n}\n.pool-items,\n.fixture-pad,\n.executors {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(106px, 100%), 1fr));\n  gap: 6px;\n}\n.pool-items {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n.pool-tile,\n.fixture-key {\n  display: grid;\n  text-align: left;\n  gap: 3px;\n  position: relative;\n  padding: 9px;\n  align-content: start;\n}\n.pool-tile span,\n.key-number,\n.desk-mode,\n.executors > div > small:first-child {\n  font:\n    11px/1.4 ui-monospace,\n    monospace;\n  color: var(--soft);\n}\n.pool-tile strong,\n.fixture-key strong {\n  font-size: 13px;\n}\n.pool-tile[aria-pressed='true'],\n.fixture-key[aria-pressed='true'],\n.layout-cell button[aria-pressed='true'] {\n  border-color: #88ab5a;\n  box-shadow: inset 0 0 0 1px #88ab5a;\n  background: var(--inset);\n}\n.fixture-pad {\n  margin-top: 10px;\n}\n.key-colour {\n  display: block;\n  height: 8px;\n  width: 100%;\n  border: 1px solid #8885;\n  border-radius: 2px;\n}\n.desk-mode {\n  padding: 4px 8px;\n  border: 1px solid var(--line);\n  border-radius: 3px;\n  text-transform: uppercase;\n  color: var(--ink);\n}\n.attr-bank {\n  display: flex;\n  gap: 14px;\n  flex-wrap: wrap;\n}\n.attr-bank > div {\n  display: flex;\n  align-items: end;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.attr-bank input[type='number'] {\n  width: 78px;\n}\n.record {\n  background: var(--surface);\n  border: 1px solid var(--line);\n  padding: 14px;\n}\n.desk-body .actions,\n.record .actions,\n.layout-scroll + .field-grid + .actions,\n.tabs,\n.executors .actions {\n  margin: 10px 0;\n}\n.layout-scroll {\n  width: 100%;\n  overflow: auto;\n}\n.layout-grid {\n  display: grid;\n  gap: 5px;\n  padding: 4px;\n}\n.layout-cell {\n  min-height: 46px;\n  border: 1px dashed var(--line);\n  display: grid;\n}\n.layout-cell button {\n  width: 100%;\n}\n.layout-cell .empty-cell {\n  border: 0;\n  font-weight: 400;\n  background: transparent;\n  color: var(--soft);\n  font-size: 12px;\n}\n.executors {\n  grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));\n  margin: 12px 0;\n}\n.executors > div {\n  border: 1px solid var(--line);\n  padding: 12px;\n  background: var(--surface);\n}\n.tabs {\n  display: flex;\n  gap: 6px;\n}\n@media (max-width: 950px) {\n  .desk-shell {\n    grid-template-columns: minmax(140px, 180px) minmax(0, 1fr);\n    gap: 12px;\n  }\n  .pool-items {\n    grid-template-columns: 1fr;\n  }\n}\n@media (max-width: 680px) {\n  .desk-shell {\n    display: flex;\n    flex-direction: column;\n  }\n  .desk-pools {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 10px;\n  }\n  .desk-pools section {\n    margin-top: 0;\n    padding-top: 8px;\n  }\n  .pool .section-head {\n    margin-bottom: 4px;\n  }\n  .desk-body .record .field-grid {\n    grid-template-columns: 1fr 1fr;\n  }\n  .fixture-pad {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n  .pool-items {\n    grid-template-columns: repeat(auto-fit, minmax(70px, 1fr));\n  }\n  .attr-bank > div {\n    width: 100%;\n  }\n}\n.help-actions {\n  gap: 6px;\n}\n.community textarea {\n  background: var(--surface);\n  border: 1px solid var(--line);\n  border-radius: 4px;\n  color: var(--ink);\n  padding: 10px;\n  margin: 4px 0 8px;\n  width: 100%;\n  max-width: 800px;\n  resize: vertical;\n}\n.community pre {\n  font:\n    12px/1.6 ui-monospace,\n    monospace;\n  white-space: pre-wrap;\n}\n.help-environment {\n  margin-top: 15px;\n  border-top: 1px solid var(--line);\n  padding-top: 12px;\n}\n.help-environment summary {\n  cursor: pointer;\n  font-weight: 650;\n}\n.help-link {\n  display: inline-block;\n  padding: 6px 0;\n  color: var(--ink);\n}\n.selection-areas {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: end;\n  gap: 6px;\n  margin-bottom: 8px;\n}\n.selection-areas .field {\n  min-width: 140px;\n}\n";
const panelVersion = '0.1.0-beta.2';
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
  }</div>
  <div class="actions">${btn('Simulate', 'simulate', '', 'accent')}${plan?.progression === 'manual' ? btn('Go next simulated cue', 'sim-go') : ''}${btn('Pause', 'pause-sim', '', '', ui.simPlaying ? '' : 'disabled')}${btn('Stop simulation', 'stop-sim', '', '', plan ? '' : 'disabled')}${btn('Restart', 'restart-sim', '', '', plan ? '' : 'disabled')}</div>${plan ? '<small>Cycle ' + e(plan.cycle_duration) + ' s · ' + (d.group_id ? 'Linked group' : 'Fixed fixtures') + '</small>' : ''}${warningList(plan?.warnings)}</section>`;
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
  const noun = { effects: 'effect', fixtures: 'fixture', groups: 'group', presets: 'preset' }[k];
  let contents = '';
  if (isEffect)
    contents = `${commonIdentity(d)}<div class="field-grid">${field('Effect type', select('type', d.type, types))}${field('Load template', `<select data-template><option value="">Select a template…</option>${options(Object.fromEntries(Object.keys(templates).map((k) => [k, k])), '')}</select>`)}</div>${targetEditor(ui)}${simulation(ui)}${stepsEditor(ui)}`;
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
  return `<div class="workspace ${isEffect ? 'with-inspector' : ''}"><article class="editor"><div class="section-head"><h2>${e(d.id ? 'Edit ' + noun : 'New ' + noun)}</h2><span class="muted" data-dirty>${ui.dirty ? 'Unsaved changes' : 'Saved definition'}</span></div>${contents}
  <div class="editor-actions actions">${btn('Save ' + noun, 'save', '', 'accent')}${btn('Cancel', 'cancel')}${isEffect ? btn('Live preview', 'live', '', 'live') : ''}${ui.liveId ? btn('Stop live preview', 'stop-live', '', 'halt') : ''}${d.id ? btn('Delete', 'delete', '', 'danger-link') : ''}</div></article>${isEffect ? inspector(ui) : ''}</div>`;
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
  clear() {
    this.selected = [];
    this.order = [];
    this.looks = {};
    this.group = null;
    this.source = null;
    this.changed = false;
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
  apply(values) {
    if (!this.selected.length) throw Error('Select fixtures before programming attributes.');
    for (const id of this.selected) {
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
  asPreset() {
    const ids = this.selected.length ? this.selected : this.ids();
    if (!ids.length) throw Error('Select programmed fixtures to store a preset.');
    const first = this.looks[ids[0]] || {};
    const common = Object.fromEntries(
      Object.entries(first).filter(([k, v]) =>
        ids.every((id) => JSON.stringify(this.looks[id]?.[k]) === JSON.stringify(v)),
      ),
    );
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
function pool(ui, title, rows, action, kind) {
  return `<section class="pool"><div class="section-head"><h3>${e(title)}</h3><span class="muted">${rows.length}</span></div>
  <div class="pool-items">${
    byNumber(rows)
      .map((row) => {
        const hex = displayHex(row.values);
        return `<button data-act="desk-${action}" data-id="${e(row.id)}" class="pool-tile" ${kind === 'group' ? `aria-pressed="${ui.desk.group === row.id}"` : ''}><span>${e(row.number ?? '·')}</span><strong>${hex ? `<i class="swatch" style="background:${hex}"></i>` : ''}${e(row.name)}</strong>${row.values?.brightness_pct != null ? `<small>${e(row.values.brightness_pct)}%</small>` : ''}</button>`;
      })
      .join('') || '<small>None stored.</small>'
  }</div></section>`;
}
function channelsLabel(v) {
  return [
    displayHex(v) ? (v.color_temp_kelvin ? v.color_temp_kelvin + ' K' : displayHex(v).toUpperCase()) : '',
    v.brightness_pct != null ? v.brightness_pct + '%' : '',
    v.power ? 'Power ' + v.power : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
function fixtureTile(ui, f, spatial = false) {
  const desk = ui.desk,
    v = desk.looks[f.id] || {},
    selected = desk.selected.indexOf(f.id),
    hex = displayHex(v) || displayHex(f) || '#d6d1bf';
  return `<button class="fixture-key" data-act="desk-fixture" data-id="${e(f.id)}" aria-pressed="${selected >= 0}"><i class="key-colour" style="background:${hex};opacity:${Math.max(0.06, (v.brightness_pct ?? (f.brightness == null ? 100 : (f.brightness * 100) / 255)) / 100)}"></i><span class="key-number">${e(f.number)} ${selected >= 0 ? '· Selected ' + (selected + 1) : ''}</span><strong>${e(f.name)}</strong><small>${e(channelsLabel(v) || 'Unchanged')}</small>${!f.available ? '<small class="caution">Unavailable</small>' : ''}${
    spatial
      ? `<small>${e(
          fixtureCaps(f)
            .map((c) => c[0])
            .join(' · '),
        )}</small>`
      : ''
  }</button>`;
}
function grid(ui, positions, editing = false) {
  const cells = Object.entries(positions)
    .map(([id, pos]) => [ui.data.fixtures.find((f) => f.id === id), pos])
    .filter(([f]) => f);
  if (!cells.length) return '<p class="empty">Patch fixtures to build a selection grid.</p>';
  const cols = Math.min(32, Math.max(3, ...cells.map(([, p]) => p[0] + (editing ? 2 : 1))));
  const rows = Math.min(32, Math.max(2, ...cells.map(([, p]) => p[1] + (editing ? 2 : 1))));
  const occupants = new Map(cells.map(([f, p]) => [p.join(','), f]));
  let out = '';
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const key = x + ',' + y,
        f = occupants.get(key);
      out += `<div class="layout-cell" ${editing ? `data-cell="${key}"` : ''}>${f ? (editing ? `<button draggable="true" data-place="${e(f.id)}" data-act="desk-place-select" data-id="${e(f.id)}" aria-pressed="${ui.placeId === f.id}">${e(numbered(f))}</button>` : fixtureTile(ui, f, true)) : editing ? toolBtn('Move here', 'place-at', key, 'empty-cell', `aria-label="Move selected fixture to column ${x + 1}, row ${y + 1}"`) : ''}</div>`;
    }
  return `<div class="layout-scroll"><div class="layout-grid" style="grid-template-columns:repeat(${cols}, minmax(100px,1fr))">${out}</div></div>`;
}
function lookControls(ui) {
  const p = ui.desk,
    selected = ui.data.fixtures.filter((f) => p.selected.includes(f.id));
  if (!selected.length)
    return '<p class="empty">Choose a group or select fixtures to programme attributes.</p>';
  const support = (mode) =>
    selected.some((f) =>
      mode === 'rgb_color'
        ? f.supports_color
        : mode === 'color_temp_kelvin'
          ? f.supports_color_temp
          : f.supported_color_modes?.includes(mode.replace('_color', '')),
    );
  const opts = Object.fromEntries(
    Object.entries(colours).filter(([key]) => key !== 'unchanged' && support(key)),
  );
  let mode = p.attrMode;
  if (!opts[mode]) mode = Object.keys(opts)[0];
  p.attrMode = mode;
  const temperatures = selected.filter((f) => f.supports_color_temp);
  const low = Math.max(500, ...temperatures.map((f) => f.min_color_temp_kelvin || 500));
  const high = Math.min(40000, ...temperatures.map((f) => f.max_color_temp_kelvin || 40000));
  const dim = selected.some((f) => f.supports_brightness);
  return `<div class="attr-bank">${dim ? `<div>${deskInput('attrPct', 'Intensity (%)', p.attrPct, 'number', 'min="0" max="100"')}${toolBtn('Set intensity', 'intensity')}</div>` : ''}
  ${mode ? `<div class="colour-bank">${deskSelect('attrMode', 'Colour attribute', opts, mode)}${mode === 'color_temp_kelvin' ? deskInput('attrKelvin', 'Kelvin', p.attrKelvin, 'number', `min="${low}" max="${high}"`) : deskInput('attrRGB', 'RGB colour', p.attrRGB, 'color')}${mode.startsWith('rgbw') ? deskInput('attrCold', mode === 'rgbww_color' ? 'Cold white' : 'White', p.attrCold, 'number', 'min="0" max="255" step="1"') : ''}${mode === 'rgbww_color' ? deskInput('attrWarm', 'Warm white', p.attrWarm, 'number', 'min="0" max="255" step="1"') : ''}${toolBtn('Set colour', 'colour')}</div>` : ''}
  <div>${deskSelect('attrPower', 'Power', { on: 'On', off: 'Off', preserve: 'Preserve' }, p.attrPower || 'on')}${toolBtn('Set power', 'power')}</div></div>`;
}
function recordTools(ui) {
  const p = ui.desk,
    rec = p.recordType,
    seqs = ui.data.effects.filter((o) => o.type === 'sequence');
  const choices = {
    static: 'Static look',
    preset: 'New preset',
    existing_preset: 'Existing preset',
    group: 'Ordered group',
    sequence: 'New sequence',
    cue: 'Append cue',
  };
  const includes = ui.data.effects;
  const chosen = includes.find((o) => o.id === p.recallId);
  return `<section class="record"><div class="section-head"><h3>Record and recall</h3><small>${p.ids().length} fixtures with programmed attributes</small></div>
  <div class="field-grid">${deskSelect('recordType', 'Store as', choices, rec)}${rec === 'existing_preset' ? deskSelect('recordDest', 'Destination preset', choiceRow(ui.data.presets, 'Choose preset'), p.recordDest) : rec === 'cue' ? deskSelect('recordDest', 'Destination sequence', choiceRow(seqs, 'Choose sequence'), p.recordDest) : ''}${rec === 'existing_preset' ? '' : deskInput('recordName', rec === 'cue' ? 'Cue name' : 'Object name', p.recordName)}${rec === 'sequence' ? deskInput('firstCue', 'First cue name', p.firstCue || 'Cue 1') : ''}</div>
  <small>Fixed fixture values · only programmed attributes are recorded.</small><div class="actions">${toolBtn('Store', 'store', '', 'accent')}${toolBtn(p.source ? 'Update ' + (ui.data.effects.find((x) => x.id === p.source.id)?.name || 'recalled source') : 'Update recalled cue / look', 'update', '', '', p.source ? '' : 'disabled')}${toolBtn('Build step effect', 'guided')}</div>
  <div class="field-grid">${deskSelect('recallId', 'Recall look, cue or effect', choiceRow(includes, 'Choose stored programming'), p.recallId)}${chosen?.type === 'sequence' ? deskSelect('recallCue', 'Cue', Object.fromEntries(chosen.steps.map((s, i) => [i, (s.number ?? i + 1) + ' ' + (s.name || 'Cue')])), p.recallCue) : ''}</div>
  <div class="actions">${toolBtn('Recall', 'recall', '', '', chosen ? '' : 'disabled')}${toolBtn('Clear selection', 'clear-selection')}${toolBtn('Clear values', 'clear-values')}${toolBtn('Clear programmer', 'clear')}</div></section>`;
}
function deskView(ui) {
  const p = ui.desk,
    data = ui.data,
    selected = data.fixtures.filter((f) => p.selected.includes(f.id));
  const layout = data.layouts?.find((x) => x.id === p.layoutId);
  const presets = data.presets;
  return `<div class="section-head"><h2>Programmer</h2><span class="desk-mode">${ui.deskLive ? 'Live snapshot' : 'Blind programming'}</span></div>
  <div class="desk-shell"><aside class="desk-pools">${pool(ui, 'Groups', data.groups, 'group', 'group')}${pool(
    ui,
    'Colour presets',
    presets.filter((r) => colourKey(r.values) !== 'unchanged' && r.values.brightness_pct == null),
    'preset',
  )}${pool(
    ui,
    'Intensity presets',
    presets.filter((r) => colourKey(r.values) === 'unchanged'),
    'preset',
  )}${pool(
    ui,
    'Combined presets',
    presets.filter((r) => colourKey(r.values) !== 'unchanged' && r.values.brightness_pct != null),
    'preset',
  )}</aside>
  <div class="desk-body"><section><div class="section-head"><h3>Fixture selection</h3><small>${p.selected.length} selected</small></div>${data.layouts?.length ? deskSelect('layoutId', 'Selection layout', choiceRow(data.layouts, 'Patch order'), p.layoutId || '') : ''}
  <div class="actions">${toolBtn('All', 'all')}${toolBtn('Odd', 'odd')}${toolBtn('Even', 'even')}${toolBtn('Invert', 'invert')}${toolBtn('Previous', 'previous')}${toolBtn('Next', 'next')}${toolBtn('Reverse order', 'reverse')}${toolBtn('Clear selection', 'clear-selection')}</div>
  <div class="selection-areas">${deskSelect('area', 'Area', { '': 'Choose area', ...Object.fromEntries([...new Set(data.fixtures.map((f) => f.area).filter(Boolean))].map((a) => [a, a])) }, p.area || '')}${toolBtn('Select area', 'area')}${toolBtn('Select full patch', 'patch')}</div>
  ${layout ? grid(ui, layout.positions) : `<div class="fixture-pad">${data.fixtures.map((f) => fixtureTile(ui, f)).join('') || '<small>Patch lights to start programming.</small>'}</div>`}</section>
  <section><div class="section-head"><h3>Attributes</h3><small>${p.changed ? 'Modified programmer' : 'Current programmer'}</small></div>${lookControls(ui)}</section>
  ${recordTools(ui)}
  <section><h3>Live output</h3><div class="actions">${toolBtn('Preview live snapshot', 'live', '', 'live', !p.ids().length || ui.deskLive ? 'disabled' : '')}${toolBtn('Apply live edits', 'reapply', '', 'live', ui.deskLive ? '' : 'disabled')}${toolBtn('Release', 'release', '', 'halt', ui.deskLive ? '' : 'disabled')}</div><small>Apply live edits releases the current snapshot, restores its fixtures, then auditions the revised programme under a new lease.</small></section></div></div>`;
}
function layoutView(ui) {
  const d = ui.data,
    l = ui.layoutDraft;
  return `<div class="section-head"><h2>Selection layouts</h2>${toolBtn('New layout', 'layout-new', '', 'accent')}</div>
  ${
    l
      ? `<div class="field-grid">${deskInput('layoutName', 'Layout name', l.name)}${deskInput('layoutNum', 'Display number', l.number, 'number', 'min="1" step="1"')}</div>
  <p class="caption">Drag a fixture or select it and choose an empty cell. Positions use the fixture’s stable patch identity.</p>${grid(ui, l.positions, true)}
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
  const key = el.dataset.desk;
  if (!key) return false;
  const v = el.value;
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
    if (!p.source) throw Error('Recall a stored look or cue first.');
    const saved = locate(d.effects, p.source.id, 'source');
    value = editable(saved);
    revision = p.source.revision;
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
  } else {
    const type = p.recordType,
      name = p.recordName.trim();
    if (type !== 'existing_preset' && !name) throw Error('Enter an object or cue name.');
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
    p.clear();
  } else if (action === 'intensity')
    p.apply({ brightness_pct: rangeValue(p.attrPct, 'Intensity', 0, 100) });
  else if (action === 'power') p.apply({ power: p.attrPower || 'on' });
  else if (action === 'colour') {
    const mode = p.attrMode;
    if (mode === 'color_temp_kelvin')
      p.apply({ [mode]: rangeValue(p.attrKelvin, 'Kelvin', 500, 40000, true) });
    else {
      if (!['rgb_color', 'rgbw_color', 'rgbww_color'].includes(mode) || !/^#[a-f\d]{6}$/i.test(p.attrRGB))
        throw Error('Choose an RGB colour.');
      const rgb = p.attrRGB
        .slice(1)
        .match(/../g)
        .map((n) => parseInt(n, 16));
      if (mode !== 'rgb_color') rgb.push(rangeValue(p.attrCold, 'White', 0, 255, true));
      if (mode === 'rgbww_color') rgb.push(rangeValue(p.attrWarm, 'Warm white', 0, 255, true));
      p.apply({ [mode]: rgb });
    }
  } else if (action === 'store' || action === 'update') return store(ui, action === 'update');
  else if (action === 'recall') {
    const row = locate(d.effects, p.recallId, 'stored look or sequence');
    if (p.changed && !window.confirm('Replace the temporary programmer with the stored values?')) return;
    if (['static', 'sequence'].includes(row.type))
      p.recall(row, row.type === 'static' ? 0 : Number(p.recallCue) || 0, d);
    else {
      ui.begin('effects', row);
      ui.view = 'Programmer';
    }
  } else if (action === 'include') {
    ui.view = 'Programmer';
    p.recallId = id;
    p.recallCue = 0;
    ui.notice = 'Choose the cue to recall.';
  } else if (action === 'guided' || action === 'sequence-new') {
    const effect =
      action === 'sequence-new'
        ? { ...draftEffect('Bedtime fade'), name: 'New sequence', progression: 'manual' }
        : draftEffect();
    if (action === 'guided') {
      const g = d.groups.find((g) => g.id === p.group);
      if (g && JSON.stringify(g.fixture_ids) === JSON.stringify(p.selected)) {
        delete effect.fixture_ids;
        effect.group_id = g.id;
      } else effect.fixture_ids = [...p.selected];
    }
    ui.begin('effects', effect);
    if (action === 'guided') ui.view = 'Programmer';
    ui.dirty = true;
    ui.render();
    return;
  } else if (action === 'live' || action === 'reapply') {
    const effect = p.asEffect(),
      epoch = ui.stopEpoch,
      gen = ui.generation;
    const plan = await ui.api('control', { action: 'simulate', effect });
    const mode = ui.hasAttribute('demo') ? 'simulated' : 'real';
    if (
      epoch !== ui.stopEpoch ||
      !window.confirm(
        [
          'Audition ' +
            plan.fixture_ids.length +
            ' ' +
            mode +
            ' fixtures? The snapshot expires after ' +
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
  } else if (action === 'layout-use') {
    p.layoutId = id;
    ui.view = 'Programmer';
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
    if (
      !window.confirm(
        'Stop active GrandHA output and restore the affected fixtures to their captured states?',
      )
    )
      return;
    ui.stopEpoch = (ui.stopEpoch || 0) + 1;
    await ui.control('restore_normal');
    ui.deskLive = null;
    ui.liveId = null;
  }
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
    text: 'Open Patch to discover lights and patch individual fixtures. In Programmer, select fixtures or a group, apply attributes and Store a look. Use Build step effect for a chase. Assign stored programming to an occasion page in Playbacks. Use the effect switch in Home Assistant automations. Stop All ends GrandHA output. Restore normal lighting requests restoration for the fixtures that GrandHA still controls.',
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
      if (gen === this.generation) this.fail(err);
    }
  }
  async api(command, data = {}) {
    if (!this._hass) throw Error('Home Assistant connection is unavailable.');
    return await this._hass.callWS({ type: 'lighting_studio/' + command, ...data });
  }
  async reload(force = false) {
    const serial = (this.fetchSerial = (this.fetchSerial || 0) + 1);
    const gen = this.generation;
    const data = await this.api('bootstrap');
    if (serial !== this.fetchSerial || gen !== this.generation || !this.isConnected) return;
    if (data.api_version !== 1)
      throw Error('This panel needs API version 1. Reload Home Assistant and refresh the browser.');
    const wasOffline = this.offline;
    this.offline = false;
    if (wasOffline) this.error = '';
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
    if ((!this.draft && !this.settingsDraft && !reviewingHelp) || force || wasOffline || expired)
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
    if (live) live.hidden = !this.data.playbacks.some((p) => p.preview);
  }
  render() {
    const demo = this.hasAttribute('demo');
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
    this.shadowRoot.innerHTML = `<style>${panelStyles}</style><div class="shell">
    <header class="mast"><button class="mobile-menu" aria-label="Toggle navigation" data-act="menu" aria-expanded="${!!this.mobileNav}">☰</button>
    ${!demo ? '<button data-act="ha-menu" class="ha-menu" aria-label="Open Home Assistant menu">☰</button>' : ''}
    <div class="brand"><i aria-hidden="true"><b></b><b></b><b></b><b></b></i>GrandHA${demo ? '<small class="demo-short">Demo</small>' : ''}</div><span class="environment">${demo ? 'Demo simulation' : 'Lighting studio'}</span>
    <div class="mast-actions"><span class="health"><i></i>${this.offline ? 'Disconnected' : d ? 'Engine ' + e(d.diagnostics.health || (d.playbacks.length ? 'active' : 'ready')) : 'Connecting'}</span><span class="active" data-active>${d?.playbacks?.length ?? 0} active</span>${btn('■ Stop All', 'stop-all', '', 'stopall', d ? '' : 'disabled')}</div></header>
    <div class="body"><nav aria-label="Workspace" class="${this.mobileNav ? 'show' : ''}"><div class="nav-head">Workspace</div>${!demo ? '<button class="mobile-home" data-act="ha-menu">Home Assistant menu</button>' : ''}${views.map((v, i) => `<button data-act="nav" data-id="${v}" ${this.view === v ? 'aria-current="page"' : ''}><span aria-hidden="true">${icons[i]}</span>${v}</button>`).join('')}</nav>
    <main><div class="banner-error" role="alert" ${this.error ? '' : 'hidden'}>${e(this.error || '')}${this.conflict ? btn('Reload saved version', 'reload-draft') : btn('Retry connection', 'reconnect')}${btn('Dismiss', 'dismiss')}</div>
    <div class="banner-live" data-live-banner ${d?.playbacks?.some((p) => p.preview) ? '' : 'hidden'}>${demo ? 'Simulated live preview active' : 'Live preview controls real fixtures'} ${btn('Open playbacks', 'nav', 'Playbacks')} ${btn('Stop previews', 'stop-previews', '', 'halt')}</div>
    <div role="status" class="notice" ${this.notice ? '' : 'hidden'}>${e(this.notice || '')}</div>${page}</main></div>
    <footer><span class="footer-brand">GRANDHA</span><span>${e(this.view)}</span><span>${this.draft?.fixture_ids?.length ?? (this.draft?.group_id && d ? targetRows(this.draft, d).length : this.desk.selected.length)} selected</span><span data-foot-active>${d?.playbacks?.length ?? 0} playbacks</span></footer></div>`;
    if (sameView) {
      this.shadowRoot.querySelector('main').scrollTop = scroll;
      const replacement = selector ? this.shadowRoot.querySelector(selector) : null;
      if (replacement && !replacement.disabled) {
        replacement.focus({ preventScroll: true });
        if (caret != null && replacement.setSelectionRange) replacement.setSelectionRange(caret, caret);
      }
    }
    if (this.plan) this.paint();
  }
  haltSim() {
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
    if (deskInputEvent(this, el, commit)) return;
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
    this.haltSim();
    this.draft = null;
    this.kind = null;
    this.settingsDraft = null;
    this.conflict = false;
    this.dirty = false;
    this.notice = '';
    this.error = '';
    return true;
  }
  begin(kind, row, dupe = false) {
    this.kind = kind;
    this.draftRevision = this.data.revision;
    this.view =
      kind === 'fixtures'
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
    this.dirty = !row || dupe;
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
  async simulate(effect = this.draft) {
    validatedDraft(effect, 'effects');
    const version = this.editVersion;
    effect = structuredClone(effect);
    const plan = await this.api('control', { action: 'simulate', effect });
    if (!this.draft || version !== this.editVersion) return;
    this.haltSim();
    this.plan = plan;
    this.previewFixtures = structuredClone(this.data.fixtures);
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
    const rows = this.plan.fixture_ids.map((id) => this.previewFixtures.find((f) => f.id === id));
    let sample;
    this.shadowRoot.querySelectorAll('[data-tile]').forEach((el, i) => {
      if (!rows[i]) return;
      sample = fixtureSample(
        samplePlan,
        i,
        elapsed,
        rows[i],
        sampleDefinition,
        window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      );
      const emitter = el.querySelector('.tile-emitter');
      emitter.style.backgroundColor = sample.color;
      emitter.style.opacity = sample.on ? Math.max(0.04, sample.brightness / 100) : 0.03;
      el.querySelector('[data-pct]').textContent = sample.on ? sample.brightness + '%' : 'Off';
    });
    const reachedLimit = cue
      ? this.plan.max_duration != null && this.manualTotal + clock >= this.plan.max_duration
      : sample?.done;
    if (reachedLimit && this.simPlaying) {
      this.simCompleted = true;
      this.simPlaying = false;
      this.simTime = clock;
      this.render();
      return;
    }
    const status = this.shadowRoot.querySelector('[data-sim-state]');
    if (status)
      status.textContent =
        (this.simCompleted ? 'Complete' : this.simPlaying ? 'Running' : 'Paused') +
        ' · Step ' +
        ((sample?.step ?? 0) + 1) +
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
    if (action === 'save') {
      const invalid = this.shadowRoot.querySelector('input:invalid');
      if (invalid) {
        invalid.reportValidity();
        return;
      }
      const value = structuredClone(validatedDraft(d, this.kind));
      const version = this.editVersion;
      if (this.kind === 'effects') await this.api('control', { action: 'simulate', effect: value });
      if (version !== this.editVersion) {
        this.notice = 'Draft changed during validation. Save again to use the latest values.';
        this.render();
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
