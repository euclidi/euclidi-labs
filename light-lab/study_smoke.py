"""Actual browser smoke test for the Light Lab fundamentals route."""
import functools, http.server, pathlib, threading, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'test-artifacts'/'light-lab'
OUT.mkdir(parents=True,exist_ok=True)
handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT))
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for width,height in [(1280,800),(390,844)]:
            page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('console',lambda m:errors.append(m.text) if m.type=='error' and ('Shader Error' in m.text or 'VALIDATE_STATUS' in m.text) else None)
            page.goto(f'http://127.0.0.1:{server.server_port}/light-lab/study.html',wait_until='networkidle')
            page.wait_for_function('window.lightStudyState?.().ready',timeout=30000)
            stage=page.locator('#stage')
            initial=Image.open(io.BytesIO(stage.screenshot())).convert('RGB')
            assert len(initial.getcolors(maxcolors=10000000))>100,'Viewport is not a shaded render'
            page.locator('#lessons button').nth(1).click()
            page.wait_for_function('lightStudyState().shape===1 && lightStudyState().mode===2')
            page.locator('#el').evaluate("(el)=>{el.value=10;el.dispatchEvent(new Event('input',{bubbles:true}))}")
            low=page.evaluate('lightStudyState().projection')
            page.locator('#el').evaluate("(el)=>{el.value=80;el.dispatchEvent(new Event('input',{bubbles:true}))}")
            high=page.evaluate('lightStudyState().projection')
            assert low>high*10,(low,high)
            page.locator('#modes button').nth(1).click()
            page.wait_for_timeout(400)
            diagnostic=Image.open(io.BytesIO(stage.screenshot())).convert('RGB')
            assert ImageChops.difference(initial,diagnostic).getbbox(),'No rendering response'
            page.locator('#modes button').nth(3).click()
            page.wait_for_timeout(400)
            stage.screenshot(path=str(OUT/f'five-values-{width}.png'))
            page.locator('#reset').click()
            page.wait_for_function('lightStudyState().shape===0')
            page.wait_for_timeout(300)
            page.screenshot(path=str(OUT/f'studio-{width}.png'),full_page=True)
            assert not errors,errors
            print(f'{width}x{height}: rendered, controls respond, low/high projection {low:.3f}/{high:.3f}, no page or shader errors')
            page.close()
        browser.close()
finally:
    server.shutdown()
