"""Writes the Symmy Tech agency pages (home, work, pricing, process, about, faq, contact, start, thanks, 404).
Run from the repo root:  python3 _src/build.py            -> writes the live pages
                         python3 _src/build.py --preview DIR -> self-contained copy with relative links
Never touches /go, /demo, /concept, /templates, /roofer-demo, site.css or site.js (the template shop uses those)."""
import os, re, shutil, sys

SITE = 'https://symmytech.online'
MAIL = 'sathvik@symmytech.online'
KEY = '4d225dbc-c826-4a3c-8cdd-f6aee44c306a'  # Web3Forms public form key, already in the live pages
S = 'M372 116H228A88 88 0 0 0 228 292L229 292L265 220H228A16 16 0 0 1 228 188H300A72 72 0 0 0 372 116Z'

def mark(second):
    return f'<svg viewBox="116 116 280 280" aria-hidden="true"><path fill="currentColor" d="{S}"/><path fill="{second}" transform="rotate(180 256 256)" d="{S}"/></svg>'

def go(n):
    return f'{SITE}/go/?n={n}&amp;a=Symmy%20Tech'

NAV = [('/work/', 'Samples'), ('/pricing/', 'Price'), ('/about/', 'About'), ('/faq/', 'Questions')]

def head(path, title, desc, bar, index=True, preload=''):
    links = lambda: ''.join(f'<a href="{u}"{" aria-current=page" if u == path else ""}>{t}</a>' for u, t in NAV)
    url = SITE + path
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="{bar}">
{f'<link rel="canonical" href="{url}">' if index else '<meta name="robots" content="noindex, nofollow">'}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Symmy Tech">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/img/site/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/familjen.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/albert.woff2" as="font" type="font/woff2" crossorigin>
{preload}<link rel="stylesheet" href="/studio.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">Skip to the page</a>
<header class="top" style="--bar:{bar}">
<a class="logo" href="/" aria-label="Symmy Tech, home">{mark('#fff' if bar == '#bfb21a' else '#bfb21a')}<span>Symmy Tech</span></a>
<nav aria-label="Main">{links()}</nav>
<a class="btn" href="/contact/"><span>Get a </span>free sample</a>
<details class="menu"><summary aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg></summary><nav aria-label="Menu">{links()}<a href="/process/">How it works</a></nav></details>
</header>
<main id="main">
'''

FOOT = f'''</main>
<footer>
<div class="ft">
<div><a class="mail" href="mailto:{MAIL}">{MAIL}</a>
<p>Sathvik, Bengaluru, India. I reply within one business day.</p></div>
<ul><li><a href="/work/">Samples</a></li><li><a href="/pricing/">Price</a></li><li><a href="/process/">How it works</a></li><li><a href="/about/">About</a></li><li><a href="/faq/">Questions</a></li><li><a href="/contact/">Contact</a></li></ul>
</div>
WORDMARK
<p class="fine">© 2026 Symmy Tech. Prices are in US dollars. The sample sites are concept designs, not client work.</p>
</footer>
<script src="/studio.js" defer></script>
</body>
</html>
'''
_svg = open(os.path.join(os.path.dirname(__file__), 'logo-on-dark.svg')).read()
FOOT = FOOT.replace('WORDMARK', re.sub(r'<svg [^>]*>', '<svg class="word" viewBox="140 116 1879 280" aria-hidden="true">', _svg[_svg.index('<svg'):], count=1).strip())

def field(id, name, label, attrs='', need='', wide=False, tag='input', opts='', hint='', form=''):
    req = f' required data-name="{need}"' if need else ''
    d = ' '.join(x for x in [f'{id}-h' if hint else '', f'{id}-err'] if x)
    a = f'id="{id}" name="{name}" aria-describedby="{d}"{req} {attrs}'
    ctl = {'input': f'<input {a}>', 'textarea': f'<textarea {a}></textarea>', 'select': f'<select {a}>{opts}</select>'}[tag]
    h = f'<small id="{id}-h">{hint}</small>' if hint else ''
    return f'<div{" class=w" if wide else ""}><label for="{id}">{label}</label>{h}{ctl}<p class="err" id="{id}-err"></p></div>'

def form_open(name, subject):
    return f'''<form class="f" name="{name}" method="POST" action="https://api.web3forms.com/submit" data-check>
<input type="hidden" name="access_key" value="{KEY}"><input type="hidden" name="redirect" value="{SITE}/thanks/"><input type="hidden" name="from_name" value="Symmy Tech website"><input type="hidden" name="subject" value="{subject}">
<input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="display:none">
'''

REQUEST = form_open('contact', 'New sample request from the Symmy Tech website') + '\n'.join([
    field('f-business', 'business', 'Business name', 'autocomplete="organization"', 'your business name', True),
    field('f-name', 'name', 'Your name', 'autocomplete="name"', 'your name'),
    field('f-email', 'email', 'Email', 'type="email" autocomplete="email"', 'your email address'),
    field('f-message', 'message', 'What you do and where', 'rows="3" placeholder="Med spa in Tulsa. Our site now is tulsaglow.example, or we don’t have one."', 'what you do and where', True, 'textarea'),
]) + '\n<div class="w"><button class="btn" type="submit">Send me a free sample</button></div><p role="status"></p>\n</form>'

NEXT = f'''<aside>
<p class="lead">Within one business day I’ll email you a link to a sample site with your name, city and phone number on it.</p>
<p>Look at it on your phone and show it to whoever you like. No call needed. If it’s not for you, you owe nothing and I won’t keep emailing.</p>
<p>Rather just write? <a class="go" href="mailto:{MAIL}">{MAIL}</a></p>
</aside>'''

def end(title='What’s your business called?', cls='brass'):
    return f'<section class="{cls} end" id="request"><h2>{title}</h2>{REQUEST}{NEXT}</section>\n'

def screens(k, eager=False):
    name, what = {'medspa': ('Wrenfield Aesthetics', 'med spa'), 'roofer': ('Kettleman Roofing', 'roofing')}[k]
    n = {'medspa': 'med_spas', 'roofer': 'roofers'}[k]
    lz = '' if eager else ' loading="lazy" decoding="async"'
    return f'''<div class="screens">
<figure><a class="win" href="{go(n)}" target="_blank" rel="noopener" aria-label="Open the {what} sample"><picture><source media="(max-width:900px)" srcset="/img/site/{k}-phone.webp" width="640" height="3200"><img src="/img/site/{k}-wide.webp" width="1500" height="3167" alt="{name}, a sample {what} website"{lz}></picture></a></figure>
<figure><a class="win" href="{go(n)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="/img/site/{k}-phone.webp" width="640" height="3200" alt=""{lz}></a></figure>
</div>'''

WEEK = '''<div class="week" role="group" aria-label="Seven working days from payment to launch">
<div class="row days"><span></span><div class="track" aria-hidden="true"><span>Before</span><span>Day 1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>Day 7</span><span>After</span></div></div>
<div class="row"><b>You see a free sample<small>With your name on it. Nothing to pay.</small></b><div class="track"><span class="lt" style="grid-column:1">$0</span></div></div>
<div class="row"><b>I build your first draft<small>Pay the first half, send your photos and prices.</small></b><div class="track"><span style="grid-column:2/5">$300</span></div></div>
<div class="row"><b>You ask for changes<small>Two rounds, in plain words, by email.</small></b><div class="track"><span class="lt" style="grid-column:5/8">Two rounds</span></div></div>
<div class="row"><b>It goes live on your domain<small>Pay the second half that day.</small></b><div class="track"><span class="dk" style="grid-column:8">$300</span></div></div>
<div class="row"><b>It’s yours<small>Nothing more to pay, or $40 a month if you want me to look after it.</small></b><div class="track"><span class="lt" style="grid-column:9">$0</span></div></div>
</div>'''

FAQ = {
 'Trust': [
  ('Why are you in India, and is this legit?', 'I’m Sathvik, and I live in Bengaluru. Working from here is how a site can cost $600. You see a sample before you pay, you pay against an invoice through PayPal or by bank transfer, and never with gift cards or crypto.', 'My bank details only ever come on the invoice. If they ever seem to change by email, ask me first.'),
  ('Are these samples client work?', 'No. I designed them to show what I build. The names, reviews and prices on them are made up, and each one says so at the top.'),
  ('Why did you write to me?', 'I look for local businesses whose website is slow, hard to use on a phone, or missing. If I got that wrong, reply “no” and I won’t write again.'),
  ('Can we talk on the phone?', 'Yes. Most of the work happens by email, but if you’d like a call we’ll book one during your day.'),
 ],
 'Money': [
  ('What if I don’t like the sample?', 'Then you owe nothing. Tell me what feels wrong and I’ll try another direction, or we leave it there.'),
  ('What if I don’t like the first draft?', 'Tell me before you approve it and you get the full $300 back. You owe nothing more, and I keep the design.'),
  ('How do I pay?', 'I email you a PayPal invoice in US dollars. You can pay from a PayPal account, or by card where PayPal offers it. An international bank transfer works too, though your bank may charge a fee.'),
  ('Are there monthly fees?', 'Only if you want the $40 care plan. Without it, the only regular cost is your domain name, usually $10 to $20 a year, paid to the registrar.'),
  ('Is there a contract?', 'One page of plain terms: the price, the dates, the two rounds of changes and the refund. The care plan runs month to month, with 30 days’ notice to stop.'),
 ],
 'The website': [
  ('How long does it take?', 'You see a first draft within 3 business days and the finished site is live within 7, counted from the day I have your deposit and your content.'),
  ('What do you need from me?', 'Your logo if you have one, a few photos, your services and prices, the towns you serve, your hours and two or three reviews you’re proud of. Rough notes are fine. I write the pages and send them back for your OK.'),
  ('Do I own it?', 'Yes. Once the second half is paid, the design and content are yours. The domain is in your name from the start.'),
  ('What about changes after launch?', 'Anything broken in the first 30 days I fix for free. Small edits after that are part of the $40 care plan, or $25 an hour, agreed before I start.'),
  ('What happens if I leave?', 'You get the files and every login. Your domain is already in your name, so nothing is held back.'),
 ],
}
def qa(items):
    return ''.join('<details><summary>%s</summary><div>%s</div></details>' % (q[0], ''.join(f'<p>{p}</p>' for p in q[1:])) for q in items)

PAGES = {}

# ------------------------------------------------------------------ home
pre = '<link rel="preload" as="image" href="/img/site/medspa-wide.webp" media="(min-width:901px)" fetchpriority="high">\n<link rel="preload" as="image" href="/img/site/medspa-half.webp" media="(max-width:900px)" fetchpriority="high">\n'
F = FAQ
PAGES['/'] = head('/', 'Symmy Tech: websites for small US businesses, $600', 'See a free sample of your new website, with your business name on it, before you pay. $300 to start, $300 when it’s live, about a week from start to finish.', '#bfb21a', preload=pre) + f'''
<section class="hero brass">
<div class="say">
<h1><span><i>See your new website</i></span><span><i>before you pay for it.</i></span></h1>
<div class="under"><p class="lead">I’m Sathvik. I build websites for small businesses in the US. Yours is $600, and a sample with your name on it is free.</p>
<div class="acts"><a class="btn" href="#request">Get a free sample</a><a class="go" href="#try">Try your name on one</a></div></div>
</div>
<div class="screens">
<figure><a class="win" href="{go('med_spas')}" target="_blank" rel="noopener"><picture><source media="(max-width:900px)" srcset="/img/site/medspa-half.webp" width="460" height="1653"><img src="/img/site/medspa-wide.webp" width="1500" height="3167" fetchpriority="high" alt="Sample med spa website: a close portrait and the line We’ll tell you when you don’t need it"></picture></a><figcaption>A med spa sample. <a class="go" href="{go('med_spas')}" target="_blank" rel="noopener">Open it</a></figcaption></figure>
<figure><a class="win" href="{go('roofers')}" target="_blank" rel="noopener"><picture><source media="(max-width:900px)" srcset="/img/site/roofer-half.webp" width="460" height="1653"><img src="/img/site/roofer-phone.webp" width="640" height="3200" alt="Sample roofing website on a phone: Round Rock roofs, priced line by line"></picture></a><figcaption>A roofing sample. <a class="go" href="{go('roofers')}" target="_blank" rel="noopener">Open it</a></figcaption></figure>
</div>
</section>

<section class="white" style="padding-bottom:clamp(56px,6vw,100px)">
<form class="ask" id="try" action="#try">
<label for="n">Your business name</label><label for="c">Your city</label><label for="t">Your kind of business</label>
<span>We’re <input id="n" maxlength="40" placeholder="your business" autocomplete="organization" enterkeyhint="done"></span> <span>in <input id="c" maxlength="28" placeholder="your city" autocomplete="address-level2" enterkeyhint="done"></span> <span>and we’re a <select id="t"><option value="med_spas">med spa</option><option value="roofers">roofer</option></select></span>
</form>
<div class="pv" aria-live="off">
<div class="spa" data-pv="med_spas"><img src="/img/site/pv-blue.webp" width="2000" height="1125" alt="" loading="lazy">
<div class="bar"><b data-n>Wrenfield Aesthetics</b><i>Book a consultation</i></div>
<div class="txt"><strong>Come and talk first. It’s free.</strong><span>Twenty minutes with a nurse or aesthetician in <u style="text-decoration:none" data-c>Round Rock</u>, and a written plan with prices to take home.</span></div></div>
<div class="roof" data-pv="roofers" data-off><div class="bar"><b data-n>Kettleman Roofing</b><i>Call us</i></div>
<div class="txt"><strong><u style="text-decoration:none" data-c>Round Rock</u> roofs, priced line by line.</strong></div>
<picture><source media="(max-width:900px)" srcset="/img/site/pv-nail-m.webp"><img src="/img/site/pv-nail.webp" width="1280" height="640" alt="" loading="lazy"></picture></div>
</div>
<div class="after"><p>That’s one screen of it. The whole site works, with your name all the way through. In a different trade? <a class="go" href="#request">Tell me which</a> and I’ll make one for it.</p>
<a class="btn" id="open" href="{go('med_spas')}" target="_blank" rel="noopener">Open the whole site</a></div>
</section>

<section class="ink why">
<h2>Built around what your customers ask</h2>
<figure class="piece"><div class="bleed"><picture><source media="(max-width:900px)" srcset="/img/site/depth-m.webp" width="780" height="1168"><img src="/img/site/depth.webp" width="2160" height="1324" loading="lazy" alt="Chart from the med spa sample showing how deep each treatment goes, from HydraFacial at the surface to Botox in the muscle"></picture></div>
<figcaption class="cap"><h3>“Why does this one cost more?”</h3><p>Med spa clients can’t see the difference between a peel and a filler. This chart on the med spa sample shows how deep each treatment goes, so the price makes sense before they call.</p></figcaption></figure>
<div class="pair">
<figure class="piece"><img src="/img/site/estimate.webp" width="1240" height="1200" loading="lazy" alt="Sample roof estimate with nine priced lines and a total of $15,673"><figcaption class="cap"><h3>“What am I paying for?”</h3><p>The roofing sample prints a full estimate, line by line. Tap a line and it says why it’s there.</p></figcaption></figure>
<figure class="piece"><div class="bleed"><picture><source media="(max-width:900px)" srcset="/img/site/hail-m.webp" width="780" height="1446"><img src="/img/site/hail.webp" width="1700" height="1049" loading="lazy" alt="Hail last night? A yellow storm section with what to do first and a call button"></picture></div><figcaption class="cap"><h3>“It hailed last night. Now what?”</h3><p>Three things to do, one number to call. It’s written for someone standing in the yard with a phone.</p></figcaption></figure>
</div>
<p class="more"><a class="go" href="/work/">See both samples, and seven other trades</a></p>
</section>

<section class="white money">
<h2>$600. Half to start, half when it’s live.</h2>
{WEEK}
<div class="gets"><h3>What the $600 covers</h3>
<ul><li>Up to 5 pages, written from your notes</li><li>Made for phones first, with tap-to-call</li><li>A contact form that emails you</li><li>Titles, descriptions and a map link for Google</li><li>Setup on your own domain</li><li>Free fixes for 30 days after launch</li><li>Your $300 back if you don’t like the first draft</li><li>Two rounds of changes</li></ul></div>
</section>

<section class="paper who">
<p class="big">It’s just me, Sathvik. <span data-here>I’m in Bengaluru, India, so your morning is my evening.</span></p>
<div class="cols">
<div><p>I design the site, build it, answer your emails and send the invoice. Write in your morning and you’ll usually have an answer the same day.</p><p>Being here is also why it’s $600.</p></div>
<div><p>I made the samples on this page to show how I work. They aren’t client jobs, and I won’t pretend they are. That’s the reason you get to see yours before you pay anything.</p><p><a class="go" href="/about/">More about working with me</a></p></div>
</div>
</section>

<section class="white qa">
<div class="stay"><h2>Fair questions</h2><p><a class="go" href="/faq/">All the questions</a></p></div>
<div>{qa([F['Trust'][0], F['Money'][1], F['Money'][2], F['The website'][1], F['The website'][2]])}</div>
</section>
{end()}''' + FOOT

# ------------------------------------------------------------------ samples
TR = [('dentists', 'Dental', 'Evening and Saturday hours up front, and a first visit explained step by step.'),
 ('chiropractors', 'Chiropractic', 'What the first hour looks like, what it costs, and which insurance counts.'),
 ('salons', 'Hair salon', 'Cuts and color with prices, the team, and an appointment request.'),
 ('plumbers', 'Plumbing', 'For emergencies: the call button stays on screen and prices are flat.'),
 ('hvac', 'Heating and air', 'Repairs, new systems and a maintenance club, with the areas covered.'),
 ('contractors', 'Remodeling', 'Kitchens, baths and additions, then how a remodel runs from visit to finish.'),
 ('cleaners', 'House cleaning', 'What every clean covers, and a flat price from bedrooms and bathrooms.')]
PAGES['/work/'] = head('/work/', 'Sample websites for nine trades | Symmy Tech', 'Sample websites by Symmy Tech for med spas, roofers, dentists, salons, plumbers and other local businesses. Open any of them on your phone.', '#ffffff') + f'''
<section class="white ph"><h1>Open them on your phone</h1><p class="lead">These are whole working sites, one for each trade. I made them to show what I build, so the businesses, reviews and prices on them are made up. Yours is built around your real ones.</p></section>
<section class="show petrol">{screens('medspa', True)}<div class="txt"><h2>Med spa</h2><div><p class="lead">Prices on the front page, a chart of how deep each treatment goes, and a planner that turns “what’s bothering you?” into a place to start.</p><p><a class="go" href="{go('med_spas')}" target="_blank" rel="noopener">Open the med spa sample</a></p></div></div></section>
<section class="show yellow">{screens('roofer')}<div class="txt"><h2>Roofing</h2><div><p class="lead">A full estimate anyone can read, a page for the morning after a storm, a cost calculator, and a dashboard where you see each request.</p><p><a class="go" href="{go('roofers')}" target="_blank" rel="noopener">Open the roofing sample</a></p></div></div></section>
<section class="white"><h2 style="margin-bottom:clamp(30px,4vw,64px)">Seven more trades</h2>
''' + ''.join(f'<a class="trade" href="{go(n)}" target="_blank" rel="noopener"><h3>{t}</h3><p>{p}</p><span class="shot"><img src="/img/site/{n}.webp" width="900" height="535" alt="{t} sample website" loading="lazy" decoding="async"></span></a>\n' for n, t, p in TR) + f'''<p class="lead" style="margin-top:36px">Not on the list? I’ll still make you a sample. Tell me what you do.</p></section>
{end()}''' + FOOT

# ------------------------------------------------------------------ price
PAGES['/pricing/'] = head('/pricing/', 'Price: $600 for the whole website | Symmy Tech', 'A free sample, $300 to start, $300 when your website is live. Optional care for $40 a month. Your $300 back if you don’t like the first draft.', '#bfb21a') + f'''
<section class="brass ph"><h1>$600 for the whole website</h1>
<dl class="bill">
<div><dt>$0</dt><dd><b>To see a sample</b><p>With your business name, city and phone number on it. No card, no call.</p></dd></div>
<div><dt>$300</dt><dd><b>To start</b><p>You get a first draft within 3 business days. If you don’t like it, tell me before you approve it and all $300 comes back.</p></dd></div>
<div><dt>$300</dt><dd><b>When it’s live</b><p>Due on launch day, within 7 business days of the first payment and your content. The site is then yours.</p></dd></div>
<div><dt>$40</dt><dd><b>A month after that, only if you want it</b><p>I look after hosting, security and updates, and make up to 30 minutes of small edits each month. Stop with 30 days’ notice.</p></dd></div>
</dl></section>
<section class="white"><h2>What’s in it</h2><ul class="list">
<li><h3>Up to 5 pages</h3><p>Usually a front page, your services and prices, about you, and how to reach you. I write them from your notes and you OK every word.</p></li>
<li><h3>Built for phones</h3><p>Your number is one tap away and the pages open quickly on a weak signal.</p></li>
<li><h3>A form that reaches you</h3><p>Requests land in your email with what the person needs and how to call them back.</p></li>
<li><h3>The Google basics</h3><p>Page titles, descriptions and a map link. I can’t promise you a ranking, and nobody honest can.</p></li>
<li><h3>Two rounds of changes</h3><p>Send each round in one email, in plain words. “Swap the top photo for the one of the truck” is perfect.</p></li>
<li><h3>Your domain, your files</h3><p>I set it up on your own address. The domain stays in your name, and the files are yours once it’s paid.</p></li>
</ul></section>
<section class="paper"><h2>What could cost extra</h2><p class="lead">You’d hear about each of these before it happens.</p><ul class="list">
<li><h3>$10 to $20 a year</h3><p>Your domain name, paid to the registrar. If you already own one, we use it.</p></li>
<li><h3>$25 an hour</h3><p>Work beyond the 5 pages and two rounds, such as a page for every town you serve. Agreed in writing first.</p></li>
<li><h3>Usually $0</h3><p>Hosting. A small business site normally fits a free plan.</p></li>
</ul></section>
<section class="white qa"><div class="stay"><h2>About the money</h2></div><div>{qa(F['Money'])}</div></section>
{end()}''' + FOOT

# ------------------------------------------------------------------ process
PAGES['/process/'] = head('/process/', 'How it works, in seven working days | Symmy Tech', 'From a free sample to a live website in seven working days: what happens, what you send, and when you pay.', '#ffffff') + f'''
<section class="white ph"><h1>Seven working days, start to live</h1><p class="lead">The clock starts when I have your first payment and your content. You can do your whole part from your phone.</p>{WEEK}</section>
<section class="paper"><h2>What I need from you</h2><ul class="list">
<li><h3>Photos</h3><p>Three to five of your work, your team or your place. Phone photos are fine.</p></li>
<li><h3>Services and prices</h3><p>A list is enough. Leave prices out if you don’t publish them.</p></li>
<li><h3>Towns and hours</h3><p>Where you work and when people can reach you.</p></li>
<li><h3>Two or three reviews</h3><p>Real ones, from Google or a text message, with a first name.</p></li>
<li><h3>Your logo</h3><p>If you have one. If not, your name set well does the job.</p></li>
</ul></section>
<section class="white"><h2>What you get at the end</h2><p class="lead">A site on your own domain, every login, and the files. If you ever want to move on, you can take all of it with you.</p><p style="margin-top:28px"><a class="go" href="/pricing/">See the price</a></p></section>
{end()}''' + FOOT

# ------------------------------------------------------------------ about
PAGES['/about/'] = head('/about/', 'About Sathvik, who builds the sites | Symmy Tech', 'Symmy Tech is Sathvik, one person in Bengaluru, India, building websites for small US businesses.', '#e8e8e3') + f'''
<section class="paper ph who"><h1>One person, start to finish</h1>
<div class="cols"><div><p class="lead">Symmy Tech is me, Sathvik. <span data-here>I’m in Bengaluru, India, so your morning is my evening.</span></p></div>
<div><p class="lead">I design and build websites for small US businesses. The person who quotes your site is the person who makes it.</p></div></div></section>
<section class="white"><h2>Working with someone this far away</h2><ul class="list">
<li><h3>Your morning, my evening</h3><p>India is 9½ to 10½ hours ahead of New York, depending on the time of year. I work evenings here, so your email usually gets its answer the same day, and always within one business day.</p></li>
<li><h3>Email, or a call</h3><p>Most of it happens by email, whenever suits you. If you’d rather talk, we book a call in your daytime.</p></li>
<li><h3>You pay an invoice</h3><p>In US dollars, through PayPal or by international bank transfer. Half to start, half when it’s live.</p></li>
<li><h3>Everything in your name</h3><p>Your domain and your logins are yours, so the site never depends on me to stay up.</p></li>
</ul></section>
<section class="ink"><h2>How I make them</h2><div class="cols"><div><p class="lead">I start with what your customers ask before they pay, and build the page around the answers.</p></div><div><p>That’s why the roofing sample shows a full estimate and the med spa sample puts its prices on the front page. I look at every page on a phone first, because that’s where most people will find you.</p><p><a class="go" href="/work/">See the samples</a></p></div></div></section>
{end()}''' + FOOT

# ------------------------------------------------------------------ questions
PAGES['/faq/'] = head('/faq/', 'Questions before you pay | Symmy Tech', 'Who you’re dealing with, how payment and refunds work, how long it takes and who owns the website.', '#ffffff') + '''
<section class="white ph" style="padding-bottom:0"><h1>Ask before you pay</h1><p class="lead">You found me through a message from the other side of the world. Here’s what I’d want to know in your place.</p></section>
<section class="white">''' + ''.join(f'<div class="qa"><div class="stay"><h2>{k}</h2></div><div>{qa(v)}</div></div>' for k, v in F.items()) + f'''</section>
{end()}''' + FOOT

# ------------------------------------------------------------------ contact, thanks, 404
PAGES['/contact/'] = head('/contact/', 'Get a free sample of your website | Symmy Tech', 'Send your business name and what you do. Within one business day you get a link to a sample website with your name on it.', '#bfb21a') + end().replace('<h2>', '<h1 style="grid-column:1/-1">').replace('</h2>', '</h1>') + FOOT
PAGES['/thanks/'] = head('/thanks/', 'Got it, thank you | Symmy Tech', 'Your message reached Symmy Tech.', '#bfb21a', False) + f'''
<section class="brass ph"><h1>Got it. Thank you.</h1><p class="lead">I read every message myself and I’ll reply within one business day. If you asked for a sample, it will have your name on it.</p><div class="acts"><a class="btn" href="/work/">Look at the samples</a><a class="go" href="mailto:{MAIL}">{MAIL}</a></div></section>
''' + FOOT
PAGES['/404.html'] = head('/404.html', 'Page not found | Symmy Tech', 'This page doesn’t exist.', '#bfb21a', False) + '''
<section class="brass ph"><h1>There’s nothing at this address</h1><p class="lead">The link may be old or mistyped. The samples and the price are where you’d expect.</p><div class="acts"><a class="btn" href="/">Go to the front page</a><a class="go" href="/work/">Samples</a><a class="go" href="/pricing/">Price</a></div></section>
''' + FOOT

# ------------------------------------------------------------------ client intake (same field names as before)
trades = ''.join(f'<option>{t}</option>' for t in ['Roofing', 'Plumbing', 'Heating &amp; air (HVAC)', 'Cleaning', 'Contractor / remodeling', 'Dental', 'Med spa', 'Chiropractic', 'Salon', 'Other'])
PAGES['/start/'] = head('/start/', 'Tell me about your business | Symmy Tech', 'The form for new Symmy Tech clients: services, hours, reviews and photos.', '#ffffff', False) + f'''
<section class="white ph" style="padding-bottom:0"><h1>Tell me about your business</h1><p class="lead">For new clients. It takes about 10 minutes, rough notes are fine, and you can skip anything you’d rather email to <a href="mailto:{MAIL}">{MAIL}</a>.</p></section>
<section class="white"><div style="max-width:980px">{form_open('intake', 'New client intake form')}
<fieldset><legend>The basics</legend>
{field('i-business', 'business', 'Business name', 'autocomplete="organization"', 'your business name')}
{field('i-name', 'name', 'Your name', 'autocomplete="name"', 'your name')}
{field('i-email', 'email', 'Email', 'type="email" autocomplete="email"', 'your email address')}
{field('i-phone', 'phone', 'Phone number for the site', 'type="tel" autocomplete="tel"', 'the phone number for your site')}
{field('i-website', 'website', 'Current website <em>(if any)</em>', 'type="url" inputmode="url" placeholder="https://"')}
{field('i-niche', 'niche', 'Trade', '', 'your trade', tag='select', opts='<option value="">Choose one</option>' + trades)}
{field('i-area', 'service_area', 'City and the towns you serve', 'placeholder="Round Rock, Georgetown, north Austin"', 'your city and the towns you serve', True)}
</fieldset>
<fieldset><legend>What you do</legend>
{field('i-services', 'services', 'Services and prices', 'rows="4" placeholder="Shingle repair, from $350"', '', True, 'textarea', hint='One per line. Add a starting price where you have one.')}
{field('i-hours', 'hours', 'Hours', 'rows="2" placeholder="Mon-Fri 7am-6pm, Sat 8am-2pm"', '', True, 'textarea')}
{field('i-reviews', 'reviews', 'Your best reviews', 'rows="4"', '', True, 'textarea', hint='Paste them with the first name, or link to your Google profile.')}
</fieldset>
<fieldset><legend>Photos and anything else</legend>
{field('i-photos', 'photos_link', 'Link to your logo and photos', 'type="url" inputmode="url" placeholder="https://drive.google.com/..."', '', True, hint='A shared Google Drive, Dropbox or iCloud folder. Or attach them to an email.')}
{field('i-notes', 'notes', 'Anything else', 'rows="3" placeholder="Colors you like, sites you admire, a domain you own"', '', True, 'textarea')}
</fieldset>
<div class="w"><button class="btn" type="submit">Send my details</button></div><p role="status"></p></form></div></section>
''' + FOOT

def out(path):
    return path.strip('/') + '/index.html' if path not in ('/', '/404.html') else {'/': 'index.html'}.get(path, '404.html')

def relative(html, file):
    up = '../' * file.count('/')
    def fix(m):
        u = m.group(2)
        p, _, h = u.partition('#')
        p = p.lstrip('/')
        if p == '' or p.endswith('/'): p += 'index.html'
        return f'{m.group(1)}{up}{p}{"#" + h if h else ""}"'
    return re.sub(r'((?:href|src|srcset)=")(/(?!/)[^"]*)"', fix, html)

if __name__ == '__main__':
    prev = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == '--preview' else None
    base = prev or '.'
    for path, html in PAGES.items():
        f = out(path)
        if prev:
            html = relative(html, f).replace('<html lang="en">', '<html lang="en" data-preview>')
        dst = os.path.join(base, f)
        os.makedirs(os.path.dirname(dst) or '.', exist_ok=True)
        open(dst, 'w').write(html)
    if prev:
        for x in ('studio.css', 'studio.js', 'favicon.svg'): shutil.copy(x, base)
        for x in ('fonts', 'img/site'): shutil.copytree(x, os.path.join(base, x), dirs_exist_ok=True)
    print('wrote', len(PAGES), 'pages to', base)
