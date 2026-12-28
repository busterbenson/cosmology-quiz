"""Optional browser smoke test against locally served Pages output."""
from playwright.sync_api import sync_playwright

def check_layout(page):
    sky=page.locator('#sky').bounding_box()
    chat=page.locator('#chat').bounding_box()
    main=page.locator('#player main').bounding_box()
    assert page.evaluate('document.body.scrollWidth<=innerWidth')
    if page.viewport_size['width']<=760:
        assert abs(sky['width']-main['width'])<1
        assert abs(sky['width']-chat['width'])<1
        assert sky['y']+sky['height']<=chat['y']+1
    else:
        assert sky['x']+sky['width']<=chat['x']
        assert sky['y']<chat['y']+chat['height'] and chat['y']<sky['y']+sky['height']

with sync_playwright() as driver:
    browser=driver.chromium.launch()
    for width in [375,640,760,768,1100]:
        page=browser.new_page(viewport={'width':width,'height':800})
        errors=[]
        page.on('pageerror',lambda err:errors.append(err))
        page.goto('http://127.0.0.1:8113/')
        page.wait_for_selector('#read')
        assert page.locator('#sky g').count()==107
        check_layout(page)
        page.click('#read')
        assert page.locator('dialog[open]').is_visible()
        page.keyboard.press('Escape')
        page.click('#turn .go')
        for turn in range(10):
            assert f'Question {turn+1} of 10' in page.inner_text('#turn')
            check_layout(page)
            if turn==1:
                page.click('#back')
                assert page.locator('#turn input').first.is_checked()
                page.click('#turn .go')
            page.locator('#turn input').first.check()
            page.click('#turn .go')
        check_layout(page)
        page.locator('#results .match').first.click()
        assert page.locator('#results [aria-current=true] b').inner_text() in page.inner_text('#read')
        page.click('#historyBtn')
        page.locator('#log p button').first.click()
        page.click('#turn .go')
        page.click('#full')
        page.wait_for_selector('#image')
        assert page.inner_text('#gift h1')==page.locator('#results .match b').first.text_content()
        assert page.is_visible('#mail')
        assert page.is_visible('#copyLink')
        page.click('#returnSky')
        page.click('#again')
        page.click('#turn .go')
        for _ in range(10):
            page.check('[value=skip]')
            page.click('#turn .go')
        assert 'Still an open sky' in page.inner_text('#turn')
        assert not errors,errors
        print(width,'OK')
    browser.close()
