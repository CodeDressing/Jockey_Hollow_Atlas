"""Run against sandbox.html. Optional GILL_CDN points to the pinned three npm package for offline tests."""
import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

TYPES = ["free_gills", "adnexed", "adnate", "sinuate", "emarginate", "subdecurrent", "decurrent", "seceding"]

def run(url, out, mobile):
    out.mkdir(parents=True, exist_ok=True)
    report = {"url": url, "viewport": "touch-390" if mobile else "keyboard-1220", "switches": [], "captures": []}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or None, headless=True,
            proxy={"server":os.environ["GILL_PROXY"]} if os.getenv("GILL_PROXY") else None,
            args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"])
        page = browser.new_page(viewport={"width":390 if mobile else 1220,"height":844 if mobile else 820},
                              has_touch=mobile,is_mobile=mobile,ignore_https_errors=True)
        page.set_default_timeout(30000)
        errors=[]
        page.on("pageerror", lambda e: errors.append(str(e)))
        if os.getenv("GILL_CDN"):
            def serve(route):
                rel=route.request.url.split("three@0.170.0/")[-1].split("?")[0]
                f=Path(os.environ["GILL_CDN"])/rel
                if f.is_file(): route.fulfill(path=f,content_type="text/javascript",headers={"Access-Control-Allow-Origin":"*"})
                else: route.continue_()
            page.route("**/three@0.170.0/**",serve)
        page.goto(url,wait_until="domcontentloaded",timeout=90000)
        page.wait_for_function("!!window.MycoSimMorphologyBridge",timeout=75000)
        def press(loc):
            loc.scroll_into_view_if_needed()
            if mobile: loc.tap()
            else: loc.focus(); loc.press("Enter")
        def g(key): return page.locator('[data-g="'+key+'"]')
        def act(key): press(g(key))
        def state():return page.evaluate("MycoSimMorphologyBridge.getViewState()")
        def capture(name,stage=True):
            page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            loc=page.locator("#stage") if stage else page
            loc.screenshot(path=str(out/(name+".png")),timeout=45000)
            report["captures"].append(name)
        status=page.locator("#gill-work [role=status]")
        start=page.locator("#gill-start")
        press(start)
        for _ in range(3):
            act("trace")
            press(page.locator(".gill-target"))
        act("labels")
        if not mobile:
            g("part-pileus").focus();page.keyboard.press("Tab")
            assert page.evaluate("document.activeElement.dataset.g")=="part-margin"
            page.keyboard.press("Enter")
        for part in ["pileus","margin","stipe","hymenophore","lamella","lamellula"]:act("part-"+part)
        assert "cannot establish" in page.locator("#gill-task").inner_text()
        act("labels")
        assert not page.locator(".gill-inset").count()
        act("step-1")
        for i in range(5):
            page.locator('[name=pair]').select_option(str(i))
            act("explain")
            assert status.inner_text().strip()
        act("type-seceding");act("early");act("late")
        def select(name,value):
            loc=page.locator('#gill-work [name="'+name+'"]')
            if mobile or name=="pair":
                loc.select_option(value)
                return
            index=loc.locator("option").evaluate_all("(options,val)=>options.findIndex(o=>o.value===val)",value)
            assert index>=0
            loc.focus();loc.press("Home")
            for _ in range(index):loc.press("ArrowDown")
            assert loc.input_value()==value
        act("step-2")
        assert not page.locator('[data-variant-group=agaric_gill_attachment]').is_visible()
        expected=page.evaluate("MycoSimMorphologyBridge.getState().variants.agaric_gill_attachment")
        wrong="adnate" if expected!="adnate" else "free_gills"
        select("term",wrong);select("clue",wrong);act("check")
        assert g("retry").is_visible()
        act("retry")
        select("term",expected);select("clue",expected);act("check")
        assert "Supported" in status.inner_text()
        if not mobile:
            # A complete deck has one rounded, ambiguous notch and both concrete notched examples.
            overlap=False
            for _ in range(10):
                expected=page.evaluate("MycoSimMorphologyBridge.getState().variants.agaric_gill_attachment")
                if expected=="emarginate":
                    select("term","sinuate");select("clue","emarginate");act("check")
                    if "either term" in status.inner_text():
                        select("term","emarginate");select("clue","sinuate");act("check")
                        assert "either term" in status.inner_text()
                        overlap=True;break
                    act("retry")
                act("next")
            assert overlap
        act("step-3")
        for key,val in [("spacing","hidden"),("attachment","unknown"),("confidence","low"),("resolve","under")]:select(key,val)
        act("apply")
        assert "Interpretation recorded" in status.inner_text()
        page.wait_for_function("document.querySelector('.gill-img')?.naturalWidth>0",timeout=45000)
        if mobile:
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            capture("touch-apply",False)
        else:
            capture("keyboard-apply",False)
        act("photo-1")
        act("pin")
        if not mobile:g("pin").press("ArrowRight")
        assert page.locator(".gill-photopoint span").is_visible()
        act("step-1");act("section")
        if not mobile:
            for pair, kinds in enumerate([TYPES[0:2],[TYPES[2]],TYPES[3:5],TYPES[5:7],TYPES[7:]]):
                select("pair",str(pair))
                for kind in kinds:
                    act("type-"+kind)
                    for maturity in (["early","late"] if kind=="seceding" else [""]):
                        if maturity: act(maturity)
                        for v in ["under","section"]:
                            act(v)
                            cam=state()
                            assert cam["section"]==(v=="section")
                            if v in report: assert cam==report[v],"explicit view differed between examples"
                            else: report[v]=cam
                            capture(kind+("-"+maturity if maturity else "")+"-"+v)
        before=state();act("reset");after=state()
        assert not after["section"] and before["position"]!=after["position"]
        act("under")
        if mobile: capture("touch-trace-layout",False)
        act("exit")
        press(page.locator("button[data-learner-mode=explore]"))
        # Pose the real camera using the canvas before operating the normal selector.
        press(start);act("section");act("exit")
        canvas=page.locator("#stage");canvas.scroll_into_view_if_needed()
        box=canvas.bounding_box();x=box["x"]+box["width"]*.62;y=box["y"]+box["height"]*.55
        page.mouse.move(x,y);page.mouse.down(button="right");page.mouse.move(x+25,y+10,steps=5);page.mouse.up(button="right")
        page.mouse.wheel(0,-120);page.wait_for_timeout(1200)
        # End the orbit gesture through the same selector before establishing the
        # reference. Software-rendered frames can otherwise retain pan inertia.
        press(page.locator('[data-variant=agaric_gill_attachment][data-value=adnate]'))
        page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        for cycle in range(2):
            if cycle==1: press(page.locator("#sectionToggle"))
            for kind in TYPES:
                btn=page.locator('[data-variant=agaric_gill_attachment][data-value="'+kind+'"]')
                btn.scroll_into_view_if_needed();page.wait_for_timeout(90)
                before=state()
                assert before["section"]==(cycle==1)
                press(btn)
                assert btn.get_attribute("aria-pressed")=="true"
                after=state()
                for field in before:
                    a,b=before[field],after[field]
                    if isinstance(a,list): assert max(abs(i-j) for i,j in zip(a,b))<1e-7,(kind,field,a,b)
                    else: assert a==b,(kind,field)
                report["switches"].append({"cycle":cycle+1,"type":kind,"camera":after})
        assert not errors,errors
        report["pageErrors"]=errors
        (out/"checks.json").write_text(json.dumps(report,indent=2))
        browser.close()
    print(report["viewport"],"passed",len(report["switches"]),"switches",len(report["captures"]),"captures",flush=True)

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("url");p.add_argument("out",type=Path);p.add_argument("--mobile",action="store_true")
    args=p.parse_args();run(args.url,args.out,args.mobile)
