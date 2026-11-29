"""Real Chromium input, actual model and animation. Run with a static root server."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
out=Path(os.environ.get("GROOVE_ARTIFACTS","groove-artifacts"));out.mkdir(exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(args=["--enable-unsafe-swiftshader"])
 for name,viewport,touch in [("desktop",{"width":1280,"height":800},False),("mobile",{"width":390,"height":844},True)]:
  folder=out/name;folder.mkdir(exist_ok=True)
  context=browser.new_context(viewport=viewport,is_mobile=touch,has_touch=touch,record_video_dir=str(folder));context.tracing.start(screenshots=True,snapshots=True,sources=True)
  page=context.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)));events=[]
  try:
   page.goto("http://127.0.0.1:8000/groove/");page.wait_for_function("window.__groove?.loaded && !document.querySelector('#play').disabled",timeout=90000)
   page.locator("#play").click();page.wait_for_function("window.__groove.playing && window.__groove.phase > .12");events.append(page.evaluate("window.__groove"))
   page.locator("#play").click();page.wait_for_function("!window.__groove.playing");page.screenshot(path=str(folder/"dance.png"))
   page.locator("#back").click();page.screenshot(path=str(folder/"back.png"))
   page.locator("#motion").select_option(label=page.locator("#motion option").filter(has_text="authored motion study").inner_text());page.locator("#play").click();page.wait_for_function("window.__groove.playing && window.__groove.phase > .2")
   page.wait_for_timeout(400);assert not page.evaluate("window.__groove.studyError"),page.evaluate("window.__groove.studyError")
   page.screenshot(path=str(folder/"study.png"));events.append(page.evaluate("window.__groove"))
   page.locator("#play").click();page.locator("#rest").click();assert not page.evaluate("window.__groove.playing")
   assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1");assert not errors,errors
   (folder/"report.json").write_text(json.dumps({"status":"passed","events":events,"errors":errors,"revision":os.environ.get("GITHUB_SHA","local")},indent=2))
  except Exception as e:
   page.screenshot(path=str(folder/"failure.png"));(folder/"report.json").write_text(json.dumps({"status":"failed","error":str(e),"errors":errors,"events":events},indent=2));raise
  finally:context.tracing.stop(path=str(folder/"trace.zip"));context.close()
 browser.close()