import json,sys
A=dict(cut='42daa8f6ac5c246b9f21d8dec650b29b',night='eeab58a853c8d9a4b1f0ffbba6b56c04',evening='edd22118d99d55d028f0ffb95be296e7',morning='a20443e6379e2445cf941970870639cf',wallcut='a84b2c2f4a6f6204a2a044373bc9aeb8',house='ed6bcfa16c046be2fc88f7d9a9972229',solar='3cd5ae423f25e34a5ce99adf26cdd8c6',heat='6ec1fda824ff9f8478298e91602d89ba',water='61c233c8708d39f47d0e1c1f43632454',wall='64d0eb2db189012b13463f1729f3388b',roof='220f400f448a330adcbe23e18d0fba5d',yard='5ff804087c5b3a62984fe6485e77e735',wsolar='8a1796362aef888e5875810af8e4f50f',wwater='4aed8cd54ebc479373077eb11cc68aaf',wyard='a4b788f02225916e948f8a7226fa129f',tool='7b4676a64cdf75b293023ca04d3844e0',shade='9999a3de2bced8636fdcae4664fdc5f9')
B={k:'/_blob/'+v for k,v in A.items()}
FONT='https://fonts.googleapis.com/css2?family=Dosis:wght@600&family=LINE+Seed+JP:wght@100;400;700;800&display=swap'
FF="'LINE Seed JP', 'Hiragino Sans', sans-serif"
INK,SKY,LAMP,GREY='#10245a','#a2d4f5','#ffd27a','#eaf4fb'
X='clamp(20px, 4vw, 64px)'
GIANT='margin: 0; font-size: clamp(48px, 9vw, 184px); font-weight: 400; line-height: 1.14; letter-spacing: -0.06em'
BIG='margin: 0; font-size: clamp(31px, 4.6vw, 90px); font-weight: 400; line-height: 1.3; letter-spacing: -0.045em'
MID='margin: 0; font-size: clamp(22px, 2.1vw, 34px); font-weight: 700; line-height: 1.45; letter-spacing: -0.01em'
P='margin: 0; font-size: 16px; font-weight: 400; line-height: 1.95'
BTN=f'display: inline-block; border-radius: 40px; box-sizing: border-box; padding: 19px 30px; background: {INK}; color: #ffffff; font-size: 16px; font-weight: 700; line-height: 1.4; text-align: center; text-decoration: none'
TXT='display: inline-block; padding: 12px 0; color: inherit; font-size: 16px; font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 7px'
MARK='M52 26h16v38l-16 12zM106 44l36 28v22l-36-28-66 54v93H20V112zM148 56h20v129h-20zM106 98l25 25H80zM52 126l16-12v36h96v14H68v74H52zM176 104l16 14v95H80v-13h96zM148 230h16v40h-16z'
BASE='compact: this.props.compact ?? false, wide: !(this.props.compact ?? false)'
def page(fn,title,body,w=1280,h=3000,js='return { '+BASE+' };',ctor='',tone='white',chrome=True,css='',bg='#ffffff',foot=True,extra=''):
    top=f'<dc-import name="Header" compact="{{{{ compact }}}}" tone="{tone}" hint-size="100%,76px"></dc-import>\n<main>\n' if chrome else ''
    bot=('</main>\n'+('<dc-import name="Footer" hint-size="100%,900px"></dc-import>\n' if foot else '')) if chrome else ''
    open(fn+'.dc.html','w').write(f'''<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="{FONT}">
<style>body{{margin:0}}a:focus-visible,button:focus-visible,select:focus-visible,input:focus-visible{{outline:3px solid #2f6fd6;outline-offset:3px}}{css}@media (prefers-reduced-motion:reduce){{*{{animation:none!important;transition:none!important}}}}</style>
</helmet>
<div style="word-break: auto-phrase; font-feature-settings: 'palt'; font-family: {FF}; color: {INK}; background: {bg}">
{top}{body}{bot}</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"compact":{{"editor":"boolean","default":false}}{extra},"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
{ctor}  renderVals() {{ {js} }}
}}
</script>
</body>
</html>
''')
IF=lambda c,b,d='true':f'<sc-if value="{{{{ {c} }}}}" hint-placeholder-val="{{{{ {d} }}}}">\n{b}</sc-if>\n'
def rows(R,line='#10245a',w='220px'):
    return ''.join(f'<div style="display: flex; flex-wrap: wrap; gap: 2px 32px; padding: 20px 0; border-top: 1px solid {line}"><dt style="flex: 0 0 {w}; font-size: 17px; font-weight: 700; line-height: 1.8">{k}</dt><dd style="flex: 1 1 260px; min-width: 0; margin: 0; font-size: 16px; font-weight: 400; line-height: 1.9">{v}</dd></div>\n' for k,v in R)
def faq(q): return ''.join(f'<details open style="border-top: 1px solid {INK}; padding: 22px 0"><summary style="font-size: 18px; font-weight: 700; line-height: 1.7; cursor: pointer">{a}</summary><p style="{P}; margin-top: 8px">{b}</p></details>\n' for a,b in q)
def split(h,inner,bg='#ffffff',fg=INK):
    return f'<section style="background: {bg}; color: {fg}; padding: clamp(72px, 9vw, 160px) {X}">\n<div style="display: flex; flex-wrap: wrap; gap: 32px 4vw">\n<h2 style="{BIG}; flex: 1 1 300px; min-width: 0">{h}</h2>\n<div style="flex: 2 1 min(100%, 560px); min-width: 0">\n{inner}</div>\n</div>\n</section>\n'
def title(t,bg,lead=''):
    l=f'<p style="{P}; font-size: 18px; max-width: 32em; margin-top: 20px">{lead}</p>' if lead else ''
    return f'<section style="background: {bg}; padding: clamp(40px, 6vw, 110px) {X} clamp(32px, 3.4vw, 60px)">\n<h1 style="{GIANT}">{t}</h1>{l}\n</section>\n'
def pic(k,alt,style): return f'<img src="{B[k]}" alt="{alt}" style="display: block; {style}">'
AL=dict(solar='屋根に並んだ太陽光パネルのイラスト',heat='家の横に設置したエコキュートのイラスト',water='蛇口からコップに水を注ぐイラスト',wall='足場を組んで外壁を塗り替えている家のイラスト',roof='瓦を補修中の屋根のイラスト',yard='カーポートとフェンスのある前庭のイラスト',wsolar='屋根に太陽光パネル、外壁の横に蓄電池がある白い住宅',wwater='外壁の横に設置した全館用の浄水装置',wyard='砂利を敷いて整地した駐車スペース')
# ---- Header
NAV=[('サービス','Services'),('施工事例','Works'),('工事の流れと保証','Flow'),('会社案内','Company')]
logo=f'<a href="Main.dc.html" aria-label="アフターホーム トップページ" style="display: flex; align-items: center; gap: 10px; min-height: 76px; color: inherit; text-decoration: none"><svg viewBox="18 24 178 248" width="30" height="42" aria-hidden="true" fill="currentColor"><path d="{MARK}"></path></svg><span style="font-family: Dosis, {FF}; font-size: 27px; font-weight: 600; white-space: nowrap">After home</span></a>'
page('Header','ヘッダー',f'''<header style="background: {{{{ bg }}}}; color: {{{{ fg }}}}; padding-left: {X}; display: flex; flex-wrap: wrap; align-items: stretch; justify-content: space-between">
{logo}
'''+IF('wide',f'<div style="display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: stretch; gap: 0 clamp(18px, 2.4vw, 40px)">\n<nav aria-label="メインメニュー" style="display: flex; flex-wrap: wrap; align-items: center; gap: 0 clamp(18px, 2.4vw, 40px)">'+''.join(f'<a href="{u}.dc.html" style="padding: 14px 0; font-size: 15px; font-weight: 700; color: inherit; text-decoration: none">{t}</a>' for t,u in NAV)+f'</nav>\n<a href="Contact.dc.html" style="display: flex; align-items: center; padding: 0 34px; min-height: 76px; background: {{{{ cbg }}}}; color: {{{{ cfg }}}}; font-size: 15px; font-weight: 700; text-decoration: none">お問い合わせ</a>\n</div>\n')
+IF('compact',f'<button type="button" onClick="{{{{ toggle }}}}" aria-expanded="{{{{ open }}}}" style="width: 76px; min-height: 76px; border: 0; background: {{{{ cbg }}}}; color: {{{{ cfg }}}}; font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer">{{{{ label }}}}</button>\n','false')
+IF('open','<nav aria-label="メニュー" style="flex: 1 0 100%; box-sizing: border-box; padding: 12px 20px 32px 0; display: flex; flex-direction: column">'+''.join(f'<a href="{u}.dc.html" style="padding: 12px 0; font-size: 30px; font-weight: 700; letter-spacing: -0.03em; color: inherit; text-decoration: none">{t}</a>' for t,u in NAV)+'</nav>\n','false')+'</header>\n',1280,76,
f'''const compact = this.props.compact ?? false, open = compact && this.state.open;
    const T = {{ white: ['#ffffff', '{INK}'], sky: ['{SKY}', '{INK}'],  ink: ['{INK}', '#ffffff'] }}[this.props.tone ?? 'white'];
    return {{ compact, wide: !compact, open, bg: T[0], fg: T[1], cbg: T[1], cfg: T[1] === '#ffffff' ? '{INK}' : '#ffffff', label: open ? '閉じる' : 'メニュー', toggle: () => this.setState({{ open: !this.state.open }}) }};''','  constructor(props) { super(props); this.state = { open: false }; }\n',chrome=False,extra=',"tone":{"editor":"enum","options":["white","sky","red","ink"],"default":"white"}')
# ---- Footer
page('Footer','お問い合わせとフッター',f'''<section style="background: {SKY}; overflow: hidden">
<div style="padding: clamp(72px, 9vw, 160px) {X} 0; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 32px 5vw">
<div style="flex: 1 1 min(100%, 480px); min-width: 0"><h2 style="{GIANT}">お問い合わせ</h2><p style="{P}; margin-top: 14px; font-size: 17px">現地調査とお見積もりは無料です。資料のご請求だけでも承ります。</p></div>
<div style="flex: 0 1 380px; min-width: 0"><p style="margin: 0; font-size: 28px; font-weight: 700; line-height: 1.4">[東京の電話番号]</p><p style="margin: 0 0 20px; font-size: 15px; line-height: 1.8">受付時間　平日9:00〜18:00</p><a href="Contact.dc.html" style="{BTN}; width: 100%">お問い合わせフォーム</a></div>
</div>
<div aria-hidden="true" style="position: relative; height: 45vw; margin-top: 3vw; overflow: hidden">
<div style="position: absolute; left: 2.6vw; top: 0; font-family: Dosis, {FF}; font-size: 22.6vw; font-weight: 600; line-height: 1; letter-spacing: -0.03em; white-space: nowrap; color: #ffffff">After home</div>
<img src="{B['cut']}" alt="" style="position: absolute; left: 0; top: 13.6vw; display: block; width: 100%; aspect-ratio: 2036 / 1144">
</div>
</section>
<footer style="position: relative; background: {INK}; color: #ffffff; padding: 48px {X} 40px">
<div style="display: flex; flex-wrap: wrap; gap: 28px 72px; justify-content: space-between">
<p style="{P}; font-size: 15px">アフターホーム<br>東京都豊島区 [池袋オフィスの住所]</p>
<nav aria-label="フッターメニュー" style="display: flex; flex-wrap: wrap; gap: 0 28px">'''+''.join(f'<a href="{u}.dc.html" style="padding: 11px 0; font-size: 15px; color: #ffffff; text-decoration: none">{t}</a>' for t,u in NAV+[('個人情報保護方針','Contact')])+f'''</nav>
</div>
<p style="margin: 24px 0 0; font-size: 13px; color: #b9c6e4">画像はイメージです。© After home</p>
</footer>
''',1280,1100,chrome=False)
# ---- 電気の一日
def lay(k,a,o): return f'<img src="{B[k]}" alt="{a}" style="position: absolute; inset: 0; display: block; width: 100%; height: 100%; opacity: {o}">'
FP=[('gen','M1500 232 L1500 330 L1300 330 L1300 640'),('store','M1690 200 L1746 330 L1746 985 L1846 985'),('draw','M1846 925 L1746 925 L1746 662 L1360 662 L1360 740'),('sell','M1590 190 L1700 118 L2036 58'),('buy','M2036 560 L1746 560 L1746 640 L1420 640 L1420 700')]
day=f'''<section aria-label="電気の一日" style="background: {INK}; color: #ffffff; overflow: hidden">
<div style="position: relative; height: {{{{ sh }}}}; overflow: hidden; background: {SKY}">
<div style="position: absolute; right: {{{{ ir }}}}; bottom: 0; width: {{{{ iw }}}}; aspect-ratio: 2036 / 1144">
{lay('house','屋根に太陽光パネルを載せた2階建て住宅。時刻に合わせて空と部屋の明かりが変わる','1')}{lay('morning','','{{ om }}')}{lay('evening','','{{ oe }}')}{lay('night','','{{ on }}')}
<svg viewBox="0 0 2036 1144" aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%" fill="none" stroke-linejoin="round" stroke-linecap="round">'''+''.join(f'<g style="opacity: {{{{ f.{k} }}}}; transition: opacity .4s"><path d="{d}" stroke="#10245a" stroke-width="12"></path><path class="ah-flow" d="{d}" stroke="#ffd27a" stroke-width="6" stroke-dasharray="2 18"></path></g>' for k,d in FP)+f'''</svg>
<sc-for list="{{{{ tags }}}}" as="g" hint-placeholder-count="2"><span style="position: absolute; left: {{{{ g.x }}}}; top: {{{{ g.y }}}}; transform: translate(-50%, -50%); padding: 5px 13px; border-radius: 20px; background: #ffffff; color: {INK}; font-size: 15px; font-weight: 700; line-height: 1.6; white-space: nowrap">{{{{ g.t }}}}</span></sc-for>
</div>
<div style="position: absolute; left: {X}; top: {{{{ tt }}}}; width: {{{{ tw }}}}; color: {{{{ ink }}}}; transition: color .3s">
<h2 style="margin: 0; font-size: clamp(17px, 1.5vw, 26px); font-weight: 700; line-height: 1.6">太陽光と蓄電池のある一日</h2>
<p style="margin: 0.06em 0 0 -0.04em; font-size: clamp(76px, 11.4vw, 230px); font-weight: 400; line-height: 1.05; letter-spacing: -0.06em; font-variant-numeric: tabular-nums">{{{{ clock }}}}</p>
<p aria-live="polite" style="margin: 14px 0 0; font-size: clamp(16px, 1.35vw, 23px); font-weight: 700; line-height: 1.85">{{{{ say }}}}</p>
</div>
</div>
<div style="padding: 26px {X} 34px; display: flex; flex-wrap: wrap; align-items: center; gap: 18px 4vw">
<label style="flex: 1 1 min(100%, 420px); min-width: 0; font-size: 15px; font-weight: 700">時刻を動かす<input class="ah-range" type="range" min="6" max="24" step="0.25" value="{{{{ t }}}}" onInput="{{{{ slide }}}}" onChange="{{{{ slide }}}}" aria-valuetext="{{{{ clock }}}}" style="display: block; width: 100%; height: 44px; margin: 0; accent-color: {LAMP}; cursor: pointer"></label>
<div style="display: flex; flex-wrap: wrap; gap: 8px"><sc-for list="{{{{ jumps }}}}" as="j" hint-placeholder-count="5"><button type="button" onClick="{{{{ j.go }}}}" aria-pressed="{{{{ j.on }}}}" style="min-width: 60px; min-height: 48px; padding: 0 16px; border: 1px solid #8fa3d6; border-radius: 24px; background: {{{{ j.bg }}}}; color: {{{{ j.fg }}}}; font-family: inherit; font-size: 16px; font-weight: 700; cursor: pointer">{{{{ j.n }}}}</button></sc-for></div>
<p style="flex: 1 0 100%; margin: 0; font-size: 13px; line-height: 1.8; color: #b9c6e4">電気の動きは一例です。天候、使用量、機種によって変わります。</p>
</div>
</section>
'''
dayjs='''const compact = this.props.compact ?? false, { t, out } = this.state, c = (x) => Math.max(0, Math.min(1, x));
    const om = c((9 - t) / 2.5), oe = c((t - 15) / 2.2), on = c((t - 17.6) / 1.8), sun = t < 17.5, h = Math.floor(t) % 24, m = Math.round((t % 1) * 60);
    const f = { gen: sun, store: t >= 9 && t < 15.5, draw: t >= 15.5, sell: !out && t >= 10.5 && t < 15, buy: !out && (t < 8 || t >= 21) };
    if (out && t < 9) f.draw = true;
    const say = out ? (sun ? '停電しても、発電した電気と蓄電池の電気を使えます。使える範囲は機種によって異なります。' : '停電しても、昼にためた電気で冷蔵庫や照明を使えます。使える範囲は機種によって異なります。')
      : t < 9 ? '日が昇ると発電が始まり、まず家で使う電気に回ります。' : t < 15.5 ? '使いきれない電気を蓄電池にためます。さらに余った分は売電します。' : t < 21 ? '日が傾いたら、昼にためた電気を使い始めます。' : 'ためた電気で足りない分は、電力会社から買います。';
    const go = (v, o) => () => this.setState({ t: v, out: o });
    return { compact, wide: !compact, t, om, oe: oe * (1 - on * 0.4), on, say, clock: h + ':' + String(m).padStart(2, '0'),
      sh: compact ? '168vw' : 'calc(100vw * 1144 / 2036)', ir: compact ? '-12vw' : '0', iw: compact ? '172vw' : '100%', tt: compact ? '28px' : '4.6vw', tw: compact ? 'calc(100% - 40px)' : '37vw', ink: on > 0.45 ? '#ffffff' : 'INK',
      f: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v ? 1 : 0])),
      tags: [['gen', 'つくる', '64%', '17%'], ['store', 'ためる', '91%', '94%'], ['draw', '蓄電池から使う', '91%', '94%'], ['sell', '売る', '94%', '5%'], ['buy', '買う', '94%', '49%']].filter((g) => f[g[0]] && !(g[0] === 'store' && f.draw)).map(([k, n, x, y]) => ({ t: n, x: compact && k !== 'gen' ? (k === 'draw' ? '80%' : '85%') : x, y: compact && k === 'sell' ? '1%' : y })),
      slide: (e) => this.setState({ t: Number(e.target.value) }),
      jumps: [['朝', 7, false], ['昼', 13, false], ['夕方', 17, false], ['夜', 22, false], ['停電', 20, true]].map(([n, v, o]) => { const a = o ? out : !out && t === v; return { n, on: a, bg: a ? 'LAMP' : 'transparent', fg: a ? 'INK' : '#ffffff', go: go(v, o) }; }) };'''.replace("'INK'",f"'{INK}'").replace("'LAMP'",f"'{LAMP}'")
page('DayHouse','電気の一日',day,1280,900,dayjs,'  constructor(props) { super(props); this.state = { t: 13, out: false }; }\n',chrome=False,css='.ah-flow{animation:ah-flow 1.1s linear infinite}@keyframes ah-flow{to{stroke-dashoffset:-20}}')
# ---- 外壁の色
COL=[('白','#f3f1ea'),('生成り','#e8dfca'),('砂','#d3bf9c'),('小麦','#c9a56a'),('亜麻','#b8a88c'),('灰白','#d5d8d6'),('桜','#dfb9ae'),('珊瑚','#c9735a'),('煉瓦','#a3492f'),('弁柄','#7d3227'),('栗','#5b3a2b'),('焦茶','#3f2d25'),('若草','#aebb84'),('抹茶','#7f8f55'),('常磐','#3d5f48'),('深緑','#24423a'),('水','#a9c9d6'),('空','#6f9fbe'),('納戸','#2f6277'),('紺','#1f3560'),('鼠','#9a9d9f'),('鉛','#6a7076'),('鉄','#444b52'),('墨','#25282c')]
wal=f'''<section style="background: {{{{ c }}}}; color: {{{{ fg }}}}; transition: background .5s, color .5s; overflow: hidden">
<div style="display: flex; flex-wrap: wrap; align-items: stretch">
<div style="flex: 1 1 min(100%, 460px); min-width: 0; box-sizing: border-box; padding: clamp(56px, 6vw, 110px) {X}; display: flex; flex-direction: column; justify-content: space-between; gap: 36px">
<div><h2 style="margin: 0; font-size: clamp(17px, 1.5vw, 26px); font-weight: 700; line-height: 1.6">外壁の色を選ぶ</h2><p aria-live="polite" style="margin: 0.05em 0 0 -0.03em; font-size: clamp(76px, 11.4vw, 230px); font-weight: 400; line-height: 1.15; letter-spacing: -0.05em; white-space: nowrap">{{{{ name }}}}</p></div>
<div><div role="group" aria-label="外壁の色" style="display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); max-width: 640px"><sc-for list="{{{{ cols }}}}" as="k" hint-placeholder-count="24"><button type="button" onClick="{{{{ k.pick }}}}" aria-label="{{{{ k.n }}}}" aria-pressed="{{{{ k.on }}}}" style="height: clamp(46px, 5vw, 84px); padding: 0; border: 0; background: {{{{ k.c }}}}; box-shadow: {{{{ k.ring }}}}; position: relative; z-index: {{{{ k.z }}}}; cursor: pointer"></button></sc-for></div>
<p style="{P}; margin-top: 20px; max-width: 34em">実際のご提案では、ご自宅の画像に69色を当てはめてご確認いただけます。この画面の色は見本です。</p></div>
</div>
<div style="flex: 1.25 1 min(100%, 520px); min-width: 0; position: relative; background: {{{{ c }}}}; transition: background .5s"><img src="{B['wallcut']}" alt="選んだ色を外壁に当てはめた2階建て住宅" style="display: block; width: 100%; height: 100%; aspect-ratio: 1176 / 1104; object-fit: cover; object-position: right center"></div>
</div>
</section>
'''
page('WallColor','外壁の色',wal,1280,700,'const C = '+json.dumps(COL,ensure_ascii=False)+''', i = this.state.i, L = (h) => { const v = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    return { '''+BASE+f''', c: C[i][1], name: C[i][0], fg: L(C[i][1]) > 0.2 ? '{INK}' : '#ffffff',
      cols: C.map(([n, c], k) => ({{ n, c, on: k === i, z: k === i ? 2 : 1, ring: k === i ? '0 0 0 3px #ffffff, 0 0 0 6px {INK}' : 'none', pick: () => this.setState({{ i: k }}) }})) }};''','  constructor(props) { super(props); this.state = { i: 14 }; }\n',chrome=False)
DAY='<dc-import name="DayHouse" compact="{{ compact }}" hint-size="100%,860px"></dc-import>\n'
WALL='<dc-import name="WallColor" compact="{{ compact }}" hint-size="100%,660px"></dc-import>\n'
# ---- Main
SV=[('solar','太陽光・蓄電池','Solar','新設、増設、蓄電池の入れ替え'),('heat','エコキュート・電化','Services','給湯器の交換、IHへの切り替え'),('water','浄水・UFB','Services','家全体の浄水、フィルター交換'),('wall','外壁','Services','塗り替え、目地の補修、張り替え'),('roof','屋根','Services','瓦の補修、塗装、雨どいの修理'),('yard','外構・お庭','Services','カーポート、フェンス、砂利敷き')]
WR=[('電気代が上がって困っている','太陽光・蓄電池','Solar'),('蓄電池やパワコンが10年近くたつ','蓄電池の入れ替え','Solar'),('お湯の出が悪い、給湯器が古い','エコキュート','Services'),('火を使わないキッチンにしたい','オール電化・IH','Services'),('水のにおいや味が気になる','オール浄水','Services'),('外壁を触ると白い粉がつく','外壁リフォーム','Services'),('瓦のズレや雨どいが心配','屋根の修繕','Services'),('駐車場や庭を使いやすくしたい','外構・お庭','Services')]
LEAD='太陽光・蓄電池、外壁、屋根、水まわり、外構。住まいの工事と点検を承ります。'
HALT='2階建て住宅の断面のイラスト。屋根の太陽光パネル、寝室、浴室、居間、台所、カーポート、蓄電池、給湯器が見える'
PIN=dict(roof=('51%','23%'),solar=('69%','18.5%'),wall=('91%','49%'),heat=('94%','72%'),water=('74%','71%'),yard=('36%','60%'))
SCENE=''.join(f'<img src="{B[k]}" alt="{AL[k]}" aria-hidden="{{{{ d.{k}.hide }}}}" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; z-index: {{{{ d.{k}.z }}}}; clip-path: {{{{ d.{k}.clip }}}}; transition: {{{{ d.{k}.tr }}}}">\n' for k in PIN)
CARD=f'<p style="{BIG}">{{{{ now.name }}}}</p><p style="{P}; margin: 8px 0 4px">{{{{ now.text }}}}</p><a href="{{{{ now.to }}}}" style="{TXT}">くわしく見る</a>'
RAIL=f'<sc-for list="{{{{ rail }}}}" as="p" hint-placeholder-count="7"><button type="button" onClick="{{{{ p.pick }}}}" aria-pressed="{{{{ p.on }}}}" style="flex: 1 0 auto; min-height: 76px; padding: 0 18px; border: 0; border-top: 6px solid {{{{ p.line }}}}; background: {{{{ p.bg }}}}; color: {INK}; font-family: inherit; font-size: 16px; font-weight: 700; white-space: nowrap; cursor: pointer; transition: background .25s">{{{{ p.short }}}}</button></sc-for>'
hero=IF('wide',f'''<section style="background: {SKY}; overflow: hidden" onMouseMove="{{{{ move }}}}">
<div style="position: relative; padding-top: 5.8vw; overflow: hidden">
<div style="position: relative; transform-origin: {{{{ org }}}}; transform: {{{{ cam }}}}; transition: transform 1.1s cubic-bezier(.6,0,.2,1)">
<img src="{B['house']}" alt="{HALT}" style="display: block; width: 100%; aspect-ratio: 2036 / 1144">
<div style="position: absolute; left: 0; right: 0; top: -1px; height: 3vw; background: linear-gradient({SKY}, rgba(162, 212, 245, 0))"></div>
<div ref="{{{{ titleRef }}}}" style="position: absolute; left: 3.7vw; top: -5vw; transition: transform .5s cubic-bezier(.2,.8,.2,1)"><h1 style="margin: 0; font-size: 9.9vw; font-weight: 400; line-height: 1.1; letter-spacing: -0.06em; white-space: nowrap; animation: ah-rise 1.2s cubic-bezier(.2,.8,.2,1)">住みたい未来を創る。</h1></div>
<img src="{B['cut']}" alt="" aria-hidden="true" style="position: absolute; left: 0; top: 0; display: block; width: 100%; aspect-ratio: 2036 / 1144; pointer-events: none">
<sc-for list="{{{{ pins }}}}" as="p" hint-placeholder-count="6"><button type="button" onClick="{{{{ p.pick }}}}" aria-label="{{{{ p.short }}}}を見る" class="ah-pin" style="position: absolute; left: {{{{ p.x }}}}; top: {{{{ p.y }}}}; width: 48px; height: 48px; margin: -24px 0 0 -24px; padding: 0; border: 0; border-radius: 50%; background: rgba(255, 255, 255, .55); cursor: pointer"><span style="display: block; width: 18px; height: 18px; margin: 15px; border-radius: 50%; background: {INK}"></span></button></sc-for>
</div>
{SCENE}
<div style="position: absolute; z-index: 5; left: 4vw; top: 41%; width: 26vw; min-width: 270px; opacity: {{{{ homeO }}}}; pointer-events: {{{{ homeP }}}}; transition: opacity .4s">
<p style="{P}; font-size: clamp(16px, 1.35vw, 24px); font-weight: 700">{LEAD}</p>
<a href="Contact.dc.html" style="{BTN}; margin-top: 24px">無料で相談する</a>
</div>
'''+IF('zoomed',f'<div aria-live="polite" style="position: absolute; z-index: 6; left: 0; bottom: 0; box-sizing: border-box; width: clamp(420px, 46vw, 860px); padding: 2.6vw 3vw 2vw {X}; background: #ffffff; animation: ah-in .7s .35s cubic-bezier(.2,.8,.2,1) both">{CARD}</div>\n','false')+f'''</div>
<div role="group" aria-label="家の中を見る" style="display: flex; background: #ffffff">{RAIL}</div>
</section>
''')+IF('compact',f'''<section style="background: {SKY}; overflow: hidden">
<h1 style="margin: 0; position: relative; z-index: 2; padding: 14px 20px 0; font-size: 20vw; font-weight: 400; line-height: 1.1; letter-spacing: -0.08em">住みたい<br>未来を<br>創る。</h1>
<div style="position: relative; margin-top: -16vw; height: 113vw; overflow: hidden">
<img src="{B['house']}" alt="{HALT}" style="position: absolute; right: -13vw; bottom: 0; display: block; width: 178vw; max-width: none; aspect-ratio: 2036 / 1144; -webkit-mask-image: linear-gradient(transparent 0, #000 9%); mask-image: linear-gradient(transparent 0, #000 9%)">
<div style="position: absolute; left: 0; right: 0; bottom: 0; top: 18vw; isolation: isolate; pointer-events: none">
{SCENE}</div>
</div>
<div role="group" aria-label="家の中を見る" style="display: flex; overflow-x: auto; scrollbar-width: none; background: #ffffff">{RAIL}</div>
<div aria-live="polite" style="background: #ffffff; padding: 26px 20px 34px; min-height: 210px">'''+IF('zoomed',CARD,'false')+IF('home',f'<p style="{P}; font-size: 17px">{LEAD}</p><a href="Contact.dc.html" style="{BTN}; width: 100%; margin-top: 20px">無料で相談する</a>')+'''</div>
</section>
''','false')
LK=[('太陽光','Solar'),('蓄電池','Solar'),('エコキュート','Services'),('オール電化','Services'),('浄水','Services'),('外壁','Services'),('屋根','Services'),('外構','Services')]
serv=f'''<section style="padding: clamp(88px, 11vw, 200px) {X}">
<h2 style="margin: 0 0 1.4vw; font-size: clamp(17px, 1.5vw, 26px); font-weight: 700">承っている工事</h2>
<p class="ah-links" style="margin: 0; font-size: clamp(42px, 8vw, 164px); font-weight: 400; line-height: 1.22; letter-spacing: -0.055em">'''+' '.join(f'<a href="{u}.dc.html" style="display: inline-block; white-space: nowrap; margin-right: -0.22em; color: {INK}; text-decoration: none; transition: opacity .25s">{t}{"。" if n==7 else "、"}</a>' for n,(t,u) in enumerate(LK))+'''</p>
</section>
'''
ask=f'''<section style="background: {GREY}; padding: clamp(80px, 10vw, 180px) {X}">
<h2 style="margin: 0 0 1vw; font-size: clamp(17px, 1.5vw, 26px); font-weight: 700"><label for="ah-ask">お困りのことを選んでください</label></h2>
<div style="position: relative; border-bottom: 3px solid {INK}"><select id="ah-ask" onChange="{{{{ choose }}}}" style="display: block; width: 100%; height: 2em; padding: 0 1.1em 0 0; border: 0; border-radius: 0; background: transparent; color: {INK}; font-family: inherit; font-size: clamp(21px, 5vw, 100px); font-weight: 400; letter-spacing: -0.05em; appearance: none; -webkit-appearance: none; cursor: pointer">'''+''.join(f'<option value="{n}" style="font-size: 18px">{q}</option>' for n,(q,_,_) in enumerate(WR))+f'''</select><svg viewBox="0 0 24 24" aria-hidden="true" style="position: absolute; right: 0; top: 50%; width: clamp(24px, 4vw, 72px); transform: translateY(-50%); pointer-events: none" fill="none" stroke="{INK}" stroke-width="1.6"><path d="M4 8l8 8 8-8"></path></svg></div>
<div aria-live="polite" style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 18px 4vw; margin-top: clamp(24px, 2.6vw, 48px)"><p style="{P}; flex: 1 1 340px; max-width: 36em; font-size: 18px"><b>{{{{ ans.t }}}}</b><br>{{{{ ans.d }}}}</p><a href="{{{{ ans.to }}}}" style="{BTN}">この工事を見る</a></div>
</section>
'''
tool=f'''<section style="padding: clamp(80px, 10vw, 180px) 0 clamp(40px, 5vw, 90px) {X}; overflow: hidden">
<h2 style="{GIANT}; font-size: clamp(40px, 8vw, 164px); padding-right: 20px">工事のあとの家を、<br>3Dで確かめる。</h2>
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 32px 4vw; margin-top: clamp(32px, 4.4vw, 80px)">
<div style="flex: 1 1 280px; min-width: 0; padding-right: 20px"><p style="{P}; font-size: 17px">図面や写真をもとに、ご自宅の3Dを作成します。季節や時刻ごとの日当たり、パネルの置き方、カーポートの位置、外壁の色を、契約の前にご覧いただけます。</p><p style="{P}; margin-top: 18px; font-size: 14px; color: #4a5880">発電量は推定値です。計算の根拠は書面でお渡しします。画面はサンプルの家（架空）です。</p></div>
{pic('tool','家の3Dに太陽光パネルと外構を配置し、13時の日当たりを表示した画面','flex: 3 1 min(100%, 560px); min-width: 0; width: 100%; height: auto')}
</div>
</section>
'''
def wk(k,t,s,cs): return f'<article style="flex: 0 0 {{{{ {s} }}}}; scroll-snap-align: start"><div style="position: relative">{pic(k,AL[k],"width: 100%; height: {{ wh }}; object-fit: cover")}<span style="position: absolute; left: 0; top: 0; padding: 7px 14px; background: #ffffff; font-size: 13px; font-weight: 700">イメージ写真</span></div><h3 style="{MID}; margin-top: 16px">{t}</h3></article>\n'
works=f'''<section style="padding: clamp(80px, 11vw, 190px) 0 0">
<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 8px 32px; padding: 0 {X}; margin-bottom: clamp(24px, 3vw, 52px)"><h2 style="{GIANT}; font-size: clamp(50px, 7.6vw, 150px)">施工事例</h2><a href="Works.dc.html" style="{TXT}">すべて見る</a></div>
<div tabindex="0" role="region" aria-label="施工事例の一覧" style="display: flex; gap: clamp(12px, 1.6vw, 28px); overflow-x: auto; scrollbar-width: none; scroll-snap-type: x proximity; scroll-padding-left: {X}; padding: 0 {X} 18px">
'''+wk('wsolar','太陽光・蓄電池の設置','w1','')+wk('wwater','オール浄水装置の設置','w2','')+wk('wyard','ガレージの砂利敷き整地','w1','')+'</div>\n</section>\n'
FLOW=[('ご相談','電話またはフォームで承ります'),('現地調査','ご希望の日時に伺います'),('お見積もり','ここまで無料です'),('ご契約','内容と金額をご確認のうえで'),('着工','近隣へご挨拶してから始めます'),('完工','お立ち会いで仕上がりを確認します'),('定期点検','お引き渡し後も伺います')]
STC=['#dcf0fb','#c8e7f9','#b4def7','#a2d4f5','#8cc4ec','#74b2e2','#5b9fd8']
flow=f'''<section style="padding: clamp(80px, 11vw, 190px) 0 0">
<div style="position: relative; z-index: 1; width: fit-content; padding: 0 {X}"><h2 style="{GIANT}; font-size: clamp(48px, 8vw, 164px)">工事の流れ</h2><a href="Flow.dc.html" style="{TXT}">流れと保証をくわしく見る</a></div>
'''+IF('wide','<ol style="margin: -11.5vw 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); align-items: end">'+''.join(f'<li style="box-sizing: border-box; height: calc(210px + {(i-1)*3.6:.1f}vw); padding: 18px 14px 0 {"4vw" if i==1 else "18px"}; background: {STC[i-1]}"><span style="display: block; font-size: 17px; font-weight: 700; line-height: 1.4">{i}</span><span style="display: block; margin-top: 6px; font-size: clamp(19px, 1.75vw, 32px); font-weight: 400; letter-spacing: -0.04em; line-height: 1.4; white-space: nowrap">{t}</span><span style="display: block; margin-top: 6px; font-size: 14px; line-height: 1.75">{d}</span></li>\n' for i,(t,d) in enumerate(FLOW,1))+'</ol>\n')+IF('compact','<ol style="margin: 28px 0 0; padding: 0; list-style: none">'+''.join(f'<li style="margin-left: {(7-i)*4.6:.1f}vw; padding: 16px 20px; background: {STC[i-1]}"><span style="display: block; font-size: 22px; line-height: 1.5; letter-spacing: -0.03em"><b style="display: inline-block; width: 1.4em; font-size: 16px">{i}</b>{t}</span><span style="display: block; font-size: 15px; line-height: 1.7">{d}</span></li>\n' for i,(t,d) in enumerate(FLOW,1))+'</ol>\n','false')+'</section>\n'
visit=split('訪問販売について','<dl style="margin: 0">\n'+rows([('会社名と目的','訪問の際は、はじめに会社名、担当者名、ご用件をお伝えします。'),('お断りいただいた場合','契約をお断りになった方に、続けて、または改めて勧誘することはいたしません。'),('お見積もりの比較','他社との相見積もりで構いません。お見積もりの修正にも対応します。'),('クーリング・オフ','訪問販売によるご契約は、契約書面を受け取った日から8日以内であれば解除できます。')])+'</dl>\n')
mainjs='''const compact = this.props.compact ?? false, { on, prev, q } = this.state;
    const all = PINS, Q = ASKS, a = all.find((x) => x.id === on);
    const go = (id) => () => { if (id !== this.state.on) this.setState({ on: id, prev: this.state.on }); };
    return { compact, wide: !compact, w1: compact ? '86%' : '62%', w2: compact ? '66%' : '34%', wh: compact ? '64vw' : '39vw',
      move: this.move, titleRef: this.titleRef, now: a ?? all[1], home: !a, zoomed: !!a, homeO: a ? 0 : 1, homeP: a ? 'none' : 'auto',
      org: (a ?? all.find((x) => x.id === prev) ?? all[1]).x + ' ' + (a ?? all.find((x) => x.id === prev) ?? all[1]).y, cam: a ? 'scale(2.6)' : 'scale(1)',
      d: Object.fromEntries(all.map((x) => { const o = x.id === on, p = x.id === prev && on; return [x.id, { hide: !o, z: o ? 4 : x.id === prev ? 3 : 1, clip: 'circle(' + (o || p ? '150%' : '0%') + ' at ' + x.x + ' ' + x.y + ')', tr: o ? 'clip-path 1s .12s cubic-bezier(.7,0,.2,1)' : p ? 'none' : on ? 'none' : 'clip-path .8s cubic-bezier(.6,0,.2,1)' }]; })),
      pins: all.map((x) => ({ ...x, pick: go(x.id) })),
      rail: [{ id: null, short: '家全体' }, ...all].map((x) => { const o = x.id === on; return { ...x, on: o, line: o ? 'INK' : '#ffffff', bg: o ? 'GREY' : '#ffffff', pick: go(x.id) }; }),
      ans: Q[q], choose: (e) => this.setState({ q: Number(e.target.value) }) };'''.replace('PINS',json.dumps([dict(id=k,short=n,x=PIN[k][0],y=PIN[k][1],name=m,text=t,to=u+'.dc.html') for k,n,m,u,t in [
 ('roof','屋根','屋根の修繕','Services','瓦のズレや割れ、塗装のはがれ、雨どいの詰まりを直します。台風のあとの点検も承ります。'),
 ('solar','太陽光・蓄電池','太陽光・蓄電池','Solar','昼につくった電気をためて、夜や停電のときに使えます。古い蓄電池の入れ替えも承ります。'),
 ('wall','外壁','外壁リフォーム','Services','塗り替え、目地の補修、張り替えに対応します。色は家の画像に当てはめて選べます。'),
 ('heat','給湯・電化','エコキュート・電化','Services','給湯器の交換、IHへの切り替え、水抜きなどの点検を行います。'),
 ('water','浄水','オール浄水・UFB','Services','給水の元に装置を付け、台所、浴室、洗濯で使う水をまとめて浄水します。'),
 ('yard','外構','外構・お庭','Services','カーポート、フェンス、人工芝、駐車場の砂利敷きなど、家のまわりを整えます。')]],ensure_ascii=False)).replace('ASKS',json.dumps([dict(t=t,to=u+'.dc.html',d=d) for (_,t,u),d in zip(WR,['昼につくった電気を家で使い、買う電気を減らします。昼と夜の使用量を伺って、容量をご提案します。','蓄電池は約10年、パワーコンディショナーは10〜15年が交換の目安です。点検のうえ、使い続ける案も含めてご提案します。','エコキュートの設置と交換を行います。工事は1〜2日です。','IHクッキングヒーターへの交換と、オール電化への切り替えを承ります。','給水の元に浄水装置を付け、家じゅうの水の残留塩素を減らします。設置は1日ほどで終わります。','塗装の傷みのサインです。壁の種類と傷み具合を見て、塗り替えか補修かをご提案します。','ズレや割れの補修、雨どいの修理を行います。工事前後の写真を報告書にしてお渡しします。','カーポート、フェンス、人工芝、砂利敷きなどを、ご予算に合わせてご提案します。'])],ensure_ascii=False)).replace("'INK'",f"'{INK}'").replace("'GREY'",f"'{GREY}'")
mainctor='''  constructor(props) {
    super(props); this.state = { on: null, prev: null, q: 0 }; this.el = null;
    this.titleRef = (el) => { this.el = el; };
    this.move = (e) => {
      if (!this.el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      this.el.style.transform = 'translate(' + (-x * 26).toFixed(1) + 'px,' + (-y * 14).toFixed(1) + 'px)';
    };
  }
'''
page('Main','トップページ',hero+serv+DAY+ask+WALL+tool+works+flow+visit,1280,7600,mainjs,mainctor,'sky',css='.ah-links:hover a{opacity:.22}.ah-links a:hover,.ah-links a:focus-visible{opacity:1!important}.ah-pin{transition:transform .25s}.ah-pin:hover{transform:scale(1.25)}.ah-pin::before{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid #fff;animation:ah-ping 2.6s ease-out infinite}@keyframes ah-ping{from{transform:scale(1);opacity:.9}to{transform:scale(1.7);opacity:0}}@keyframes ah-rise{from{transform:translateY(75%)}to{transform:none}}@keyframes ah-in{from{transform:translateY(100%)}to{transform:none}}')
# ---- Services
S=[('solar','太陽光・蓄電池','発電した電気を家で使い、余った分は蓄電池にためて夜間や停電のときに使います。','交換の目安は、蓄電池が約10年、パワーコンディショナーが10〜15年です。',['太陽光パネルの新設・増設','蓄電池の新設・入れ替え','パワーコンディショナーの交換','3Dによる日照と影の確認','認定、売電変更、補助金の申請のお手伝い']),
('heat','エコキュート・<br>オール電化','給湯とキッチンの熱源を電気に切り替えます。ガスの基本料金がなくなり、直火を使わなくなります。','工事は1〜2日です。電気の容量が足りない場合は、別途工事が必要です。',['エコキュートの設置・交換','IHクッキングヒーターの設置・交換','オール電化への切り替え','点検と水抜き（半年から1年に一度）']),
('water','オール浄水・UFB','給水の元に装置を取り付け、台所、洗面、浴室、洗濯で使う水の残留塩素を減らします。','設置は1日ほどで終わります。',['オール浄水システム「Living Plus」','UFB（ウルトラファインバブル）装置','フィルターの交換（2年に一度）','設置後と交換後の水質検査']),
('wall','外壁リフォーム','塗り替えから壁材の交換まで、外壁材の種類と傷み具合に合わせてご提案します。','塗り替えの目安は、窯業系サイディングが5〜8年、モルタルが6〜10年、木板が5〜10年です。',['外壁塗装','目地とひび割れの補修','サイディングの張り替え（窯業系・金属系）','69色のカラーシミュレーション']),
('roof','屋根の修繕','瓦、スレート、ガルバリウム鋼板の補修とふき替えを行います。工事前後の写真を報告書にしてお渡しします。','点検の目安は、築10年までが2〜3年に一度、その後は年に一度です。',['瓦のズレ・割れの補修','屋根塗装','カバー工法、ふき替え','雨どいの修理','台風や地震のあとの緊急点検']),
('yard','外構・お庭','駐車場、庭、敷地の境界まわりを整えます。外壁や設備の工事と同時にご相談いただけます。','ご予算に合わせて複数の案をお出しします。',['カーポートの設置','フェンスの設置','人工芝','砂利敷き、整地'])]
sv=title('サービス',SKY,'一か所の修理から、設備と外まわりをまとめたリフォームまで承ります。')
for j,(k,n,t,g,it) in enumerate(S):
    more=f'<a href="Solar.dc.html" style="{TXT}; margin-top: 10px">太陽光・蓄電池のページへ</a>' if k=='solar' else ''
    sv+=f'''<section style="display: flex; flex-wrap: wrap; flex-direction: {'row-reverse' if j%2 else 'row'}; align-items: stretch">
<div style="flex: 1 1 min(100%, 500px); min-width: 0; position: relative; min-height: clamp(300px, 46vw, 900px)">{pic(k,AL[k],'position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover')}</div>
<div style="flex: 1 1 min(100%, 500px); min-width: 0; box-sizing: border-box; padding: clamp(28px, 4vw, 76px) {X} clamp(52px, 4vw, 76px); display: flex; flex-direction: column; justify-content: space-between; gap: 24px; border-bottom: 1px solid {INK}">
<div><h2 style="{BIG}; font-size: clamp(32px, 3.9vw, 74px)">{n}</h2><p style="{P}; margin-top: 16px">{t}</p></div>
<div><ul style="margin: 0; padding: 0; list-style: none">{''.join(f'<li style="padding: 10px 0; border-top: 1px solid #c5d6e6; font-size: 16px; font-weight: 700; line-height: 1.7">{x}</li>' for x in it)}</ul><p style="{P}; margin-top: 10px; font-size: 14px; color: #4a5880">{g}</p>{more}</div>
</div>
</section>
'''
    if k=='wall': sv+=WALL
page('Services','サービス一覧',sv,1280,5000,tone='sky')
# ---- Solar
T=[('朝','日が昇ると発電が始まり、まず家で使う電気に回ります。'),('昼','使いきれない電気を蓄電池にためます。さらに余った分は売電します。'),('夜','昼にためた電気を使います。足りない分は電力会社から買います。'),('停電','ためた電気で冷蔵庫や照明を使えます。使える範囲は機種によって異なります。')]
so=title('太陽光・蓄電池',SKY)+DAY+split('ご検討の状況に<br>合わせて','<dl style="margin: 0">\n'+rows([('これから設置する方','屋根の向きと日当たり、昼と夜の電気の使用量から、パネルと蓄電池の容量を決めます。'),('太陽光だけお使いの方','売電の期間が終わる時期は、家で使う方がよいかを見直すタイミングです。蓄電池を足した場合と比べてご説明します。'),('蓄電池が古くなった方','状態と容量を点検します。そのまま使い続ける案も含めてご提案します。')])+'</dl>\n',SKY)+f'''<section style="background: {INK}; color: #ffffff; display: flex; flex-wrap: wrap; align-items: stretch">
<div style="flex: 1.3 1 min(100%, 520px); min-width: 0">{pic('shade','屋根のパネルのうち、影がかかる部分を色で示した3D画面','width: 100%; height: 100%; min-height: 300px; object-fit: cover')}</div>
<div style="flex: 1 1 min(100%, 400px); min-width: 0; box-sizing: border-box; padding: clamp(40px, 5vw, 96px) {X}"><h2 style="{BIG}">影のかかり方を<br>事前に確認</h2><p style="{P}; margin-top: 22px">隣の家や電柱の影が、どの季節のどの時間にパネルへかかるかを3Dで確かめ、枚数と配置を決めます。発電量は推定値で、天候や屋根の条件によって変わります。</p><p style="{P}; margin-top: 16px; font-size: 14px; color: #b9c6e4">緑が日なた、青が日陰です。サンプルの家（架空）の画面です。</p></div>
</section>
<section style="padding: clamp(72px, 9vw, 160px) {X} 0"><h2 style="margin: 0 0 18px; font-size: 18px; font-weight: 700">取り扱いメーカー</h2><p style="{BIG}">DMM、長州産業、シャープ、<span style="display: inline-block">カナディアン・ソーラー</span></p><p style="{P}; margin-top: 18px">蓄電池の容量は6.5kWhから15kWh前後まで取り扱っています。</p></section>
'''+split('よくある質問',faq([('電気代はゼロになりますか。','ゼロになるとは限りません。蓄電池があれば夜間の電気もかなり賄えますが、足りない分は電力会社から買うことになります。'),('曇りや雨の日に停電しませんか。','停電しません。電力会社との契約は続くため、発電が足りないときは自動的に電気が送られます。'),('蓄電池の寿命はどれくらいですか。','使用頻度によりますが、一般的なリチウムイオン電池で約10年が目安です。'),('運転音は気になりませんか。','一般に35〜40dBほどで、昼の静かな住宅地と同じくらいです。寝室や隣家との境界を避けて設置します。')]))
page('Solar','太陽光・蓄電池',so,1280,4600,tone='sky')
# ---- Works
def work(flag,k,t,d,R,ml,w):
    return IF(flag,f'''<article style="margin: 0 0 clamp(64px, 8vw, 140px) {ml}">
<div style="position: relative">{pic(k,AL[k],f'width: 100%; height: {w}; object-fit: cover')}<span style="position: absolute; left: 0; top: 0; padding: 7px 14px; background: #ffffff; font-size: 13px; font-weight: 700">イメージ写真</span></div>
<div style="display: flex; flex-wrap: wrap; gap: 14px 5vw; padding: 22px 20px 0 {X if ml=='0' else '0'}"><div style="flex: 1.4 1 340px; min-width: 0"><h2 style="{BIG}; font-size: clamp(30px, 3.9vw, 74px)">{t}</h2><p style="{P}; margin-top: 8px">{d}</p></div><dl style="flex: 1 1 260px; min-width: 0; margin: 0; font-size: 15px; line-height: 1.8">{''.join(f'<div style="display: flex; gap: 20px; padding: 9px 0; border-top: 1px solid {INK}"><dt style="flex: 0 0 3em; font-weight: 700">{a}</dt><dd style="margin: 0">{b}</dd></div>' for a,b in R)}</dl></div>
</article>
''')
wks=f'''<section style="padding: clamp(40px, 6vw, 110px) {X} clamp(24px, 3vw, 48px)">
<h1 style="{GIANT}; font-size: clamp(66px, 16vw, 310px); line-height: 1.05; letter-spacing: -0.09em; white-space: nowrap">施工事例</h1>
<div role="group" aria-label="工事の種類" style="display: flex; flex-wrap: wrap; gap: 4px 32px; margin-top: clamp(20px, 3vw, 48px)"><sc-for list="{{{{ kinds }}}}" as="k" hint-placeholder-count="4"><button type="button" onClick="{{{{ k.pick }}}}" aria-pressed="{{{{ k.on }}}}" style="min-height: 48px; padding: 0; border: 0; border-bottom: 5px solid {{{{ k.line }}}}; background: transparent; color: {{{{ k.fg }}}}; font-family: inherit; font-size: clamp(18px, 1.7vw, 28px); font-weight: 700; cursor: pointer">{{{{ k.name }}}}</button></sc-for></div>
</section>
'''+work('showSolar','wsolar','太陽光・蓄電池の設置','屋根に太陽光パネル、屋外に蓄電池を設置しました。',[('地域','[施工した地域]'),('工期','[日数]'),('設備','[メーカーと容量]')],'0','clamp(280px, 56vw, 1000px)')+work('showWater','wwater','オール浄水装置の設置','給水の元に浄水装置を設置しました。',[('地域','[施工した地域]'),('工期','[日数]'),('設備','Living Plus')],'clamp(20px, 33vw, 640px)','clamp(260px, 44vw, 820px)')+work('showYard','wyard','ガレージの砂利敷き整地','ガレージの地面を整え、砂利を敷きました。',[('地域','[施工した地域]'),('工期','[日数]'),('範囲','[面積]')],'0','clamp(280px, 50vw, 900px)')
page('Works','施工事例',wks,1280,4000,f"""const k = this.state.k, show = (n) => k === 'all' || k === n;
    return {{ {BASE}, showSolar: show('solar'), showWater: show('water'), showYard: show('yard'),
      kinds: [['all', 'すべて'], ['solar', '太陽光・蓄電池'], ['water', '浄水'], ['yard', '外構']].map(([id, name]) => ({{ name, on: id === k, line: id === k ? '{INK}' : 'transparent', fg: id === k ? '{INK}' : '#5a6890', pick: () => this.setState({{ k: id }}) }})) }};""","  constructor(props) { super(props); this.state = { k: 'all' }; }\n")
# ---- Flow
FL=['お電話またはフォームで、お困りのことやご希望をお聞かせください。ご予算や資金計画のご相談も承ります。','ご希望の日時に伺い、住まいと敷地の状況、間取り、設備を確認します。','工事内容、金額、おおよその日程をまとめてご説明します。','内容、金額、日程にご納得いただいてからご契約となります。リフォームローンのご紹介もできます。','着工前に近隣へご挨拶します。工事中は騒音と振動を抑え、現場の整理と清掃を行います。','お立ち会いのうえで仕上がりを確認し、工事前後の写真を入れた報告書をお渡しします。','お引き渡し後も定期的に伺います。不具合や気になる点があればお知らせください。']
fl=title('工事の流れと保証',SKY,'現地調査とお見積もりまでは無料です。')+f'<section style="padding: clamp(24px, 3vw, 56px) {X} clamp(72px, 9vw, 160px)">\n<ol style="margin: 0; padding: 0; list-style: none">\n'+''.join(f'<li style="display: flex; flex-wrap: wrap; align-items: center; gap: 0 4vw; padding: clamp(14px, 1.3vw, 26px) 0; border-bottom: 1px solid {INK}"><span style="flex: 0 0 1.05em; font-size: clamp(80px, 10vw, 190px); font-weight: 100; line-height: 1.05; letter-spacing: -0.06em">{i}</span><h2 style="{BIG}; flex: 1 1 210px; min-width: 0; font-size: clamp(28px, 3.4vw, 64px)">{t}</h2><p style="{P}; flex: 1.5 1 min(100%, 340px); min-width: 0">{d}</p></li>\n' for i,((t,_),d) in enumerate(zip(FLOW,FL),1))+'</ol>\n</section>\n'+split('保証と点検','<dl style="margin: 0">\n'+rows([('蓄電池の延長保証','メーカー保証に延長保証を組み合わせます。保証期間は合計 [保証年数] です。機種ごとの条件は、契約前に書面でお渡しします。'),('会員保証','エコキュートの修理費用を1回 [上限額] まで負担します。エコキュートやIHの買い替えは会員価格でご案内します。'),('浄水のフィルター交換','2年に一度ご案内し、交換後に水質検査を行います。')],'#3d5190')+'</dl>\n',INK,'#ffffff')+split('よくある質問',faq([('資料だけもらえますか。','はい。フォームまたはお電話で、気になる工事をお知らせください。'),('見積もりのあとに断っても構いませんか。','構いません。他社との相見積もりや、お見積もりの修正も承ります。'),('支払いにローンは使えますか。','必要に応じてリフォームローンをご紹介します。金利と総支払額をご確認のうえでお決めください。')]))
page('Flow','工事の流れと保証',fl,1280,4000,tone='sky')
# ---- Company
TX=[('在宅で過ごす時間が増え、自然災害や電気代の上昇への備えも必要になりました。家に求められる役割は、以前より増えています。私たちは設備と建物の両方から、お客様の大切な資産である住まいを守るお手伝いをします。'),('工事は、終わってからのお付き合いのほうが長くなります。「アフターホームでリフォームをしてよかった」と思っていただけるよう、引き渡し後の点検まで責任を持って対応いたします。')]
CH='住みやすさの、<br>その先へ。'
co=IF('wide',f'''<section style="position: relative; overflow: hidden">{pic('morning','朝の光の中に建つ2階建て住宅のイラスト','width: 100%; aspect-ratio: 2036 / 1144')}<h1 style="{GIANT}; position: absolute; left: {X}; top: 4vw; font-size: 6.9vw; line-height: 1.24">{CH}</h1></section>
''')+IF('compact',f'''<section style="position: relative; overflow: hidden; height: 150vw">{pic('morning','朝の光の中に建つ2階建て住宅のイラスト','position: absolute; right: -14vw; bottom: 0; width: 266vw; max-width: none; aspect-ratio: 2036 / 1144')}<h1 style="{GIANT}; position: absolute; left: 20px; top: 20px; font-size: 13.4vw">{CH}</h1></section>
''','false')+f'''<section style="padding: clamp(72px, 9vw, 160px) {X} 0"><p style="{BIG}; max-width: 17em">アフターホームは、住宅のリフォームとメンテナンスの会社です。</p><div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr)); gap: 24px 5vw; margin-top: clamp(32px, 4vw, 72px)"><p style="{P}; font-size: 17px">{TX[0]}</p><div><p style="{P}; font-size: 17px">{TX[1]}</p><p style="{P}; margin-top: 18px; font-weight: 700">代表　[代表者名]</p></div></div></section>
'''+split('会社概要','<dl style="margin: 0">\n'+rows([('会社名','アフターホーム（仮称）'),('代表者','[代表者名]'),('所在地','東京都豊島区 [池袋オフィスの住所]'),('電話番号','[東京の電話番号]'),('設立','[設立年月]'),('資本金','[資本金]'),('事業内容','住宅リフォーム全般、リフォームとメンテナンス、省エネ設備の提案・設置・販売'),('許可・登録','[建設業許可、電気工事業登録などの番号]'),('対応エリア','東京都 [対応する市区町村]、群馬県など関東'),('受付時間','平日9:00〜18:00')])+'</dl>\n')
page('Company','会社案内',co,1280,2900,tone='white')
# ---- Contact
IN=f'display: block; box-sizing: border-box; width: 100%; height: 60px; margin-top: 4px; padding: 0; border: 0; border-bottom: 2px solid {INK}; border-radius: 0; background: transparent; color: {INK}; font-family: inherit; font-size: 20px'
LB='font-size: 16px; font-weight: 700'
ct=f'''<div style="display: flex; flex-wrap: wrap; align-items: stretch">
<section style="flex: 1 1 min(100%, 420px); min-width: 0; box-sizing: border-box; background: {SKY}; padding: clamp(36px, 5vw, 96px) {X} clamp(40px, 5vw, 80px); display: flex; flex-direction: column; justify-content: space-between; gap: 40px">
<h1 style="{GIANT}; font-size: clamp(56px, 8vw, 160px)">お問い<br>合わせ</h1>
<div><p style="{P}; margin-bottom: 26px">原則24時間以内にご返信します。休日にいただいた場合は、翌営業日より順次対応いたします。</p><p style="margin: 0; font-size: 28px; font-weight: 700; line-height: 1.4">[東京の電話番号]</p><p style="margin: 0; font-size: 15px; line-height: 1.8">受付時間　平日9:00〜18:00</p></div>
</section>
<section style="flex: 1.35 1 min(100%, 560px); min-width: 0; box-sizing: border-box; padding: clamp(36px, 5vw, 96px) {X}; min-height: 720px; display: flex; flex-direction: column">
'''+IF('asking','<p style="margin: 0 0 14px; font-size: 16px; font-weight: 700">{{ where }}</p>\n')+IF('s1',f'''<fieldset style="margin: 0; padding: 0; border: 0; min-width: 0"><legend style="{BIG}; padding: 0; margin-bottom: 26px; font-size: clamp(27px, 2.9vw, 50px)">ご相談の内容をお選びください</legend>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 8px"><sc-for list="{{{{ topics }}}}" as="t" hint-placeholder-count="8"><label style="display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 68px; box-sizing: border-box; padding: 8px 20px; background: {{{{ t.bg }}}}; color: {{{{ t.fg }}}}; font-size: 18px; font-weight: 700; cursor: pointer">{{{{ t.name }}}}<input type="checkbox" checked="{{{{ t.on }}}}" onChange="{{{{ t.pick }}}}" style="flex: none; width: 20px; height: 20px; margin: 0; accent-color: #2f6fd6"></label></sc-for></div>
<p style="{P}; margin-top: 12px; font-size: 15px">複数選べます。</p></fieldset>
''')+IF('s2',f'''<h2 style="{BIG}; margin-bottom: 26px; font-size: clamp(27px, 2.9vw, 50px)">お住まいについて</h2>
<div style="display: grid; gap: 28px"><label style="{LB}">市区町村<input type="text" autocomplete="address-level2" style="{IN}"></label><label style="{LB}">築年数（おおよそ）<select style="{IN}"><option>わからない</option><option>5年未満</option><option>5〜10年</option><option>10〜20年</option><option>20年以上</option></select></label><label style="{LB}">ご相談内容（任意）<textarea rows="3" style="{IN}; height: auto; padding: 12px 0"></textarea></label></div>
''','false')+IF('s3',f'''<h2 style="{BIG}; margin-bottom: 26px; font-size: clamp(27px, 2.9vw, 50px)">ご連絡先</h2>
<div style="display: grid; gap: 28px"><label style="{LB}">お名前<input type="text" autocomplete="name" style="{IN}"></label><label style="{LB}">メールアドレス<input type="email" autocomplete="email" style="{IN}"></label><label style="{LB}">電話番号（任意）<input type="tel" autocomplete="tel" style="{IN}"></label><p style="{P}; font-size: 14px">ご入力いただいた情報は、お問い合わせへの回答とサービス向上のために使用します。</p></div>
''','false')+IF('done',f'<h2 style="{BIG}">お問い合わせを<br>受け付けました</h2><p style="{P}; margin-top: 18px">原則24時間以内に、メールでご返信します。これはデザイン案なので、実際には送信されていません。</p>\n','false')+f'''<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 32px">
'''+IF('canBack',f'<button type="button" onClick="{{{{ back }}}}" style="min-height: 72px; padding: 0 32px; border: 2px solid {INK}; background: #ffffff; color: {INK}; font-family: inherit; font-size: 18px; font-weight: 700; cursor: pointer">{{{{ backLabel }}}}</button>','false')+IF('asking',f'<button type="button" onClick="{{{{ next }}}}" style="flex: 1 1 200px; min-height: 72px; border: 0; background: {INK}; color: #ffffff; font-family: inherit; font-size: 20px; font-weight: 700; cursor: pointer">{{{{ nextLabel }}}}</button>')+'</div>\n</section>\n</div>\n'
page('Contact','お問い合わせ',ct,1280,820,f"""const {{ step, on }} = this.state, go = (n) => () => this.setState({{ step: n }});
    return {{ {BASE}, s1: step === 0, s2: step === 1, s3: step === 2, done: step === 3, asking: step < 3,
      canBack: step > 0, back: step === 3 ? go(0) : go(step - 1), backLabel: step === 3 ? '最初から見る' : '戻る',
      next: go(step + 1), nextLabel: step === 2 ? '送信する' : '次へ', where: Math.min(step + 1, 3) + ' / 3',
      topics: ['太陽光・蓄電池', 'エコキュート・電化', '浄水・UFB', '外壁', '屋根', '外構・お庭', '点検・修理', '決まっていない'].map((name) => ({{ name, on: !!on[name], bg: on[name] ? '{INK}' : '{GREY}', fg: on[name] ? '#ffffff' : '{INK}', pick: () => this.setState({{ on: {{ ...on, [name]: !on[name] }} }}) }})) }};""","  constructor(props) { super(props); this.state = { step: 0, on: { '太陽光・蓄電池': true } }; }\n",'sky',foot=False)
# ---- Mobile
for n,src,t in [('MobileTop','Main','スマホ トップ'),('MobileSolar','Solar','スマホ 太陽光・蓄電池'),('MobileContact','Contact','スマホ お問い合わせ')]:
    bar='' if src=='Contact' else f'<div style="position: sticky; bottom: 0; z-index: 9; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr))"><a href="MobileContact.dc.html" style="padding: 20px 8px; background: #ffffff; color: {INK}; font-size: 16px; font-weight: 700; text-align: center; text-decoration: none">電話する</a><a href="MobileContact.dc.html" style="padding: 20px 8px; background: {INK}; color: #ffffff; font-size: 16px; font-weight: 700; text-align: center; text-decoration: none">お問い合わせ</a></div>\n'
    page(n,t,f'<dc-import name="{src}" compact="{{{{ true }}}}" hint-size="100%,5000px"></dc-import>\n{bar}',390,6000,chrome=False)

c=json.load(open('canvas.json'));B2=c['boards']
B2['DayHouse.dc.html']=dict(x=0,y=2000,w=1280,h=900,title='電気の一日',page='parts',is_interactive=True)
B2['WallColor.dc.html']=dict(x=0,y=3100,w=1280,h=700,title='外壁の色',page='parts',is_interactive=True)
for k in ('DayHouse','WallColor'):
    if k+'.dc.html' not in c['order']: c['order'].append(k+'.dc.html')
for k,v in json.load(open('../scripts/heights.json')).items(): B2[k+'.dc.html']['h']=v
json.dump(c,open('canvas.json','w'),ensure_ascii=False)
