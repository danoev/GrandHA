"""Open GrandHA inside the real HA frontend, in a new loopback-only test installation.

Run from the repository root with PYTHONPATH=. and the optional Playwright package.
The browser profile and generated authentication session exist only for this run.
"""

import argparse
import asyncio
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.async_api import async_playwright, expect
from test_homeassistant_runtime import TestHome


async def check_panel(*, screenshots: bool = False) -> None:
    with TemporaryDirectory(prefix="grandha-panel-") as tmp:
        home = TestHome(Path(tmp))
        async with home.running():
            await home.onboard()
            for step in ("core_config", "analytics"):
                await home.http("POST", "/api/onboarding/" + step, json={})
            await home.http(
                "POST",
                "/api/onboarding/integration",
                json={"client_id": home.url + "/", "redirect_uri": home.url + "/"},
            )
            await home.install()
            async with home.connection() as ws:
                # Confirm the test home's new loopback HTTP configuration before
                # HA opens its own connection-confirmation dialog over the panel.
                http_config = await home.call(ws, "http/config")
                if http_config["pending"]:
                    await home.call(ws, "http/config/promote")
                await home.wait_for(lambda: home.call(ws, "get_panels"), lambda p: "grandha" in p)
            async with async_playwright() as playwright:
                browser = await playwright.chromium.launch(
                    channel="chrome", executable_path=os.getenv("CHROME_BIN") or None, headless=True
                )
                page = await browser.new_page(viewport={"width": 1440, "height": 900})

                async def local_only(route):
                    if urlsplit(route.request.url).netloc == urlsplit(home.url).netloc:
                        await route.continue_()
                    else:
                        await route.abort()

                await page.route("**/*", local_only)
                try:
                    # Use the normal HA session issued to this test owner by onboarding.
                    token_json = json.dumps(home.browser_tokens)
                    await page.add_init_script(
                        "localStorage.setItem('hassTokens'," + json.dumps(token_json) + ");"
                    )
                    await page.goto(home.url + "/grandha")
                    panel = page.locator("grandha-panel")
                    await panel.get_by_role("heading", name="System overview").wait_for(timeout=35000)
                    await panel.get_by_role("button", name="Discover fixtures").click()
                    row = panel.get_by_role("row").filter(has_text="light.studio_lamp_1")
                    await row.get_by_role("button", name="Patch", exact=True).click()
                    await row.get_by_role("button", name="Identify", exact=True).wait_for()
                    async with home.connection() as ws:
                        boot = await home.call(ws, "lighting_studio/bootstrap")
                        assert len(boot["fixtures"]) == 1
                        assert boot["fixtures"][0]["state"] != "on"
                        await panel.get_by_role("button", name="Programmer", exact=True).click()
                        view = panel.locator('[data-act="desk-workspace-view"]')
                        await view.and_(panel.locator('[data-id="worksheet"]')).click()
                        fixture = panel.locator('[data-act="desk-fixture"]')
                        await fixture.focus()
                        await page.keyboard.press("Space")
                        assert await fixture.get_attribute("aria-pressed") == "true"
                        await panel.locator('[data-desk="attrPct"]').fill("42")
                        await panel.locator('[data-act="desk-intensity"]').click()
                        await expect(fixture).to_contain_text("42%")
                        fixture_id = boot["fixtures"][0]["id"]
                        for mode in ("layout", "worksheet"):
                            await view.and_(panel.locator(f'[data-id="{mode}"]')).click()
                            await expect(fixture).to_have_attribute("data-id", fixture_id)
                            await expect(fixture).to_have_attribute("aria-pressed", "true")
                            await expect(fixture).to_contain_text("42%")
                        colours = {}
                        for theme in ("light", "dark"):
                            await page.emulate_media(color_scheme=theme)
                            await expect(panel).to_have_css("color-scheme", theme)
                            colours[theme] = await panel.locator("main").evaluate(
                                "el => getComputedStyle(el).color"
                            )
                        assert colours["dark"] != colours["light"]
                        if screenshots:
                            dest = Path(__file__).resolve().parents[1] / "docs/design/consolidated"
                            dest.mkdir(parents=True, exist_ok=True)
                            await panel.get_by_role("heading", name="Programmer", exact=True).click()
                            await page.mouse.move(4, 4)
                            await page.screenshot(
                                path=dest / "home-assistant-sidebar.png", animations="disabled"
                            )
                        await page.set_viewport_size({"width": 390, "height": 844})
                        menu = panel.get_by_role("button", name="Toggle navigation")
                        await menu.click()
                        await panel.locator('nav [data-act="ha-menu"]').wait_for()
                        await page.keyboard.press("Escape")
                        assert await menu.get_attribute("aria-expanded") == "false"
                        assert await panel.locator('[data-act="stop-all"]').is_visible()
                        updated = await home.call(ws, "lighting_studio/bootstrap")
                        assert updated["fixtures"][0]["state"] == boot["fixtures"][0]["state"]
                        assert updated["diagnostics"]["commands"] == boot["diagnostics"]["commands"]
                        assert not updated["playbacks"]
                    print(
                        "Real Home Assistant sidebar passed patch, keyboard selection, shared worksheet/layout values, light/dark themes and phone navigation."
                    )
                except Exception:
                    print("Last browser location:", page.url.split("?")[0])
                    print("Visible headings:", (await page.get_by_role("heading").all_text_contents())[:12])
                    raise
                finally:
                    await browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--screenshots", action="store_true", help="Capture the synthetic test sidebar")
    asyncio.run(check_panel(screenshots=parser.parse_args().screenshots))
