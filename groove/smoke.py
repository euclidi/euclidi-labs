"""Real Chromium input, actual model and animation. Run with a static root server."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,io,wave,math,struct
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
   page.wait_for_function("window.__groove.hipDrop > .08 && window.__groove.kneeBend > 15 && window.__groove.footError < .04 && window.__groove.torsoLean > 12",timeout=15000);assert not page.evaluate("window.__groove.studyError"),page.evaluate("window.__groove.studyError")
   page.screenshot(path=str(folder/"study.png"));events.append(page.evaluate("window.__groove"))
   page.locator("#play").click();page.locator("#side").click();page.wait_for_timeout(400);page.screenshot(path=str(folder/"study-side.png"))
   page.locator("#rest").click();assert not page.evaluate("window.__groove.playing")
   page.locator("#library").select_option("female");page.locator("#load").click()
   page.wait_for_function("window.__groove.model === 'Female mannequin' && !window.__groove.busy",timeout=90000)
   if not page.evaluate("window.__groove.source"):
    page.locator("#loadDance").click();page.wait_for_function("window.__groove.source && !window.__groove.busy",timeout=90000)
   choice=page.locator("#motion option").filter(has_text="Dance_Loop").filter(has_text="Quaternius")
   page.locator("#motion").select_option(value=choice.first.get_attribute("value"))
   page.wait_for_function("window.__groove.retargetTracks >= 5 && !document.querySelector('#play').disabled",timeout=20000)
   page.locator("#play").click();page.wait_for_function("window.__groove.playing && window.__groove.phase > .2")
   page.screenshot(path=str(folder/"retarget.png"));events.append(page.evaluate("window.__groove"))
   page.locator("#play").click()
   if not touch:
    page.locator("#library").select_option("hero");page.locator("#load").click()
    page.wait_for_function("window.__groove.model === 'Superhero' && !window.__groove.busy && window.__groove.retargetTracks >= 5",timeout=90000)
    page.locator("#front").click();page.locator("#play").click();page.wait_for_function("window.__groove.playing && window.__groove.phase > .1")
    page.screenshot(path=str(folder/"hero-retarget.png"));events.append(page.evaluate("window.__groove"))
    page.locator("#play").click()
    page.locator("#library").select_option("heroine");page.locator("#load").click()
    page.wait_for_function("window.__groove.model === 'Superheroine' && !window.__groove.busy && window.__groove.retargetTracks >= 5",timeout=90000)
    page.locator("#front").click();page.locator("#play").click();page.wait_for_function("window.__groove.playing && window.__groove.phase > .1")
    page.screenshot(path=str(folder/"heroine-retarget.png"));events.append(page.evaluate("window.__groove"))
    page.locator("#play").click()
    buf=io.BytesIO()
    with wave.open(buf,"wb") as w:
     w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000);w.writeframes(b"".join(struct.pack("<h",int(3000*math.sin(2*math.pi*220*i/16000))) for i in range(16000)))
    page.locator("#audioFile").set_input_files({"name":"test-tone.wav","mimeType":"audio/wav","buffer":buf.getvalue()})
    page.locator("#seam").check();page.locator("#record").click();page.wait_for_function("window.__groove.recording && window.__groove.recordedAudioTracks === 1")
    page.wait_for_timeout(1800)
    with page.expect_download(timeout=30000) as download:
     page.locator("#record").click()
    download.value.save_as(folder/"recorded-performance.webm")
    page.wait_for_function("!window.__groove.recording && window.__groove.recordedBytes > 1000")
    assert (folder/"recorded-performance.webm").stat().st_size > 1000
    events.append(page.evaluate("window.__groove"))
   assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1");assert not errors,errors
   (folder/"report.json").write_text(json.dumps({"status":"passed","events":events,"errors":errors,"revision":os.environ.get("GITHUB_SHA","local")},indent=2))
  except Exception as e:
   page.screenshot(path=str(folder/"failure.png"));(folder/"report.json").write_text(json.dumps({"status":"failed","error":str(e),"errors":errors,"events":events},indent=2));raise
  finally:context.tracing.stop(path=str(folder/"trace.zip"));context.close()
 browser.close()