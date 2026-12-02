"""Actual browser interaction and screenshots for Studyroom, desktop and mobile."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import threading, json, io, os
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=root/"studyroom-evidence";out.mkdir(exist_ok=True)
srv=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
def fixture(name,color):
    b=io.BytesIO();Image.new("RGB",(96,80),color).save(b,format="PNG")
    return {"name":name,"mimeType":"image/png","buffer":b.getvalue()}
def run(browser,name,w,h,touch):
    dest=out/name;dest.mkdir(exist_ok=True)
    context=browser.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch,record_video_dir=str(dest))
    context.tracing.start(screenshots=True,snapshots=True,sources=True)
    page=context.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("response",lambda r:errors.append(f"HTTP {r.status} {r.url}") if r.status>=400 else None)
    results=[]
    def expect(label,expr):
        page.wait_for_function(expr,timeout=10000);results.append(label)
    def snap(name):page.screenshot(path=str(dest/(name+".png")),animations="disabled")
    try:
        page.goto(f"http://127.0.0.1:{srv.server_port}/studyroom/")
        expect("workspace ready","document.querySelectorAll('.ref').length===1")
        page.locator(".ref input[type=file]").first.set_input_files([fixture("red.png","red"),fixture("blue.png","blue"),fixture("green.png","green")])
        expect("reference decoded","document.querySelector('.ref img').naturalWidth===96")
        page.locator("#shuffle").click()
        expect("shuffle toggled","document.querySelector('#shuffle').getAttribute('aria-pressed')==='true'")
        names=[]
        for i in range(3):
            names.append(page.locator(".refbar small").text_content())
            page.locator("#nextAll").click()
        assert len(set(names))==3,names
        expect("folder count","document.querySelector('.refbar small').textContent.endsWith('/3')")
        page.locator("#practiceMode").select_option("trace")
        expect("trace shown","!document.querySelector('#traceImage').hidden")
        page.locator("#traceAdjust").click()
        page.locator("#traceScale").fill("150")
        page.locator("#traceAngle").fill("20")
        page.locator("#traceDialog button[value=ok]").click()
        expect("trace transform","document.querySelector('#traceImage').style.transform.includes('20deg')")
        page.locator("#traceHide").click()
        expect("trace hidden","document.querySelector('#traceImage').hidden")
        page.locator("#traceHide").click()
        snap("trace")
        page.locator("#practiceMode").select_option("study")
        canvas=page.locator("#art");b=canvas.bounding_box()
        x=b["x"]+b["width"]*.4;y=b["y"]+b["height"]*.4
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+min(30,b["width"]*.2),y+min(25,b["height"]*.2),steps=8);page.mouse.up()
        expect("painted pixels","(()=>{const a=document.querySelector('#art'),d=a.getContext('2d').getImageData(0,0,a.width,a.height).data;for(let i=0;i<d.length;i+=4)if(d[i]<200)return true;return false})()")
        page.locator("#undo").click()
        expect("undo blank","(()=>{const a=document.querySelector('#art'),d=a.getContext('2d').getImageData(0,0,a.width,a.height).data;for(let i=0;i<d.length;i+=4)if(d[i]<200)return false;return true})()")
        page.locator("#redo").click()
        page.locator("#practiceMode").select_option("lightbox")
        expect("lightbox open","document.querySelector('#lightboxDialog').open&&!document.querySelector('#lightImage').hidden")
        snap("lightbox")
        page.locator("#lightClose").click()
        page.locator("#appearance").click()
        page.locator("#theme").select_option("light")
        page.locator("#appearanceDialog button[value=ok]").click()
        expect("light theme","document.documentElement.dataset.theme==='light'")
        page.locator("#deskSettings").click()
        page.locator("#deskCount").fill("4");page.locator("#deskCols").select_option("2")
        page.locator("#deskDialog button[value=apply]").click()
        expect("custom layout","document.querySelector('#refgrid').dataset.layout==='custom'&&document.querySelectorAll('#refgrid .ref').length===4")
        snap("custom-light")
        expect("recovery saved","document.querySelector('#recover').dataset.available==='true' && document.querySelector('#recover').dataset.savedLayout==='custom' && document.querySelector('#recover').dataset.savedCount==='4'")
        page.on("dialog",lambda d:d.accept())
        page.reload()
        page.wait_for_function("document.querySelector('#recover').dataset.available==='true'")
        page.locator("#recover").click()
        expect("recovery layout","document.querySelectorAll('#refgrid .ref').length===4")
        expect("recovery reference","document.querySelector('.ref img').naturalWidth===96")
        snap("recovery")
        page.locator("#workbench").click()
        page.locator("#workArchive").click()
        page.locator("#archiveCurrent").click()
        expect("archive stored","document.querySelectorAll('#archiveList .archive-item').length===1")
        snap("archive")
        page.locator("#archiveClose").click()
        page.locator("#practiceMode").select_option("paper")
        expect("paper mode","document.body.classList.contains('paper-mode')")
        page.locator("#practiceMode").select_option("study")
        page.locator("#routine").click()
        page.locator("#routineStages").fill("1x10")
        page.locator("#routineFresh").uncheck()
        page.locator("#routineBegin").click()
        expect("routine started","!document.querySelector('#routineStatus').hidden")
        page.locator("#routineSkip").click()
        expect("routine completed","document.querySelector('#routineStatus').hidden")
        page.locator("#workbench").click()
        page.locator("#workArchive").click()
        expect("routine archived","document.querySelectorAll('#archiveList .archive-item').length===2")
        page.locator("#archiveClose").click()
        page.locator("#workbench").click()
        page.locator("#workSessions").click()
        page.locator("#namedTitle").fill("CI workspace")
        page.locator("#namedSave").click()
        expect("named session saved","document.querySelectorAll('#namedList .named-row').length===1")
        page.locator("#namedClose").click()
        page.locator("#workbench").click()
        with page.expect_download() as event:
            page.locator("#portableSave").click()
        exported=dest/"workspace.studyroompack"
        event.value.save_as(str(exported))
        page.locator("#layout").select_option("1")
        page.locator("#portableFile").set_input_files(str(exported))
        expect("portable layout restored","document.querySelectorAll('#refgrid .ref').length===4")
        expect("portable reference restored","document.querySelector('.ref img').naturalWidth===96")
        # Malformed packages must leave current artwork and reference desk intact.
        bad=dest/"invalid.studyroompack"
        bad.write_bytes(b"STUDYROOM-PACK-1\n\xff\xff\xff\xff")
        page.locator("#portableFile").set_input_files(str(bad))
        expect("invalid workspace rejected","document.querySelector('#message').textContent.includes('Workspace not opened')")
        expect("invalid import preserves references","document.querySelectorAll('#refgrid .ref').length===4&&document.querySelector('.ref img').naturalWidth===96")
        bad.unlink()
        # A corrupt layer decode must not replace the existing workspace.
        assert page.evaluate("""async()=>{const p=await window.studyroomSession.capture();p.layers[0].blob=new Blob(['invalid'],{type:'image/png'});try{await window.studyroomSession.apply(p);return false}catch(e){return e.message.includes('Invalid layer image')&&document.querySelectorAll('#refgrid .ref').length===4&&document.querySelector('.ref img').naturalWidth===96}}""")
        results.append("invalid layer preserves workspace")
        exported.unlink()
        snap("portable-workspace")
        expect("no page overflow","document.documentElement.scrollWidth<=innerWidth+1")
        assert not errors,errors
        status="passed"
    except Exception:
        status="failed";snap("failure");raise
    finally:
        (dest/"report.json").write_text(json.dumps({"revision":os.getenv("GITHUB_SHA"),"status":status,"assertions":results,"errors":errors},indent=2))
        context.tracing.stop(path=str(dest/"trace.zip"));context.close()
try:
    with sync_playwright() as p:
        b=p.chromium.launch()
        try:
            failures=[]
            for args in [("desktop",1280,850,False),("mobile",390,844,True)]:
                try: run(b,*args)
                except Exception as e: failures.append(f"{args[0]}: {e}")
            assert not failures, failures
        finally:b.close()
finally:srv.shutdown();srv.server_close()
