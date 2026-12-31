from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-dev-shm-usage"])
    page = browser.new_page(viewport={"width": 560, "height": 750}, device_scale_factor=1, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: (errors.append(str(e)), print("Pump page error:", e, flush=True)))
    page.on("console", lambda m: print("Pump console:", m.text, flush=True) if m.type == "error" else None)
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
    goalpost=browser.new_page(viewport={"width":560,"height":750},device_scale_factor=1)
    goalpost.goto((root / "goalpost-render.html").as_uri())
    goalpost.wait_for_function("document.documentElement.dataset.loaded === 'true' && document.documentElement.dataset.hellPortal === '2' && document.documentElement.dataset.hellSignPosts === '1'",timeout=30000)
    goalpost.wait_for_timeout(350)
    from PIL import Image
    from io import BytesIO
    Image.open(BytesIO(goalpost.locator('canvas').screenshot())).convert('RGB').save(root / 'goalpost-thumbnail.webp','WEBP',quality=88)
    goalpost.locator('#back').click()
    goalpost.close()
    import json
    showroom=browser.new_page()
    showroom.goto((root / "arredi-render.html").as_uri())
    thumbs=showroom.evaluate("window.thumbnails()")
    expected=json.loads((root.parent.parent / "scene/station01/hell-approved.json").read_text())
    assert set(thumbs)==set(expected), {"missing":sorted(set(expected)-set(thumbs)), "unexpected":sorted(set(thumbs)-set(expected))}
    assert all(str(i) in thumbs for i in range(111,148)), "Missing patch 50–54 asset previews"
    assert all(v.startswith("data:image/webp") for v in thumbs.values()), "Invalid thumbnail format"
    (root / "arredi-thumbs.json").write_text(json.dumps(thumbs))
    showroom.close()
    station = browser.new_page(viewport={"width": 1050, "height": 720}, device_scale_factor=1)
    errors = []
    station.on("pageerror", lambda e: (errors.append(str(e)), print("Station page error:", e, flush=True)))
    station.on("console", lambda m: print("Station console:", m.text, flush=True) if m.type == "error" else None)
    station.goto((root.parent.parent / "scene/station01/dist/stations/hell.html").as_uri() + "?test=1")
    from check54 import check54
    check54(station,errors,root)
    station.close()
    for identity in ("04","fossil","gasino","exx"):
        station = browser.new_page(viewport={"width":1050,"height":720},device_scale_factor=1)
        errors = []
        station.on("pageerror", lambda e: (errors.append(str(e)),print("Station page error:",e,flush=True)))
        station.goto((root.parent.parent / "scene/station01/dist/stations" / (identity+".html")).as_uri())
        station.wait_for_function("document.documentElement.dataset.trafficTruck === 'exit' && document.documentElement.dataset.trafficFlow === 'right-in-left-out'",timeout=30000)
        station.wait_for_timeout(300)
        png=station.locator("canvas").first.screenshot()
        Image.open(BytesIO(png)).convert("RGB").save(root / (identity+"-station-thumbnail.webp"),"WEBP",quality=88)
        assert not errors,errors
        print("Master traffic verified:",identity,flush=True)
        station.close()
    browser.close()
