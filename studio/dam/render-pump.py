from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-dev-shm-usage"])
    page = browser.new_page(viewport={"width": 560, "height": 750}, device_scale_factor=1, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((root / "pump-render.html").as_uri())
    page.wait_for_function("document.documentElement.dataset.loaded === 'true'", timeout=30000)
    page.wait_for_timeout(350)
    page.locator("canvas").screenshot(path=str(root / "pump-thumbnail.png"))
    page.locator("#front").click()
    page.wait_for_timeout(150)
    page.locator("#back").click()
    page.wait_for_timeout(150)
    assert not errors, errors
    print("Pump viewer loaded and rendered; front/rear controls passed.")
    browser.close()
