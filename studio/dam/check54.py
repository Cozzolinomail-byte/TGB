def check54(station,errors,root=None):
    station.wait_for_function("document.documentElement.dataset.hellParkerSpawnClear === 'true' && Number(document.documentElement.dataset.hellParkerSpawn.split(',')[0]) >= 2.95 && document.documentElement.dataset.hellDiner === 'three-quarter' && document.documentElement.dataset.hellBackstage === 'bathroom' && Number(document.documentElement.dataset.hellOpeningWidth) >= 1.6 && document.documentElement.dataset.hellStageHeight === '0.35' && document.documentElement.dataset.hellCocktailTables === '3' && document.documentElement.dataset.hellProps === '132' && document.documentElement.dataset.hellOpenAccordion === '3' && document.documentElement.dataset.hellWarehousePendants === '2' && document.documentElement.dataset.hellServiceDress === '54' && document.documentElement.dataset.hellSafetySigns === '13' && document.documentElement.dataset.hellDoorPlaques === '4-mounted' && document.documentElement.dataset.hellRearAsphalt === '44x13.6' && document.documentElement.dataset.hellReturnGrade === 'both-0.75-to-0' && document.documentElement.dataset.hellWarehouseFan === '147' && document.documentElement.dataset.hellRampCurb === 'red-yellow' && document.documentElement.dataset.hellLandingContinuous === 'stairs-only' && document.documentElement.dataset.hellPriceBoard === 'median-road-facing' && document.documentElement.dataset.hellRoadPaint === '54e-worn' && document.documentElement.dataset.hellDish === 'roof-front-visible' && document.documentElement.dataset.hellParking === '54f-access' && document.documentElement.dataset.hellVerticalSigns === '13' && document.documentElement.dataset.hellStorageDress === 'stocked-vintage' && document.documentElement.dataset.hellTirePlanters === '5' && document.documentElement.dataset.hellLadderRoofFeet === '2' && document.documentElement.dataset.hellDesertFlora === 'shared-seven-species' && document.documentElement.dataset.hellCeilingPanels === 'red-grid' && document.documentElement.dataset.hellWashTiles === 'white-band-3-drains' && document.documentElement.dataset.hellGardenBeds === '5' && document.documentElement.dataset.hellRamp === 'metal-closed' && document.documentElement.dataset.hellRearDoor === 'ribbed-panic-bar' && document.documentElement.dataset.hellRailFlanges === 'true' && document.documentElement.dataset.hellReflectiveFinish === 'matched-smoke' && document.documentElement.dataset.hellCarWashSign === 'vector-neon' && document.documentElement.dataset.hellGuideProfile === 'trapezoid' && document.documentElement.dataset.hellCamerasMounted === '6' && document.documentElement.dataset.hellCarWashArtwork === 'reference-trace' && document.documentElement.dataset.hellMountedExtinguishers === '7' && document.documentElement.dataset.hellOilDrums === '4' && document.documentElement.dataset.hellLanding === '2.55' && document.documentElement.dataset.hellLadderCage === '4' && document.documentElement.dataset.hellMatchingDoors === 'true' && document.documentElement.dataset.hellBins === '5' && document.documentElement.dataset.hellBathMirrors === '3-shared' && document.documentElement.dataset.hellCornerReflection === 'environment' && document.documentElement.dataset.hellCeilingLights === '7' && document.documentElement.dataset.hellPoleSpots === '6' && document.documentElement.dataset.hellSandwichBoards === '2' && document.documentElement.dataset.hellLandscape === 'three-depths' && document.documentElement.dataset.hellDesertLimit === '34,-24,40' && document.documentElement.dataset.hellAsphalt === 'worn' && document.documentElement.dataset.hellRetailStock === 'grouped-sku' && document.documentElement.dataset.hellCounterPromo === 'fixed-wordmark' && document.documentElement.dataset.hellMiniNeon === 'animated' && document.documentElement.dataset.hellCurtain === 'rounded-corner' && document.documentElement.dataset.hellRearVent === 'tilt-open' && document.documentElement.dataset.hellBathThreshold === 'single' && document.documentElement.dataset.hellToiletRolls === '2' && document.documentElement.dataset.hellUnion === 'USA' && document.documentElement.dataset.hellBathTiles === 'continuous-1.68' && document.documentElement.dataset.hellBathFloor === 'red-black-0.25' && document.documentElement.dataset.hellMakeupStool === '1' && document.documentElement.dataset.hellSinkBowls === 'closed' && document.documentElement.dataset.hellDryer === 'side-wall' && document.documentElement.dataset.hellBathCirculation === 'clear' && document.documentElement.dataset.hellBathStalls === '2' && document.documentElement.dataset.hellBathWidth === '4.50' && document.documentElement.dataset.hellPublicWcDoor === 'none' && document.documentElement.dataset.hellDressingDoor === 'closed' && document.documentElement.dataset.hellBathSinks === '3' && document.documentElement.dataset.hellWigCount === '1' && document.documentElement.dataset.hellLitMirrorCount === '1' && document.documentElement.dataset.hellVanityBasins === 'unobstructed' && document.documentElement.dataset.hellStallGap === '0.22' && document.documentElement.dataset.hellStallThickness === '0.03' && document.documentElement.dataset.hellStallLayout === 'side-by-side' && document.documentElement.dataset.hellBathDoorX === '0.20' && document.documentElement.dataset.hellCostumeFinishes === 'latex-sequins' && document.documentElement.dataset.hellCleaningCart === 'bathroom' && document.documentElement.dataset.hellDressingProps === '3' && document.documentElement.dataset.hellPublicWcAccess === 'clear' && document.documentElement.dataset.hellRoundedCounter === 'true' && document.documentElement.dataset.hellGondolaDepth === '0.44' && document.documentElement.dataset.hellWallShelves === '1' && document.documentElement.dataset.hellGondolaLoops === 'clear' && document.documentElement.dataset.hellClubApproach === 'clear' && document.documentElement.dataset.hellRetailHeight === '1.80' && document.documentElement.dataset.hellSexyShop === 'bathroom-wall' && document.documentElement.dataset.hellGondolas === '2' && document.documentElement.dataset.hellGondolaLength === '1.50' && document.documentElement.dataset.hellCentreAisle === 'clear' && document.documentElement.dataset.hellStorageDoor === '3.80' && document.documentElement.dataset.hellRoundedCorner === '12' && Number(document.documentElement.dataset.hellDiscoOffset) > 1 && document.documentElement.dataset.hellWalk === '6' && document.documentElement.dataset.hellPump === '11' && document.documentElement.dataset.hellPumpCount === '3' && document.documentElement.dataset.hellIslandCount === '3' && document.documentElement.dataset.hellPortal === '2' && document.documentElement.dataset.hellSignPosts === '1' && document.documentElement.dataset.hellBitumen === '2' && Number(document.documentElement.dataset.hellRoofLadder) >= 16 && document.documentElement.dataset.hellShopSigns === '4' && document.documentElement.dataset.hellSmoothRoofs === '2' && document.documentElement.dataset.hellRedTrim === '2' && document.documentElement.dataset.trafficTruck === 'exit' && document.documentElement.dataset.trafficFlow === 'right-in-left-out' && document.documentElement.dataset.hellGuardCount === '6' && document.documentElement.dataset.hellIslandColumns === '4' && document.documentElement.dataset.hellRaisedLogos === '4'", timeout=30000)
    # Inspect scene geometry, not just revision labels. The packed station keeps its embedded layout.
    station.wait_for_function("window.test?.scene?.isScene === true", timeout=30000)
    paint = station.evaluate("""() => {
      const scene=window.test.scene;
      const result={legacy:[],labels:[],arrows:[],stalls:[],access:[],edges:[],hatch:[],truck:[],islands:[],pumps:[],symbols:[],turns:[],ramp:[]};
      scene.traverse(m=>{
        if(m.userData.id===60 || m.name==="Linea di raccordo svolta" || m.name==="Parcheggio · linea stallo")result.legacy.push(m.name);
        const t=m.userData.hellPaint54b;
        if(t==="hatch")result.hatch.push(m.name);
        if(m.name==="Autoarticolato")result.truck.push([m.position.z,m.scale.z]);
        if(m.userData.hellIsland)result.islands.push(m.position.z);
        if(m.userData.hellPumpInstance)result.pumps.push(m.userData.parkingSide||0);
        if(t==="legend")result.labels.push(m.name.replace("Segnaletica · ",""));
        if(t && (!m.material.alphaMap || !m.geometry.attributes.uv1 || m.material.depthWrite))throw Error("Missing wear: "+m.name);
        if(t==="symbol")result.symbols.push(m.position.z);
        if(m.userData.turn)result.turns.push(m.userData.turn);
        if(t==="arrow")result.arrows.push([m.position.x,m.position.z,m.rotation.y]);
        if(t==="stall")result.stalls.push([m.position.x,m.position.z]);
        if(t==="access")result.access.push(m.position.x);
        if(t==="edge")result.edges.push(m.name);
      });
      const {world}=window.test;
      // Sand and asphalt must not share a depth layer on either apron.
      const proxies=world.parts.filter(m=>["Piazzale","Sbancamento"].includes(m.name));
      if(proxies.length!==2||proxies.some(m=>m.material.visible))throw Error("Visible ground proxy");
      const sand=scene.children.filter(m=>m.name==="Sabbia · perimetro piazzale");
      if(sand.length!==2)throw Error("Missing sand contour");
      // Check the actual chipped contours, including the uneven rear edge.
      function faces(m){
        const p=m.geometry.attributes.position,idx=m.geometry.index,triangles=[];
        for(let i=0;i<idx.count;i+=3)triangles.push([0,1,2].map(j=>{
          const k=idx.getX(i+j);
          return [p.getX(k)+m.position.x,p.getZ(k)+m.position.z];
        }));
        return triangles;
      }
      const cross=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x);
      for(const [i,name] of ["Piazzale · asfalto vissuto","Piazzale asfaltato di servizio"].entries()){
        const surface=faces(scene.getObjectByName(name)),outside=faces(sand[i]);
        const area=triangles=>triangles.reduce((sum,t)=>sum+Math.abs(cross(...t))/2,0);
        const bed=i?[]:faces(scene.getObjectByName("Terra aiuola lavaggio"));
        if(!i)surface.push(...faces(scene.getObjectByName("Raccordo carrabile est · salita asfaltata")));
        const gradeArea=i?0:(24-12.55)*8.5;
        if(!i&&Math.abs(area(bed)-.75*Math.PI*2.2**2)>.02)throw Error("Wash garden area");
        if(Math.abs(area(surface)+area(outside)+area(bed)-gradeArea-440*(i?214:26.1))>.01)throw Error("Ground coverage mismatch");
        for(const t of [...outside,...bed]){
          const p=[0,1].map(j=>t.reduce((s,v)=>s+v[j],0)/3);
          if(surface.some(([a,b,c])=>{
            const d=[cross(a,b,p),cross(b,c,p),cross(c,a,p)];
            return Math.min(...d)>1e-5||Math.max(...d)<-1e-5;
          }))throw Error("Sand underneath asphalt");
        }
      }
      const posts=world.parts.filter(m=>m.name==="Stipite ingresso");
      const moving=world.parts.filter(m=>m.name==="Ingresso"&&m.userData.kind==="glass");
      if(posts.length!==2||moving.length!==2)throw Error("Missing entrance");
      for(const post of posts){
        const axis=world.size.entry+Math.sign(post.position.x-world.size.entry);
        const frames=world.parts.filter(m=>["Ingresso","Vetrata frontale"].includes(m.name)&&m.userData.kind==="solid"&&Math.abs(m.position.x-axis)<.001);
        if(frames.length!==1)throw Error("Duplicated entry mullion");
        const back=m=>m.position.z-m.scale.z/2;
        if(Math.abs(back(post)-back(frames[0]))<.005)throw Error("Coplanar entry trim");
      }
      const front=world.parts.find(m=>m.name==="Vetrata frontale"&&m.userData.kind==="glass");
      if(moving.some(m=>m.position.z-m.scale.z/2<=front.position.z+front.scale.z/2))throw Error("Sliding glass conflicts with fixed pane");
      for(let j=0;j<=10;j++){
        const x=-6+2.3*j/10,y=world.ground(x,-1.1);
        result.ramp.push([y,world.free(x,-1.1,y)]);
      }
      if(!scene.getObjectByName("Palma autolavaggio")||scene.getObjectByName("Scivolo parcheggio"))throw Error("Wash or parking layout");
      for(const x of [13,18,-15])for(let i=1;i<=10;i++){
        if(Math.abs(world.ground(x,-6-.85*i)+.075*i)>.001)throw Error("Return grade");
      }
      return result;
    }""")
    assert not paint["legacy"], paint
    assert set(paint["labels"])=={"ENTER","SLOW","CAR WASH","PARKING","FUEL","TRUCK ONLY","TRUCK PARKING","EXIT","STOP"}, paint
    assert len(paint["arrows"])==23 and len(paint["stalls"])==21 and len(paint["access"])==8 and len(paint["edges"])==10, paint
    assert sorted(paint["symbols"])==[-3.65,1.45]
    assert all(free and abs(h-(.115 if j==10 else 0))<.0001 for j,(h,free) in enumerate(paint["ramp"])),paint["ramp"]
    for lane in [8.9,13.6]:
        assert sorted(t[3] for t in paint["turns"] if t[0]==-12.45 and t[1]==lane)==[-1,1]
    assert len(paint["labels"])==9
    assert len(paint["hatch"])==7 and paint["hatch"].count("Zebratura isola")==6
    assert len(paint["pumps"])==3 and sum(n>0 for n in paint["pumps"])==1
    assert paint["truck"] and all(z-w/2>16.88 and z+w/2<20.1 for z,w in paint["truck"])
    assert len(paint["islands"])==3
    for z in [4.725,8.9,13.6,18.425]:
        for side in (-1,1):
            assert any(x*side>5 and abs(y-z)<.001 and abs(angle-1.570796)<.001 for x,y,angle in paint["arrows"]),paint
        assert all(abs(z-i)>1.5 for i in paint["islands"])
    assert any(abs(x-10.75)<.001 and z<3 and angle==0 for x,z,angle in paint["arrows"])
    assert sorted((x,z) for x,z in paint["stalls"] if x >= -5.9)==[(-3.75,-3.65),(-3.75,1.45)], paint
    assert not any(-14.5 < z < -6 for x,z in paint["stalls"]), paint
    print("HELL 54F: legacy markings absent, 9 legends, 23 arrows, 21 parking stripes, no parking on west return.",flush=True)
    station.wait_for_timeout(600)
    from PIL import Image
    from io import BytesIO
    png = station.locator("canvas").first.screenshot()
    if root is not None:
        Image.open(BytesIO(png)).convert("RGB").save(root / "hell-station-thumbnail.webp", "WEBP", quality=88)
    assert not errors, errors
    print("HELL Vestizione 54F: vintage back office, revised traffic, aligned parking, shared desert flora, tyre planters, rooftop handrails, open neon without mesh backing; ceiling grid and services, fixed Squirt wordmark, packaged ice cabinet, desert planters, wash tiles and drains, steel ramp and rear door; trapezoidal wheel guides, six mounted cameras, reference-traced car wash artwork; vector car-wash neon, mounted extinguishers, ribbed drums, expanded landing and cage ladder; five red PUSH bins, including shop and car wash; red rectangular swing-top bins with raised PUSH lettering; grouped SKU facings, two A-frame signs, ceiling luminaires, six pole spot heads, mirror-tile disco ball, shared bathroom reflector and curved environment reflection; stocked off-white shelves, wall-mounted adult rack, corner latex curtain, animated miniature sign and rotating display, worn asphalt, desert landscape; union notice, original neon woman artwork, tilt window, single threshold and simplified stall supports; one wig beside the basins, matching thick frames and one Hollywood mirror; continuous tile cladding, red doors, red-black floor, closed sink bowls, vanity stool and reflective drapes; wheeled janitorial bucket with wringer, worn mop and cleaning supplies in bathroom; side-by-side suspended stalls, classic toilets, triple vanity, coordinated glossy stagewear; curved counter, expanded bathroom, doorless public WC, occupied dressing cubicle and twin vanity; slim gondolas, circulation loops, wall shelves and uniform retail heights; two empty tapered gondolas, clear centre aisle and relocated storage door; rounded nightclub glazing, 50 props and offset disco ball; clear Parker spawn in entrance aisle; 270 degree booth, bathroom-facing opening, clear geometric approach, three tables and centred raised stage; goalpost v2, bitumen roof tops and rear iron ladder; walkable sidewalk, three Pump 11 instances, three long islands, four columns integrated, six U guards, four extruded fascia logos, entrance-side portal; actual scene rendered.")
    # Exercise the actual review UI on the existing station, not a separate sign demo.
    station.locator("#review").click()
    station.wait_for_function("Number(document.documentElement.dataset.signCensusCount) === 44")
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
    assert len(report["signs"])==len(options)==44
    from collections import Counter
    counts=Counter(o["asset"] for o in report["signs"])
    assert all(counts[i]==0 for i in [81,97,101,110,128,129,130,146]), counts
    assert counts[143]==2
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
