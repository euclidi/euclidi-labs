import argparse, json, os, subprocess, sys, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'playtest-results'/'ascii-armory'
OUT.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen([sys.executable,'-m','http.server','8792','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    for _ in range(60):
        try:
            urllib.request.urlopen('http://127.0.0.1:8792/',timeout=1).close()
            break
        except Exception: time.sleep(.1)
    with sync_playwright() as p:
        browser=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for tag,vp in [('desktop',{'width':1280,'height':800}),('mobile',{'width':390,'height':844})]:
            page=browser.new_page(viewport=vp,has_touch=tag=='mobile',reduced_motion='reduce')
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto('http://127.0.0.1:8792/ascii-armory/')
            page.wait_for_function("document.querySelector('#ascii').textContent.trim().length>100",timeout=30000)
            page.locator('#side').click()
            page.wait_for_timeout(120)
            frames=set()
            for i in range(16):
                if i: page.locator('#next').click()
                page.wait_for_function("n=>document.querySelector('#number').textContent.startsWith(String(n).padStart(2,'0'))",arg=i+1)
                page.wait_for_timeout(120)
                s=page.locator('#ascii').text_content()
                assert len(s.strip())>100 and len(set(s.replace(' ','').replace(chr(10),'')))>4,(tag,i,'blank or low contrast')
                assert s not in frames,(tag,i,'duplicate render')
                frames.add(s)
                page.screenshot(path=str(OUT/f'{tag}-{i+1:02}.png'))
            assert int(page.locator('#viewport').get_attribute('data-parts'))>5
            page.locator('#blind').click()
            assert page.locator('#name').inner_text()=='UNLABELED FORM'
            assert page.locator('#blind').get_attribute('aria-pressed')=='true'
            page.locator('#blind').click()
            page.locator('#detail').select_option('64')
            page.wait_for_timeout(120)
            assert page.locator('#resolution').inner_text().startswith('64 x')
            old=page.locator('#ascii').text_content()
            page.locator('#spin').click()
            page.wait_for_timeout(700)
            assert page.locator('#ascii').text_content()!=old
            page.locator('#spin').click()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
            assert not errors,errors
            page.close()
        browser.close()
    print('PASS: 16 unique live frames at desktop and mobile sizes; hide labels, detail, rotation')
finally:
    server.terminate()
    server.wait(timeout=10)
