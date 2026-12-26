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
    page.close()
    station = browser.new_page(viewport={"width": 1050, "height": 720}, device_scale_factor=1)
    errors = []
    station.on("pageerror", lambda e: errors.append(str(e)))
    station.goto((root.parent.parent / "scene/station01/dist/stations/hell.html").as_uri())
    station.wait_for_function("document.documentElement.dataset.hellPump === '11' && document.documentElement.dataset.hellPortal === '10'", timeout=30000)
    station.wait_for_timeout(600)
    from PIL import Image
    from io import BytesIO
    png = station.locator("canvas").first.screenshot()
    Image.open(BytesIO(png)).convert("RGB").save(root / "hell-station-thumbnail.webp", "WEBP", quality=88)
    assert not errors, errors
    print("HELL station: Pump 11 and Portal v10 loaded; actual scene rendered.")
    browser.close()
