"""Euclidi test-only browser playtest runner v1. Run from repo root."""
import argparse, json, os, time, threading, traceback, hashlib
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]

def diff(current, reference, out):
    a, b = Image.open(current).convert("RGB"), Image.open(reference).convert("RGB")
    if a.size != b.size:
        return {"status":"size-mismatch","current":a.size,"reference":b.size}
    d = ImageChops.difference(a,b)
    mask = d.point(lambda v: 255 if v > 16 else 0)
    channels = mask.split()
    mask = ImageChops.lighter(ImageChops.lighter(channels[0],channels[1]),channels[2])
    ratio = mask.histogram()[255] / (a.width*a.height)
    d.save(out)
    return {"status":"compared","changed_pixel_fraction":ratio,"threshold_per_channel":16}

PROFILES = {
 "equine-facility": {"route":"equine-facility/","ready":"document.body.dataset.project === 'equine-facility' && typeof window.__equineReadOnly === 'function' && window.__equineReadOnly().fixtures >= 17","steps":[
  {"op":"expect","js":"!window.__equineEstablishment && !document.querySelector(\'#orders\') && !document.querySelector(\'#pump\')"},
  {"op":"checkpoint","name":"clinical-overview","sample":"window.__equineReadOnly()"},
  {"op":"expect","js":"document.querySelector('#objectList').options.length > 18 && window.__equineReadOnly().version === '0.3.0-dev' && window.__equineReadOnly().doors.length === 12"},
  {"op":"click","target":"#walls"},{"op":"expect","js":"window.__equineReadOnly().walls"},
  {"op":"click","target":"#walls"},{"op":"expect","js":"!window.__equineReadOnly().walls"},
  {"op":"click","target":"#plan"},{"op":"checkpoint","name":"clinical-plan","sample":"window.__equineReadOnly()"},
  {"op":"click","target":"#overview"},{"op":"checkpoint","name":"clinical-return","sample":"window.__equineReadOnly()"}
 ]},
 "equine-cooperative": {"route":"equine-cooperative/","ready":"window.__equineEstablishment?.().ready === true && window.__equineEstablishment().version === '0.4.0-dev'","steps":[
  {"op":"expect","js":"document.body.dataset.project === \'equine-cooperative\' && !document.querySelector(\'#objectList\') && !document.querySelector(\'#room\') && !document.querySelector(\'#wet\') && !window.__equineReadOnly"},
  {"op":"expect","js":"window.__equineEstablishment().layout.ok"},
  {"op":"checkpoint","name":"entrance","sample":"window.__equineEstablishment()"},
  {"op":"hold","key":"w","ms":1200},
  {"op":"expect","js":"window.__equineEstablishment().z < 7.5"},
  {"op":"click","target":"#pump"},
  {"op":"expect","js":"!window.__equineEstablishment().pump"},
  {"op":"click","target":"#fluid"},
  {"op":"click","target":"#mu"},{"op":"key","key":"End"},
  {"op":"expect","js":"window.__equineEstablishment().mu > 900 && window.__equineEstablishment().rate < .01"},
  {"op":"checkpoint","name":"viscosity-high","sample":"window.__equineEstablishment()"},
  {"op":"click","target":"#resetFlow"},
  {"op":"expect","js":"window.__equineEstablishment().mu === 1 && window.__equineEstablishment().rate > 1"},
  {"op":"click","target":"#pump"},
  {"op":"expect","js":"window.__equineEstablishment().pump"},
  {"op":"click","target":"#pressure"},{"op":"key","key":"Home"},
  {"op":"expect","js":"window.__equineEstablishment().rate===0 && Math.abs(window.__equineEstablishment().remaining+window.__equineEstablishment().refVolume-100)<.000001"},
  {"op":"click","target":"#refRun"},{"op":"expect","js":"!window.__equineEstablishment().refRunning"},
  {"op":"checkpoint","name":"reference-reset","sample":"window.__equineEstablishment()"},
  {"op":"click","target":"#orders"},
  {"op":"click","target":"#reserve"},
  {"op":"expect","js":"window.__equineEstablishment().inventory.A===11 && window.__equineEstablishment().reservations.A===1"},
  {"op":"checkpoint","name":"reception-reserved","sample":"window.__equineEstablishment()"},
  {"op":"click","target":"#cancelOrder"},
  {"op":"expect","js":"window.__equineEstablishment().inventory.A===12 && window.__equineEstablishment().reservations.A===0"}
 ]},
 "drivetrain-lab": {"route":"drivetrain-lab/","ready":"!!window.drivetrainState && window.drivetrainState().meshes > 0","steps":[
  {"op":"checkpoint","name":"assembly","sample":"window.drivetrainState()"},
  {"op":"click","target":"#speed"},{"op":"key","key":"End"},
  {"op":"click","target":"#clutch"},{"op":"key","key":"End"},
  {"op":"click","target":"[data-gear=\"1\"]"},
  {"op":"expect","js":"window.drivetrainState().gear===1","timeout":15000},
  {"op":"click","target":"[data-view=\"gearbox\"]"},
  {"op":"checkpoint","name":"first-gear","sample":"window.drivetrainState()"},
  {"op":"click","target":"#neutral"},{"op":"expect","js":"window.drivetrainState().gear===0"},
  {"op":"click","target":"#pause"},{"op":"checkpoint","name":"neutral-paused","sample":"window.drivetrainState()"},
  {"op":"click","target":"[data-view=\"engine\"]"},{"op":"checkpoint","name":"engine","sample":"window.drivetrainState()"}
 ]},
 "dummy-lab": {"route":"dummy-lab-w18/","ready":"!!window.dummyLabAudit && !document.querySelector('#load')","steps":[
  {"op":"checkpoint","name":"observation-start","sample":"window.dummyLabAudit.snapshot()"},
  {"op":"click","target":"#actions"},
  {"op":"click","target":"#spawn-item"},
  {"op":"expect","js":"window.dummyLabAudit.snapshot().dummy.items === 1"},
  {"op":"click","target":"#shove"},
  {"op":"expect","js":"window.dummyLabAudit.snapshot().dummy.fallBodies > 0"},
  {"op":"checkpoint","name":"physical-fall","sample":"window.dummyLabAudit.snapshot()"},
  {"op":"click","target":"#clear-items"},
  {"op":"expect","js":"window.dummyLabAudit.snapshot().dummy.items === 0"},
  {"op":"click","target":"#close-actions"},
  {"op":"click","target":"#reset"},
  {"op":"expect","js":"window.dummyLabAudit.snapshot().dummy.fallBodies === 0 && window.dummyLabAudit.snapshot().dummy.activePhysics.mode === 'off'"},
  {"op":"checkpoint","name":"reset-standing","sample":"window.dummyLabAudit.snapshot()"}
 ]},
 "groove": {"route":"groove/","ready":"window.__groove?.loaded && !document.querySelector('#play').disabled","steps":[
  {"op":"click","target":"#play"},
  {"op":"expect","js":"window.__groove.playing && window.__groove.phase > .1"},
  {"op":"click","target":"#play"},
  {"op":"expect","js":"!window.__groove.playing"},
  {"op":"checkpoint","name":"dance-paused","sample":"window.__groove"},
  {"op":"click","target":"#back"},
  {"op":"checkpoint","name":"back-view","sample":"window.__groove"},
  {"op":"click","target":"#rest"},
  {"op":"expect","js":"window.__groove.motion === 'Rest' && !window.__groove.playing"}
 ]},
 "snake": {"route":"snake/", "ready":"window.__snake?.renderer", "steps":[
  {"op":"click","target":"#classic"},
  {"op":"expect","js":"document.querySelector('#settingsDone')?.textContent.trim().toUpperCase()==='PLAY'"},
  {"op":"click","target":"#settingsDone"},
  {"op":"expect","js":"window.__snake?.running && window.__snake.mode==='classic' && !window.__snake.booting"},
  {"op":"key","key":"ArrowDown"},
  {"op":"expect","js":"window.__snake?.state?.dir.y===1"},
  {"op":"adaptive","choices":[{"when":"window.__snake?.state?.dir.y===1","action":{"op":"key","key":"ArrowLeft"}},{"when":"window.__snake?.state?.dir.x===1","action":{"op":"key","key":"ArrowDown"}}]},
  {"op":"expect","js":"window.__snake?.state?.dir.x===-1"},
  {"op":"click","target":"#pause"},
  {"op":"expect","js":"!window.__snake.running"},
  {"op":"checkpoint","name":"classic-paused","sample":"({running:window.__snake.running,mode:window.__snake.mode,dir:window.__snake.state?.dir,renderer:window.__snake.renderer})"},
  {"op":"click","target":"#menu"},
  {"op":"click","target":"#organic"},
  {"op":"expect","js":"document.querySelector('#settingsDone')?.textContent.trim().toUpperCase()==='PLAY'"},
  {"op":"click","target":"#settingsDone"},
  {"op":"expect","js":"window.__snake?.running && window.__snake.mode==='organic'"},
  {"op":"click","target":"#pause"},
  {"op":"expect","js":"!window.__snake.running"},
  {"op":"checkpoint","name":"organic-paused","sample":"({running:window.__snake.running,mode:window.__snake.mode,renderer:window.__snake.renderer})"}
 ]},
 "ginput": {"route":"ginput/","ready":"document.querySelector('#rest')?.disabled === true","steps":[
  {"op":"pad","axes":[0.12,0,0,0]},
  {"op":"expect","js":"document.querySelector('.reading')?.textContent==='12.00%'"},
  {"op":"click","target":"#rest"},
  {"op":"expect","js":"document.querySelector('#export')?.disabled===false","timeout":22000},
  {"op":"expect","js":"document.querySelector('.metrics')?.innerText.includes('Persistent offset') && document.querySelector('.metrics')?.innerText.includes('12.00%')"},
  {"op":"checkpoint","name":"drift-result","sample":"({metrics:document.querySelector('.metrics').innerText,axes:document.querySelector('#axes').innerText})"},
  {"op":"adaptive","choices":[{"when":"!document.querySelector('#export').disabled","action":{"op":"fill","target":"#dz","value":"20"}}]},
  {"op":"expect","js":"document.querySelector('#dz').value==='20'"},
  {"op":"pad","axes":None},
  {"op":"expect","js":"document.querySelector('#rest').disabled"},
  {"op":"checkpoint","name":"disconnected","sample":"({status:document.querySelector('#status').innerText})"}
 ]}
}

INIT = """(() => {
window.__qaPad=null;
Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.__qaPad]});
window.__qaFrameTimes=[]; let last=performance.now();
function frame(t){if(window.__qaFrameTimes.length>=600)window.__qaFrameTimes.shift();window.__qaFrameTimes.push(t-last);last=t;requestAnimationFrame(frame)}requestAnimationFrame(frame);
})()"""

def run(browser, base, name, profile, viewport, args):
    label = name + "-" + viewport["name"]
    folder = args.out / label
    folder.mkdir(parents=True,exist_ok=True)
    report = {"profile":name,"viewport":viewport,"revision":os.getenv("GITHUB_SHA","local"),"events":[],"errors":[],"network_errors":[],"visual":[],"status":"failed"}
    context = browser.new_context(viewport={"width":viewport["width"],"height":viewport["height"]},has_touch=viewport["touch"],is_mobile=viewport["touch"],device_scale_factor=1,record_video_dir=str(folder))
    context.tracing.start(screenshots=True,snapshots=True,sources=True)
    page = context.new_page()
    page.set_default_timeout(10000)
    page.add_init_script(INIT)
    page.on("pageerror",lambda e: report["errors"].append(str(e)))
    page.on("requestfailed",lambda req: report["network_errors"].append({"url":req.url,"failure":req.failure}))
    page.on("response",lambda res: report["network_errors"].append({"url":res.url,"status":res.status}) if res.status>=400 else None)
    start=time.monotonic()
    def execute(action):
        op=action["op"]
        entry={"at_ms":round((time.monotonic()-start)*1000),"action":action,"status":"failed"}
        report["events"].append(entry)
        print(label, json.dumps(action), flush=True)
        if op=="click":
            loc=page.locator(action["target"])
            loc.tap() if viewport["touch"] else loc.click()
        elif op=="key":
            if name=="snake" and viewport["touch"] and action["key"] in ("ArrowDown","ArrowLeft","ArrowRight","ArrowUp"):
                target={"ArrowDown":"Down","ArrowLeft":"Left","ArrowRight":"Right","ArrowUp":"Up"}[action["key"]]
                page.get_by_role("button",name=target,exact=True).tap()
                entry["input_transport"]="touch D-pad"
            else:
                page.keyboard.press(action["key"])
                entry["input_transport"]="keyboard"
        elif op=="hold":
            page.keyboard.down(action["key"])
            try: page.wait_for_timeout(action["ms"])
            finally: page.keyboard.up(action["key"])
        elif op=="drag":
            points=action["points"]
            page.mouse.move(*points[0]);page.mouse.down()
            try:
                for point in points[1:]: page.mouse.move(*point,steps=5)
            finally: page.mouse.up()
        elif op=="fill": page.locator(action["target"]).fill(action["value"])
        elif op=="wait": page.wait_for_timeout(action["ms"])
        elif op=="expect": page.wait_for_function(action["js"],timeout=action.get("timeout",10000))
        elif op=="pad":
            page.evaluate("""axes=>{window.__qaPad=axes===null?null:{connected:true,id:'QA synthetic pad',index:0,mapping:'standard',axes,buttons:Array.from({length:17},()=>({pressed:false,value:0}))}}""",action["axes"])
        elif op=="adaptive":
            for choice in action["choices"]:
                if page.evaluate(choice["when"]):
                    entry["resolved"]=choice["action"]
                    execute(choice["action"])
                    break
            else: raise AssertionError("No adaptive rule matched")
        elif op=="checkpoint":
            path=folder/(action["name"]+".png")
            page.screenshot(path=str(path),animations="disabled")
            entry["sample"]=page.evaluate(action.get("sample","null"))
            reference=args.baseline/label/path.name if args.baseline else None
            visual={"checkpoint":action["name"],"status":"no-reference","sha256":hashlib.sha256(path.read_bytes()).hexdigest()}
            if reference and reference.exists():
                visual.update(diff(path,reference,folder/(action["name"]+"-diff.png")))
                if args.strict_visual and (visual["status"]!="compared" or visual["changed_pixel_fraction"]>args.max_diff):
                    report["visual"].append(visual)
                    raise AssertionError("Visual regression threshold exceeded")
            elif args.strict_visual: raise AssertionError("Required visual baseline missing: "+str(reference))
            report["visual"].append(visual)
        else: raise ValueError("Unknown action "+op)
        entry["status"]="passed"
    try:
        page.goto(base+profile["route"],wait_until="domcontentloaded")
        page.wait_for_function(profile["ready"])
        steps=profile["steps"]
        if args.replay:
            old=json.loads(args.replay.read_text())
            if old.get("status")!="passed": raise ValueError("Only successful full sessions may be replayed")
            if old["profile"]!=name or old["viewport"]!=viewport: raise ValueError("Replay profile/viewport mismatch")
            # Adaptive parent entry is a decision record; resolved child is the actual action.
            steps=[e["action"] for e in old["events"][:-1] if e["action"]["op"]!="adaptive"]
        for step in steps: execute(step)
        execute({"op":"expect","js":"document.documentElement.scrollWidth <= innerWidth + 1"})
        if report["errors"] or report["network_errors"]: raise AssertionError("Browser runtime/network error")
        report["status"]="passed"
    except Exception:
        report["failure"]=traceback.format_exc()
        try: page.screenshot(path=str(folder/"failure.png"),timeout=3000)
        except Exception: pass
    finally:
        try:
            report["telemetry"]=page.evaluate("""() => {const v=window.__qaFrameTimes||[];const s=v.slice().sort((a,b)=>a-b);return {frame_samples:v.length,mean_frame_ms:v.length?v.reduce((a,b)=>a+b,0)/v.length:null,p95_frame_ms:s.length?s[Math.floor((s.length-1)*.95)]:null,canvas_count:document.querySelectorAll('canvas').length,viewport:[innerWidth,innerHeight]}}""")
        except Exception: pass
        context.tracing.stop(path=str(folder/"trace.zip"))
        context.close()
        report["elapsed_ms"]=round((time.monotonic()-start)*1000)
        (folder/"report.json").write_text(json.dumps(report,indent=2))
        print(label,report["status"],report.get("failure",""),flush=True)
    return report["status"]=="passed"

def selftest(out):
    out.mkdir(parents=True,exist_ok=True)
    a=out/"a.png";b=out/"b.png";d=out/"diff.png"
    Image.new("RGB",(10,10),"black").save(a)
    changed=Image.new("RGB",(10,10),"black");changed.putpixel((0,0),(255,0,0));changed.save(b)
    assert diff(a,a,d)["changed_pixel_fraction"]==0
    assert diff(a,b,d)["changed_pixel_fraction"]==.01
    print("PASS visual comparator identical and one changed pixel",flush=True)

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--project",action="append",choices=PROFILES)
    p.add_argument("--out",type=Path,default=Path("playtest-results"))
    p.add_argument("--baseline",type=Path)
    p.add_argument("--strict-visual",action="store_true")
    p.add_argument("--max-diff",type=float,default=.08)
    p.add_argument("--replay",type=Path)
    p.add_argument("--desktop-only",action="store_true")
    p.add_argument("--selftest",action="store_true")
    args=p.parse_args()
    args.out=args.out.resolve()
    args.out.mkdir(parents=True,exist_ok=True)
    if args.selftest: selftest(args.out/"selftest")
    names=args.project or [n for n in PROFILES if (ROOT/PROFILES[n]["route"]/"index.html").exists()]
    if not names: raise SystemExit("No applicable profiles")
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/"
    viewports=[{"name":"desktop","width":1280,"height":850,"touch":False},{"name":"mobile","width":390,"height":844,"touch":True}]
    if args.desktop_only: viewports=viewports[:1]
    if args.replay: viewports=[json.loads(args.replay.read_text())["viewport"]]
    results=[]
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv("PLAYTEST_CHROMIUM") or None,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
            try:
                for name in names:
                    for viewport in viewports: results.append(run(browser,base,name,PROFILES[name],viewport,args))
            finally: browser.close()
    finally: server.shutdown();server.server_close()
    (args.out/"summary.json").write_text(json.dumps({"passed":sum(results),"total":len(results),"failed":len(results)-sum(results)},indent=2))
    if not all(results): raise SystemExit(1)
if __name__=="__main__": main()
