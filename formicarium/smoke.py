"""Project-specific real-browser observation smoke test. Run against local repo or Pages."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument("--url",default="http://127.0.0.1:8000/formicarium/")
p.add_argument("--out",type=Path,default=Path("formicarium-evidence"))
a=p.parse_args(); a.out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=["--enable-webgl","--use-angle=swiftshader"])
    context=browser.new_context(viewport={"width":1280,"height":800},record_video_dir=str(a.out))
    context.tracing.start(screenshots=True,snapshots=True)
    page=context.new_page()
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    try:
        page.goto(a.url,wait_until="domcontentloaded",timeout=90000)
        page.wait_for_function("window.formicarium?.particles > 23000",timeout=90000)
        page.locator("#pause").click()
        page.wait_for_function("window.formicarium?.paused === true")
        initial=page.evaluate("window.formicarium")
        page.screenshot(path=str(a.out/"overview.png"))
        page.locator("#settings").click()
        page.locator("#slice").press("End")
        page.wait_for_function("window.formicarium.cutDepth > 3.3")
        assert page.evaluate("window.formicarium.particles")==initial["particles"]
        page.locator("#slice").press("Home")
        page.wait_for_function("window.formicarium.cutDepth < -2.7")
        page.locator("#cut").click()
        page.locator("#close").click()
        page.screenshot(path=str(a.out/"ant.png"))
        page.locator("#jawview").click()
        page.screenshot(path=str(a.out/"mandibles.png"))
        page.locator("#hide").click()
        assert page.locator("#reveal").is_visible()
        page.locator("#reveal").click()
        page.locator("#reset").click()
        page.wait_for_function("window.formicarium?.delivered === 0 && !window.formicarium?.paused && window.formicarium?.sim < 1.5",timeout=90000)
        assert page.evaluate("window.formicarium.particles")==initial["particles"]
        page.wait_for_function("window.formicarium?.held >= 0",timeout=180000)
        page.screenshot(path=str(a.out/"grip.png"))
        assert not errors, errors
    finally:
        context.tracing.stop(path=str(a.out/"trace.zip"))
        context.close()
        browser.close()
