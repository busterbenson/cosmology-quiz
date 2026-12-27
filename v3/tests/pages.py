"""Optional browser smoke test against locally served Pages output."""
from playwright.sync_api import sync_playwright

with sync_playwright() as driver:
    browser=driver.chromium.launch()
    for width in [375,1100]:
        page=browser.new_page(viewport={'width':width,'height':800})
        errors=[]
        page.on('pageerror',lambda err:errors.append(err))
        page.goto('http://127.0.0.1:8113/')
        page.click('#begin',timeout=5000)
        for turn in range(10):
            assert page.locator('progress').get_attribute('value')==str(turn+1)
            assert page.evaluate('document.body.scrollWidth<=innerWidth')
            if turn==1:
                page.click('#back')
                page.locator('input[name=choice]').first.check()
                page.click('button[type=submit]')
            page.locator('input[name=choice]').first.check()
            if turn%2==0:
                page.check('[value=confident]')
            page.click('button[type=submit]')
        assert page.locator('article').count()>0
        page.locator('summary').first.click()
        page.click('#reset')
        for _ in range(10):
            page.check('[value=skip]')
            page.click('button[type=submit]')
        assert page.locator('article').count()==0
        assert not errors,errors
        print(width,'OK')
    browser.close()
