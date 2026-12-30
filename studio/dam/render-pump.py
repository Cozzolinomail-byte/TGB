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
    station.wait_for_function("document.documentElement.dataset.hellParkerSpawnClear === 'true' && Number(document.documentElement.dataset.hellParkerSpawn.split(',')[0]) >= 2.95 && document.documentElement.dataset.hellDiner === 'three-quarter' && document.documentElement.dataset.hellBackstage === 'bathroom' && Number(document.documentElement.dataset.hellOpeningWidth) >= 1.6 && document.documentElement.dataset.hellStageHeight === '0.35' && document.documentElement.dataset.hellCocktailTables === '3' && document.documentElement.dataset.hellProps === '132' && document.documentElement.dataset.hellOpenAccordion === '3' && document.documentElement.dataset.hellWarehousePendants === '2' && document.documentElement.dataset.hellServiceDress === '54' && document.documentElement.dataset.hellSafetySigns === '13' && document.documentElement.dataset.hellDoorPlaques === '4-mounted' && document.documentElement.dataset.hellRearAsphalt === '44x13.6' && document.documentElement.dataset.hellReturnGrade === 'west-0.75-to-0' && document.documentElement.dataset.hellWarehouseFan === '147' && document.documentElement.dataset.hellRampCurb === 'red-yellow' && document.documentElement.dataset.hellLandingContinuous === 'full-width-ramp-clear' && document.documentElement.dataset.hellPriceBoard === 'median-road-facing' && document.documentElement.dataset.hellRoadPaint === '54b-rebuilt' && document.documentElement.dataset.hellDish === 'roof-front-visible' && document.documentElement.dataset.hellParking === '54b-west-facing-rear' && document.documentElement.dataset.hellVerticalSigns === '12' && document.documentElement.dataset.hellStorageDress === 'stocked-vintage' && document.documentElement.dataset.hellTirePlanters === '5' && document.documentElement.dataset.hellLadderRoofFeet === '2' && document.documentElement.dataset.hellDesertFlora === 'shared-seven-species' && document.documentElement.dataset.hellCeilingPanels === 'red-grid' && document.documentElement.dataset.hellWashTiles === 'white-band-3-drains' && document.documentElement.dataset.hellGardenBeds === '5' && document.documentElement.dataset.hellRamp === 'metal-closed' && document.documentElement.dataset.hellRearDoor === 'ribbed-panic-bar' && document.documentElement.dataset.hellRailFlanges === 'true' && document.documentElement.dataset.hellReflectiveFinish === 'matched-smoke' && document.documentElement.dataset.hellCarWashSign === 'vector-neon' && document.documentElement.dataset.hellGuideProfile === 'trapezoid' && document.documentElement.dataset.hellCamerasMounted === '6' && document.documentElement.dataset.hellCarWashArtwork === 'reference-trace' && document.documentElement.dataset.hellMountedExtinguishers === '7' && document.documentElement.dataset.hellOilDrums === '4' && document.documentElement.dataset.hellLanding === '2.55' && document.documentElement.dataset.hellLadderCage === '4' && document.documentElement.dataset.hellMatchingDoors === 'true' && document.documentElement.dataset.hellBins === '5' && document.documentElement.dataset.hellBathMirrors === '3-shared' && document.documentElement.dataset.hellCornerReflection === 'environment' && document.documentElement.dataset.hellCeilingLights === '7' && document.documentElement.dataset.hellPoleSpots === '6' && document.documentElement.dataset.hellSandwichBoards === '2' && document.documentElement.dataset.hellLandscape === 'three-depths' && document.documentElement.dataset.hellDesertLimit === '34,-24,40' && document.documentElement.dataset.hellAsphalt === 'worn' && document.documentElement.dataset.hellRetailStock === 'grouped-sku' && document.documentElement.dataset.hellCounterPromo === 'fixed-wordmark' && document.documentElement.dataset.hellMiniNeon === 'animated' && document.documentElement.dataset.hellCurtain === 'rounded-corner' && document.documentElement.dataset.hellRearVent === 'tilt-open' && document.documentElement.dataset.hellBathThreshold === 'single' && document.documentElement.dataset.hellToiletRolls === '2' && document.documentElement.dataset.hellUnion === 'USA' && document.documentElement.dataset.hellBathTiles === 'continuous-1.68' && document.documentElement.dataset.hellBathFloor === 'red-black-0.25' && document.documentElement.dataset.hellMakeupStool === '1' && document.documentElement.dataset.hellSinkBowls === 'closed' && document.documentElement.dataset.hellDryer === 'side-wall' && document.documentElement.dataset.hellBathCirculation === 'clear' && document.documentElement.dataset.hellBathStalls === '2' && document.documentElement.dataset.hellBathWidth === '4.50' && document.documentElement.dataset.hellPublicWcDoor === 'none' && document.documentElement.dataset.hellDressingDoor === 'closed' && document.documentElement.dataset.hellBathSinks === '3' && document.documentElement.dataset.hellWigCount === '1' && document.documentElement.dataset.hellLitMirrorCount === '1' && document.documentElement.dataset.hellVanityBasins === 'unobstructed' && document.documentElement.dataset.hellStallGap === '0.22' && document.documentElement.dataset.hellStallThickness === '0.03' && document.documentElement.dataset.hellStallLayout === 'side-by-side' && document.documentElement.dataset.hellBathDoorX === '0.20' && document.documentElement.dataset.hellCostumeFinishes === 'latex-sequins' && document.documentElement.dataset.hellCleaningCart === 'bathroom' && document.documentElement.dataset.hellDressingProps === '3' && document.documentElement.dataset.hellPublicWcAccess === 'clear' && document.documentElement.dataset.hellRoundedCounter === 'true' && document.documentElement.dataset.hellGondolaDepth === '0.44' && document.documentElement.dataset.hellWallShelves === '1' && document.documentElement.dataset.hellGondolaLoops === 'clear' && document.documentElement.dataset.hellClubApproach === 'clear' && document.documentElement.dataset.hellRetailHeight === '1.80' && document.documentElement.dataset.hellSexyShop === 'bathroom-wall' && document.documentElement.dataset.hellGondolas === '2' && document.documentElement.dataset.hellGondolaLength === '1.50' && document.documentElement.dataset.hellCentreAisle === 'clear' && document.documentElement.dataset.hellStorageDoor === '3.80' && document.documentElement.dataset.hellRoundedCorner === '12' && Number(document.documentElement.dataset.hellDiscoOffset) > 1 && document.documentElement.dataset.hellWalk === '7' && document.documentElement.dataset.hellPump === '11' && document.documentElement.dataset.hellPumpCount === '3' && document.documentElement.dataset.hellIslandCount === '3' && document.documentElement.dataset.hellPortal === '2' && document.documentElement.dataset.hellSignPosts === '1' && document.documentElement.dataset.hellBitumen === '2' && Number(document.documentElement.dataset.hellRoofLadder) >= 16 && document.documentElement.dataset.hellShopSigns === '4' && document.documentElement.dataset.hellSmoothRoofs === '2' && document.documentElement.dataset.hellRedTrim === '2' && document.documentElement.dataset.trafficTruck === 'exit' && document.documentElement.dataset.trafficFlow === 'right-in-left-out' && document.documentElement.dataset.hellGuardCount === '6' && document.documentElement.dataset.hellIslandColumns === '4' && document.documentElement.dataset.hellRaisedLogos === '4'", timeout=30000)
    # Inspect scene geometry, not just revision labels. The packed station keeps its embedded layout.
    station.wait_for_function("window.test?.scene?.isScene === true", timeout=30000)
    paint = station.evaluate("""() => {
      const scene=window.test.scene;
      const result={legacy:[],labels:[],arrows:[],stalls:[],access:[],edges:[]};
      scene.traverse(m=>{
        if(m.userData.id===60 || m.name==="Linea di raccordo svolta" || m.name==="Parcheggio · linea stallo")result.legacy.push(m.name);
        const t=m.userData.hellPaint54b;
        if(t==="legend")result.labels.push(m.name.replace("Segnaletica · ",""));
        if(t==="arrow")result.arrows.push([m.position.x,m.position.z,m.rotation.y]);
        if(t==="stall")result.stalls.push([m.position.x,m.position.z]);
        if(t==="access")result.access.push(m.position.x);
        if(t==="edge")result.edges.push(m.name);
      });
      return result;
    }""")
    assert not paint["legacy"], paint
    assert set(paint["labels"])=={"ENTER","SLOW","CAR WASH","NO TRUCK","DIESEL","TRUCK","TRUCK EXIT","EXIT","STOP"}, paint
    assert len(paint["arrows"])==13 and len(paint["stalls"])==20 and len(paint["access"])==7 and len(paint["edges"])==5, paint
    assert all(x < -5.9 for x,z in paint["stalls"]), paint
    assert not any(-14.5 < z < -6 for x,z in paint["stalls"]), paint
    print("HELL 54B: legacy markings absent, nine legends, 13 arrows, 20 parking stripes, no parking on west return.",flush=True)
    station.wait_for_timeout(600)
    from PIL import Image
    from io import BytesIO
    png = station.locator("canvas").first.screenshot()
    Image.open(BytesIO(png)).convert("RGB").save(root / "hell-station-thumbnail.webp", "WEBP", quality=88)
    assert not errors, errors
    print("HELL Vestizione 54B: vintage back office, nine US signs, aligned parking, shared desert flora, tyre planters, rooftop handrails, open neon without mesh backing; ceiling grid and services, fixed Squirt wordmark, packaged ice cabinet, desert planters, wash tiles and drains, steel ramp and rear door; trapezoidal wheel guides, six mounted cameras, reference-traced car wash artwork; vector car-wash neon, mounted extinguishers, ribbed drums, expanded landing and cage ladder; five red PUSH bins, including shop and car wash; red rectangular swing-top bins with raised PUSH lettering; grouped SKU facings, two A-frame signs, ceiling luminaires, six pole spot heads, mirror-tile disco ball, shared bathroom reflector and curved environment reflection; stocked off-white shelves, wall-mounted adult rack, corner latex curtain, animated miniature sign and rotating display, worn asphalt, desert landscape; union notice, original neon woman artwork, tilt window, single threshold and simplified stall supports; one wig beside the basins, matching thick frames and one Hollywood mirror; continuous tile cladding, red doors, red-black floor, closed sink bowls, vanity stool and reflective drapes; wheeled janitorial bucket with wringer, worn mop and cleaning supplies in bathroom; side-by-side suspended stalls, classic toilets, triple vanity, coordinated glossy stagewear; curved counter, expanded bathroom, doorless public WC, occupied dressing cubicle and twin vanity; slim gondolas, circulation loops, wall shelves and uniform retail heights; two empty tapered gondolas, clear centre aisle and relocated storage door; rounded nightclub glazing, 50 props and offset disco ball; clear Parker spawn in entrance aisle; 270 degree booth, bathroom-facing opening, clear geometric approach, three tables and centred raised stage; goalpost v2, bitumen roof tops and rear iron ladder; walkable sidewalk, three Pump 11 instances, three long islands, four columns integrated, six U guards, four extruded fascia logos, entrance-side portal; actual scene rendered.")
    # Exercise the actual review UI on the existing station, not a separate sign demo.
    station.locator("#review").click()
    station.wait_for_function("Number(document.documentElement.dataset.signCensusCount) === 43")
    station.locator("#signCensusOpen").click()
    station.locator("#signCensus").wait_for(state="visible")
    options=station.locator("#signCensus select option").evaluate_all("(opts)=>opts.map(o=>({key:o.value,label:o.textContent}))")
    assert len({o["key"] for o in options})==len(options)
    family=next(o["key"] for o in options if o["key"].startswith("hell-141-"))
    station.locator("#signCensus select").select_option(family)
    station.locator("#signCensus").get_by_role("button", name="Spostare", exact=True).click()
    station.locator("#signCensus textarea[aria-label='Nota sul cartello']").fill("Test censimento")
    station.locator("#signCensus").get_by_role("button", name="Esporta", exact=True).click()
    report=__import__("json").loads(station.locator("#censusExport").input_value())
    assert len(report["signs"])==len(options)==43
    from collections import Counter
    counts=Counter(o["asset"] for o in report["signs"])
    assert all(counts[i]==0 for i in [81,97,101,110,128,129,130,146]), counts
    assert counts[136]==1 and counts[138]==1 and counts[137]==3 and counts[125]==4 and counts[126]==4
    assert any(o["asset"]==109 and o["mount"]=="Palo ENTER" for o in report["signs"])
    assert any(o["asset"]==144 and o["mount"]=="Palo EXIT" for o in report["signs"])
    assert any(o["asset"]==134 and abs(o["xyz"][0]-3.8)<.01 for o in report["signs"])
    assert report["version"]=="HELL 54 · censimento"
    assert any(o["key"]==family and o.get("status")=="Spostare" and o.get("note")=="Test censimento" for o in report["signs"])
    assert any(o["asset"]==133 and o["mount"]=="Porta bagno" for o in report["signs"])
    station.locator("#signCensus").get_by_role("button", name="Pianta", exact=True).click()
    station.locator("#censusPins").wait_for(state="visible")
    assert station.locator("#censusPins button").count()==len(options)
    station.locator("#signCensus").get_by_role("button", name="Chiudi", exact=True).click()
    assert not errors, errors
    print("Censimento HELL: ",len(options),"istanze reali, selezione, decisione, nota, JSON, pianta verificati.",flush=True)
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
