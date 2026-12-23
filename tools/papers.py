import os
from playwright.sync_api import sync_playwright
# folder that holds this repo, npm/ (three) and src/ (Poly Haven HDRIs)
WORK = os.environ.get('WORK', os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')))
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':960,'height':1000});g.goto('file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), 'papers.html')));g.wait_for_timeout(500)
    for i in ['slip','rota','keys','clip','badge','fridge']: g.locator('#'+i).screenshot(path=f'/tmp/{i}.png')
