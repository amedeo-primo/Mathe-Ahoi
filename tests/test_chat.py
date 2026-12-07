from playwright.sync_api import sync_playwright
B='http://127.0.0.1:8787'
def login(pg,code,name,pin):
    pg.goto(B+'/');pg.evaluate("localStorage.setItem('pinsel_lang','de')");pg.reload();pg.wait_for_load_state('networkidle');pg.wait_for_timeout(500);pg.click('#inGo')
    pg.fill('#lgCode',code);pg.fill('#lgName',name);pg.fill('#lgPin',pin);pg.click('#lgGo');pg.wait_for_function("!$('loginOv').classList.contains('show')");pg.wait_for_timeout(300)
    if pg.is_visible('#shopOv'):pg.click('#shopClose')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');errs=[]
    t=b.new_page(viewport={'width':1200,'height':1000});t.on('pageerror',lambda e:errs.append(str(e)))
    t.goto(B+'/lehrer.html');t.fill('#em','lehrer-a@test.ch');t.fill('#pw','test1234');t.click('#fLogin button.main');t.wait_for_selector('#vHome:not(.hide)')
    t.fill('#newName','4c');t.click('#fNew button');t.wait_for_timeout(600);code=t.locator('.code').first.inner_text().strip()
    s1=b.new_page(viewport={'width':1000,'height':900});s1.on('pageerror',lambda e:errs.append(str(e)));login(s1,code,'Kapitän Blau','1234')
    s2=b.new_page(viewport={'width':1000,'height':900});login(s2,code,'Möwe','4321')
    s1.wait_for_timeout(1800);print('btn visible',s1.is_visible('#chatBtn'))
    s1.click('#chatBtn');s1.wait_for_timeout(400);s1.fill('#chatTxt','Ich verstehe den Kosinussatz nicht');s1.click('#chatF button.main');s1.wait_for_timeout(700)
    print('s1 list:',s1.inner_text('#chatList')[:60].replace('\n',' | '))
    t.locator('#tClasses [data-a=open]').first.click();t.wait_for_timeout(900)
    print('threads:',t.inner_text('#thList').replace('\n',' | '))
    t.click('#thList button:has-text("Kapitän Blau")');t.wait_for_timeout(500);t.fill('#cmTxt','Schau dir Aufgabe 1 nochmals an!');t.click('#cmForm button.main');t.wait_for_timeout(500)
    t.click('#thList button[data-s=""]');t.wait_for_timeout(300);t.fill('#cmTxt','Morgen Prüfung, viel Glück!');t.click('#cmForm button.main');t.wait_for_timeout(600)
    t.screenshot(path='/tmp/chat_teacher.png',full_page=True)
    s1.evaluate("1");s1.wait_for_timeout(9000);print('s1 now:',s1.inner_text('#chatList').replace('\n',' | ')[:200])
    s1.screenshot(path='/tmp/chat_student.png')
    s2.evaluate("dispatchEvent(new Event('x'))");s2.click('#chatBtn');s2.wait_for_timeout(1500);print('s2 sees:',s2.inner_text('#chatList').replace('\n',' | ')[:200])
    t.click('#chatToggle');t.wait_for_timeout(700);s2.wait_for_timeout(9000);print('s2 off:', 'ausgeschaltet' in s2.inner_text('#chatBody'))
    print(errs);b.close()
