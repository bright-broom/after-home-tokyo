import json,sys
A=json.load(open('../scripts/ids.json'))
B={k:(v if v.startswith('./') else '/_blob/'+v) for k,v in A.items()}
FONT='https://fonts.googleapis.com/css2?family=Dosis:wght@600&family=IBM+Plex+Sans+JP:wght@300;400;500;600&display=swap'
FF="'IBM Plex Sans JP', 'Hiragino Sans', sans-serif"
INK,SKY,LAMP,GREY='#14171a','#eef1f2','#e8a05c','#f4f5f6'
X='clamp(20px, 4vw, 64px)'
GIANT='margin: 0; font-feature-settings: \'palt\'; font-size: clamp(48px, 9vw, 184px); font-weight: 500; line-height: 1.16; letter-spacing: -0.055em'
BIG='margin: 0; font-feature-settings: \'palt\'; font-size: clamp(31px, 4.6vw, 90px); font-weight: 500; line-height: 1.34; letter-spacing: -0.04em'
MID='margin: 0; font-feature-settings: \'palt\'; font-size: clamp(22px, 2.1vw, 34px); font-weight: 600; line-height: 1.45; letter-spacing: -0.01em'
P='margin: 0; font-size: 16px; font-weight: 400; line-height: 1.95'
BTN=f'display: inline-block; border-radius: 40px; box-sizing: border-box; padding: 19px 30px; background: {INK}; color: #ffffff; font-size: 16px; font-weight: 600; line-height: 1.4; text-align: center; text-decoration: none'
TXT='display: inline-block; padding: 12px 0; color: inherit; font-size: 16px; font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 7px'
MARK='M52 26h16v38l-16 12zM106 44l36 28v22l-36-28-66 54v93H20V112zM148 56h20v129h-20zM106 98l25 25H80zM52 126l16-12v36h96v14H68v74H52zM176 104l16 14v95H80v-13h96zM148 230h16v40h-16z'
BASE='compact: this.props.compact ?? false, wide: !(this.props.compact ?? false)'
def page(fn,title,body,w=1280,h=3000,js='return { '+BASE+' };',ctor='',tone='white',chrome=True,css='',bg='#ffffff',foot=True,extra=''):
    cl='; margin-bottom: -76px' if tone=='clear' else ''
    top=f'<div style="position: relative; z-index: 5{cl}"><dc-import name="Header" compact="{{{{ compact }}}}" tone="{tone}" hint-size="100%,76px"></dc-import></div>\n<main>\n' if chrome else ''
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
<div style="word-break: auto-phrase; font-family: {FF}; color: {INK}; background: {bg}">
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
def rows(R,line='#14171a',w='220px'):
    return ''.join(f'<div style="display: flex; flex-wrap: wrap; gap: 2px 32px; padding: 20px 0; border-top: 1px solid {line}"><dt style="flex: 0 0 {w}; font-size: 17px; font-weight: 600; line-height: 1.8">{k}</dt><dd style="flex: 1 1 260px; min-width: 0; margin: 0; font-size: 16px; font-weight: 400; line-height: 1.9">{v}</dd></div>\n' for k,v in R)
def faq(q): return ''.join(f'<details open style="border-top: 1px solid {INK}; padding: 22px 0"><summary style="font-size: 18px; font-weight: 600; line-height: 1.7; cursor: pointer">{a}</summary><p style="{P}; margin-top: 8px">{b}</p></details>\n' for a,b in q)
def split(h,inner,bg='#ffffff',fg=INK):
    return f'<section style="background: {bg}; color: {fg}; padding: clamp(72px, 9vw, 160px) {X}">\n<div style="display: flex; flex-wrap: wrap; gap: 32px 4vw">\n<h2 style="{BIG}; flex: 1 1 300px; min-width: 0">{h}</h2>\n<div style="flex: 2 1 min(100%, 560px); min-width: 0">\n{inner}</div>\n</div>\n</section>\n'
def title(t,bg,lead=''):
    l=f'<p style="{P}; font-size: 18px; max-width: 32em; margin-top: 20px">{lead}</p>' if lead else ''
    return f'<section style="background: {bg}; padding: clamp(40px, 6vw, 110px) {X} clamp(32px, 3.4vw, 60px)">\n<h1 style="{GIANT}">{t}</h1>{l}\n</section>\n'
def pic(k,alt,style): return f'<img src="{B[k]}" alt="{alt}" style="display: block; background: #eef1f2; {style}">'
AL=dict(solar='屋根に太陽光パネルを載せた住宅模型',heat='外壁の横に蓄電池、エコキュート、浄水装置を並べた住宅模型',water='住宅模型の台所。蛇口から水が流れている',wall='白い外壁と木の外壁の住宅模型',roof='金属屋根の端と軒の木を見せた住宅模型',yard='カーポートとウッドデッキのある住宅模型の前庭',wsolar='屋根に太陽光パネル、外壁の横に蓄電池がある白い住宅',wwater='外壁の横に設置した全館用の浄水装置',wyard='砂利を敷いて整地した駐車スペース')
# ---- Header
NAV=[('サービス','Services'),('施工事例','Works'),('工事の流れと保証','Flow'),('会社案内','Company')]
logo=f'<a href="Main.dc.html" aria-label="アフターホーム トップページ" style="display: flex; align-items: center; gap: 10px; min-height: 76px; color: inherit; text-decoration: none"><svg viewBox="18 24 178 248" width="30" height="42" aria-hidden="true" fill="currentColor"><path d="{MARK}"></path></svg><span style="font-family: Dosis, {FF}; font-size: 27px; font-weight: 600; white-space: nowrap">After home</span></a>'
page('Header','ヘッダー',f'''<header style="background: {{{{ bg }}}}; color: {{{{ fg }}}}; padding-left: {X}; display: flex; flex-wrap: wrap; align-items: stretch; justify-content: space-between">
{logo}
'''+IF('wide',f'<div style="display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: stretch; gap: 0 clamp(18px, 2.4vw, 40px)">\n<nav aria-label="メインメニュー" style="display: flex; flex-wrap: wrap; align-items: center; gap: 0 clamp(18px, 2.4vw, 40px)">'+''.join(f'<a href="{u}.dc.html" style="padding: 14px 0; font-size: 15px; font-weight: 600; color: inherit; text-decoration: none">{t}</a>' for t,u in NAV)+f'</nav>\n<a href="Contact.dc.html" style="display: flex; align-items: center; padding: 0 34px; min-height: 76px; background: {{{{ cbg }}}}; color: {{{{ cfg }}}}; font-size: 15px; font-weight: 600; text-decoration: none">お問い合わせ</a>\n</div>\n')
+IF('compact',f'<button type="button" onClick="{{{{ toggle }}}}" aria-expanded="{{{{ open }}}}" style="width: 76px; min-height: 76px; border: 0; background: {{{{ cbg }}}}; color: {{{{ cfg }}}}; font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer">{{{{ label }}}}</button>\n','false')
+IF('open','<nav aria-label="メニュー" style="flex: 1 0 100%; box-sizing: border-box; padding: 12px 20px 32px 0; display: flex; flex-direction: column">'+''.join(f'<a href="{u}.dc.html" style="padding: 12px 0; font-size: 30px; font-weight: 600; letter-spacing: -0.03em; color: inherit; text-decoration: none">{t}</a>' for t,u in NAV)+'</nav>\n','false')+'</header>\n',1280,76,
f'''const compact = this.props.compact ?? false, open = compact && this.state.open;
    const T = {{ white: ['#ffffff', '{INK}'], sky: ['{SKY}', '{INK}'], dusk: ['#dccac6', '{INK}'], clear: ['transparent', '{INK}'],  ink: ['{INK}', '#ffffff'] }}[this.props.tone ?? 'white'];
    return {{ compact, wide: !compact, open, bg: T[0], fg: T[1], cbg: T[1], cfg: T[1] === '#ffffff' ? '{INK}' : '#ffffff', label: open ? '閉じる' : 'メニュー', toggle: () => this.setState({{ open: !this.state.open }}) }};''','  constructor(props) { super(props); this.state = { open: false }; }\n',chrome=False,extra=',"tone":{"editor":"enum","options":["white","clear","sky","dusk","ink"],"default":"white"}')
# ---- Footer
DUSK='#dccac6'
page('Footer','お問い合わせとフッター',f'''<section style="position: relative; background: {DUSK}; overflow: hidden">
<div style="position: relative; z-index: 1; padding: clamp(64px, 8vw, 150px) {X} 0"><h2 style="{GIANT}">お問い合わせ</h2></div>
<div style="display: flex; flex-wrap: wrap; align-items: stretch; margin-top: clamp(0px, -3vw, 0px)">
<div style="position: relative; z-index: 1; flex: 1 1 min(100%, 380px); box-sizing: border-box; min-width: 0; padding: clamp(18px, 2vw, 36px) {X} clamp(32px, 6vw, 110px); display: flex; flex-direction: column; justify-content: space-between; gap: 36px"><p style="{P}; font-size: 17px">現地調査とお見積もりは無料です。資料のご請求だけでも承ります。</p><div><p style="margin: 0; font-size: 28px; font-weight: 600; line-height: 1.4">[東京の電話番号]</p><p style="margin: 0 0 20px; font-size: 15px; line-height: 1.8">受付時間　平日9:00〜18:00</p><a href="Contact.dc.html" style="{BTN}; width: 100%; max-width: 380px">お問い合わせフォーム</a></div></div>
<div style="flex: 2 1 min(100%, 560px); min-width: 0; margin-top: -5vw"><img src="{B['t17']}" alt="" style="display: block; width: 106%; max-width: none; aspect-ratio: 1700 / 1160"></div>
</div>
</section>
<footer style="position: relative; background: {INK}; color: #ffffff; padding: 48px {X} 40px">
<div style="display: flex; flex-wrap: wrap; gap: 28px 72px; justify-content: space-between">
<p style="{P}; font-size: 15px">アフターホーム<br>東京都豊島区 [池袋オフィスの住所]</p>
<nav aria-label="フッターメニュー" style="display: flex; flex-wrap: wrap; gap: 0 28px">'''+''.join(f'<a href="{u}.dc.html" style="padding: 11px 0; font-size: 15px; color: #ffffff; text-decoration: none">{t}</a>' for t,u in NAV+[('個人情報保護方針','Contact')])+f'''</nav>
</div>
<p style="margin: 24px 0 0; font-size: 13px; color: #aab1b7">画像はイメージです。© After home</p>
</footer>
''',1280,1000,chrome=False)
# ---- 電気の一日
def lay(k,a,o): return f'<img src="{B[k]}" alt="{a}" style="position: absolute; inset: 0; display: block; width: 100%; height: 100%; opacity: {o}">'
day=f'''<section aria-label="電気の一日" style="position: relative; background: {{{{ bg }}}}; color: {{{{ ink }}}}; overflow: hidden; transition: color .3s">
<div style="display: flex; flex-wrap: wrap; align-items: stretch">
<div style="position: relative; z-index: 2; flex: 1 1 min(100%, 420px); min-width: 0; box-sizing: border-box; padding: clamp(56px, 6.4vw, 120px) {X} clamp(20px, 5vw, 90px); display: flex; flex-direction: column; justify-content: space-between; gap: 32px">
<div><h2 style="margin: 0; font-size: clamp(17px, 1.5vw, 26px); font-weight: 600; line-height: 1.6">太陽光と蓄電池のある一日</h2>
<p style="margin: 0 0 0 -0.04em; font-size: clamp(92px, 13vw, 260px); font-weight: 300; line-height: 1.1; letter-spacing: -0.07em; white-space: nowrap; font-variant-numeric: tabular-nums">{{{{ clock }}}}</p>
<p aria-live="polite" style="margin: 10px 0 0; min-height: 5.6em; font-size: clamp(16px, 1.3vw, 22px); font-weight: 500; line-height: 1.85">{{{{ say }}}}</p></div>
<div>
<ul style="margin: 0 0 22px; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px 20px"><sc-for list="{{{{ tags }}}}" as="g" hint-placeholder-count="5"><li style="font-size: 16px; font-weight: 600; line-height: 1.8; opacity: {{{{ g.o }}}}; text-decoration: {{{{ g.d }}}}; transition: opacity .3s">{{{{ g.t }}}}</li></sc-for></ul>
<label style="display: block; font-size: 15px; font-weight: 600">時刻を動かす<input type="range" min="6" max="24" step="0.25" value="{{{{ t }}}}" onInput="{{{{ slide }}}}" onChange="{{{{ slide }}}}" aria-valuetext="{{{{ clock }}}}" style="display: block; width: 100%; height: 44px; margin: 0; accent-color: {LAMP}; cursor: pointer"></label>
<div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px"><sc-for list="{{{{ jumps }}}}" as="j" hint-placeholder-count="5"><button type="button" onClick="{{{{ j.go }}}}" aria-pressed="{{{{ j.on }}}}" style="min-width: 58px; min-height: 46px; padding: 0 15px; border: 1px solid {{{{ ink }}}}; border-radius: 24px; background: {{{{ j.bg }}}}; color: {{{{ j.fg }}}}; font-family: inherit; font-size: 16px; font-weight: 600; cursor: pointer">{{{{ j.n }}}}</button></sc-for></div>
<p style="margin: 16px 0 0; font-size: 13px; line-height: 1.8">電気の動きは一例です。天候、使用量、機種によって変わります。</p>
</div></div>
<div style="flex: 1.9 1 min(100%, 600px); min-width: 0; align-self: flex-end"><div style="position: relative; width: {{{{ iw }}}}; margin-left: {{{{ il }}}}; aspect-ratio: 1700 / 1160">{lay('t12','太陽光パネルを載せた2階建て住宅の模型。時刻に合わせて日差しと影、部屋の明かりが変わる','{{ o.d }}')}{lay('t07','','{{ o.m }}')}{lay('t17','','{{ o.e }}')}{lay('t21','','{{ o.n }}')}</div></div>
</div>
</section>
'''
dayjs='''const compact = this.props.compact ?? false, { t, out } = this.state, c = (x) => Math.max(0, Math.min(1, x));
    const om = c((10 - t) / 2.6), oe = c((t - 14.5) / 2.3), on = c((t - 17.4) / 2), sun = t < 17.5, h = Math.floor(t) % 24, m = Math.round((t % 1) * 60);
    const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
    let bg = mix([244, 245, 246], [236, 232, 228], om); bg = mix(bg, [220, 202, 198], oe); bg = mix(bg, [18, 27, 51], on);
    const ink = on > 0.42 ? '#ffffff' : 'INK';
    const f = { gen: sun, store: t >= 9 && t < 15.5, draw: t >= 15.5 || (out && t < 9), sell: !out && t >= 10.5 && t < 15, buy: !out && (t < 8 || t >= 21) };
    const say = out ? (sun ? '停電しても、発電した電気と蓄電池の電気を使えます。使える範囲は機種によって異なります。' : '停電しても、昼にためた電気で冷蔵庫や照明を使えます。使える範囲は機種によって異なります。')
      : t < 9 ? '日が昇ると発電が始まり、まず家で使う電気に回ります。' : t < 15.5 ? '使いきれない電気を蓄電池にためます。さらに余った分は売電します。' : t < 21 ? '日が傾いたら、昼にためた電気を使い始めます。' : 'ためた電気で足りない分は、電力会社から買います。';
    const go = (v, o) => () => this.setState({ t: v, out: o });
    return { compact, wide: !compact, t, say, ink, bg: 'rgb(' + bg.join(',') + ')', clock: h + ':' + String(m).padStart(2, '0'),
      iw: compact ? '128%' : '108%', il: compact ? '-14%' : '-5%',
      o: { d: om >= 1 || oe >= 1 ? 0 : 1, m: om, e: on >= 1 ? 0 : oe, n: on },
      tags: [['gen', '発電中'], ['store', '蓄電中'], ['draw', '蓄電池を使用中'], ['sell', '売電中'], ['buy', '買電中']].map(([k, n]) => ({ t: n, o: f[k] ? 1 : 0.38, d: f[k] ? 'underline 2px' : 'none' })),
      slide: (e) => this.setState({ t: Number(e.target.value) }),
      jumps: [['朝', 7, false], ['昼', 12, false], ['夕方', 17, false], ['夜', 21, false], ['停電', 20, true]].map(([n, v, o]) => { const a = o ? out : !out && t === v; return { n, on: a, bg: a ? ink : 'transparent', fg: a ? (ink === '#ffffff' ? 'INK' : '#ffffff') : ink, go: go(v, o) }; }) };'''.replace("'INK'",f"'{INK}'")
page('DayHouse','電気の一日',day,1280,820,dayjs,'  constructor(props) { super(props); this.state = { t: 12, out: false }; }\n',chrome=False)
# ---- 外壁の色
COL=[('白','#f3f1ea'),('生成り','#e8dfca'),('砂','#d3bf9c'),('小麦','#c9a56a'),('亜麻','#b8a88c'),('灰白','#d5d8d6'),('桜','#dfb9ae'),('珊瑚','#c9735a'),('煉瓦','#a3492f'),('弁柄','#7d3227'),('栗','#5b3a2b'),('焦茶','#3f2d25'),('若草','#aebb84'),('抹茶','#7f8f55'),('常磐','#3d5f48'),('深緑','#24423a'),('水','#a9c9d6'),('空','#6f9fbe'),('納戸','#2f6277'),('紺','#1f3560'),('鼠','#9a9d9f'),('鉛','#6a7076'),('鉄','#444b52'),('墨','#25282c')]
wal=f'''<section style="background: #f4f5f6; overflow: hidden">
<div style="display: flex; flex-wrap: wrap-reverse; align-items: stretch">
<div style="flex: 1.35 1 min(100%, 560px); min-width: 0; position: relative; background: {{{{ c }}}}; transition: background .5s"><img src="{B['wallcut']}" alt="選んだ色を外壁に当てはめた住宅模型" style="display: block; width: 100%; height: 100%; aspect-ratio: 1500 / 1200; object-fit: cover"></div>
<div style="flex: 1 1 min(100%, 440px); min-width: 0; box-sizing: border-box; padding: clamp(56px, 6.4vw, 120px) {X}; display: flex; flex-direction: column; justify-content: space-between; gap: 36px">
<div><h2 style="margin: 0; font-size: clamp(17px, 1.5vw, 26px); font-weight: 600; line-height: 1.6">外壁の色を選ぶ</h2><p aria-live="polite" style="margin: 0.02em 0 0 -0.03em; font-size: clamp(80px, 12vw, 240px); font-weight: 500; line-height: 1.2; letter-spacing: -0.06em; white-space: nowrap">{{{{ name }}}}</p></div>
<div><div role="group" aria-label="外壁の色" style="display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px"><sc-for list="{{{{ cols }}}}" as="k" hint-placeholder-count="24"><button type="button" onClick="{{{{ k.pick }}}}" aria-label="{{{{ k.n }}}}" aria-pressed="{{{{ k.on }}}}" style="height: clamp(46px, 4.4vw, 76px); padding: 0; border: 0; border-radius: 2px; background: {{{{ k.c }}}}; box-shadow: {{{{ k.ring }}}}; cursor: pointer"></button></sc-for></div>
<p style="{P}; margin-top: 20px; font-size: 15px">実際のご提案では、ご自宅の画像に69色を当てはめてご確認いただけます。この画面の色は見本です。</p></div>
</div>
</div>
</section>
'''
page('WallColor','外壁の色',wal,1280,720,'const C = '+json.dumps(COL,ensure_ascii=False)+''', i = this.state.i;
    return { '''+BASE+f''', c: C[i][1], name: C[i][0],
      cols: C.map(([n, c], k) => ({{ n, c, on: k === i, ring: k === i ? '0 0 0 3px #f4f5f6, 0 0 0 6px {INK}' : 'inset 0 0 0 1px rgba(20,23,26,.12)', pick: () => this.setState({{ i: k }}) }})) }};''','  constructor(props) { super(props); this.state = { i: 17 }; }\n',chrome=False)
DAY='<dc-import name="DayHouse" compact="{{ compact }}" hint-size="100%,860px"></dc-import>\n'
WALL='<dc-import name="WallColor" compact="{{ compact }}" hint-size="100%,660px"></dc-import>\n'
# ---- Main
SV=[('solar','太陽光・蓄電池','Solar','新設、増設、蓄電池の入れ替え'),('heat','エコキュート・電化','Services','給湯器の交換、IHへの切り替え'),('water','浄水・UFB','Services','家全体の浄水、フィルター交換'),('wall','外壁','Services','塗り替え、目地の補修、張り替え'),('roof','屋根','Services','瓦の補修、塗装、雨どいの修理'),('yard','外構・お庭','Services','カーポート、フェンス、砂利敷き')]
WR=[('電気代が上がって困っている','太陽光・蓄電池','Solar'),('蓄電池やパワコンが10年近くたつ','蓄電池の入れ替え','Solar'),('お湯の出が悪い、給湯器が古い','エコキュート','Services'),('火を使わないキッチンにしたい','オール電化・IH','Services'),('水のにおいや味が気になる','オール浄水','Services'),('外壁を触ると白い粉がつく','外壁リフォーム','Services'),('瓦のズレや雨どいが心配','屋根の修繕','Services'),('駐車場や庭を使いやすくしたい','外構・お庭','Services')]
LEAD='太陽光・蓄電池、外壁、屋根、水まわり、外構。住まいの工事と点検を承ります。'
HALT='2階建て住宅の断面のイラスト。屋根の太陽光パネル、寝室、浴室、居間、台所、カーポート、蓄電池、給湯器が見える'
LP=json.load(open('../scripts/lp.json'))
# 分解した家：ラベル（部位, 見出し, 説明, 行き先, 右側か, 絵の中の位置x,y）
WD=['昼につくった電気を家で使い、買う電気を減らします。昼と夜の使用量を伺って、容量をご提案します。','蓄電池は約10年、パワーコンディショナーは10〜15年が交換の目安です。点検のうえ、使い続ける案も含めてご提案します。','エコキュートの設置と交換を行います。工事は1〜2日です。','IHクッキングヒーターへの交換と、オール電化への切り替えを承ります。','給水の元に浄水装置を付け、家じゅうの水の残留塩素を減らします。設置は1日ほどで終わります。','塗装の傷みのサインです。壁の種類と傷み具合を見て、塗り替えか補修かをご提案します。','ズレや割れの補修、雨どいの修理を行います。工事前後の写真を報告書にしてお渡しします。','カーポート、フェンス、人工芝、砂利敷きなどを、ご予算に合わせてご提案します。']
LB6=[('太陽光・蓄電池','発電と停電への備え','Solar',1,*LP['pv']),('屋根','補修、塗装、雨どい','Services',0,*LP['roof']),('外壁','塗り替え、張り替え','Services',0,*LP['wall']),('浄水・IH','キッチンと水まわり','Services',1,*LP['water']),('給湯・蓄電池','エコキュート、点検','Services',1,*LP['heat']),('外構・お庭','カーポート、砂利敷き','Services',0,*LP['yard'])]
FR=''.join(f'<img src="{B[f"s{n:02d}"]}" alt="" loading="{"eager" if n==0 else "lazy"}" decoding="async" style="position: absolute; inset: 0; width: 100%; height: 100%; {"visibility: visible" if n==0 else "display: none; visibility: hidden"}">\n' for n in range(26))
def labels(c):
    o=''
    for n,(a,b,u,R,x,y) in enumerate(LB6):
        ex=(95 if R else 5) if c else (113 if R else -13)
        op=f'opacity: clamp(0, calc((var(--t, 0) - {.62+n*.045:.3f}) * 9), 1)'
        L,W=min(x,ex),abs(ex-x)
        o+=f'<span aria-hidden="true" style="position: absolute; left: {L}%; top: {y}%; width: {W}%; height: 1px; background: {INK}; {op}"></span><span aria-hidden="true" style="position: absolute; left: {x}%; top: {y}%; width: 9px; height: 9px; margin: -4px 0 0 -4px; border-radius: 50%; background: {INK}; {op}"></span>'
        pos=(f'right: {100-ex}%; text-align: right' if R else f'left: {ex}%') if c else (f'left: {ex}%; padding-left: 14px' if R else f'right: {100-ex}%; padding-right: 14px; text-align: right')
        tr='translateY(-100%)' if c else 'translateY(-50%)'
        o+=f'<a class="ah-lb" href="{u}.dc.html" style="position: absolute; {pos}; top: {y}%; transform: {tr}; box-sizing: border-box; min-height: 44px; display: flex; flex-direction: column; justify-content: {"flex-end" if c else "center"}; color: {INK}; text-decoration: none; white-space: nowrap; {op}"><span style="{"background: rgba(255,255,255,.86); padding: 0 5px; " if c else ""}font-size: {"16px" if c else "clamp(19px, 1.9vw, 34px)"}; font-weight: 600; line-height: 1.4; letter-spacing: -0.03em">{a}</span>'+('' if c else f'<span style="font-size: 14px; line-height: 1.6">{b}</span>')+'</a>\n'
    return o
def stage(c):
    box='width: 104vw; left: calc(50% - 52vw); bottom: 74px' if c else 'height: calc(100% - 12px); left: 50%; bottom: 0; margin-left: calc((var(--h, 830px) - 12px) * -0.4)'
    return f'''<section ref="{{{{ root }}}}" aria-label="分解して見る住宅模型" style="position: relative; height: 830px; background: #ffffff">
<div style="position: sticky; top: 0; height: var(--h, 830px); overflow: hidden">
<h1 style="position: absolute; z-index: 1; margin: 0; font-feature-settings: \'palt\'; left: {'20px' if c else '3.8vw'}; top: {'92px' if c else 'calc(70px + 0.6vw)'}; font-size: {'17.4vw' if c else '9.75vw'}; font-weight: 500; line-height: 1.14; letter-spacing: -0.07em; white-space: nowrap; opacity: clamp(0, calc(1.3 - var(--t, 0) * 3.4), 1)">{'住みたい<br>未来を<br>創る。' if c else '住みたい未来を創る。'}</h1>
<div style="position: absolute; z-index: 2; {box}; aspect-ratio: 1080 / 1350; transform-origin: 50% 100%; transform: scale(calc({1.12 if c else 1.2} - {.12 if c else .2} * var(--t, 0))); pointer-events: none">
<div ref="{{{{ frames }}}}" role="img" aria-label="太陽光パネル、屋根、2階、1階、設備に分かれる2階建て住宅の模型" style="position: absolute; inset: 0">
{FR}</div>
<div style="position: absolute; inset: 0; pointer-events: auto; visibility: {{{{ lv }}}}">{labels(c)}</div>
</div>
<div style="position: absolute; z-index: 3; {'left: 0; right: 0; bottom: 0; background: #ffffff; padding: 12px 20px' if c else 'left: 4vw; bottom: 4vw; width: 21vw; min-width: 250px'}">
{'' if c else f'<div style="opacity: clamp(0, calc(1.2 - var(--t, 0) * 4), 1); visibility: {{{{ iv }}}}"><p style="{P}; font-size: clamp(16px, 1.25vw, 22px)">{LEAD}</p><a href="Contact.dc.html" style="{BTN}; margin-top: 22px">無料で相談する</a></div>'}
{f'<button type="button" onClick="{{{{ play }}}}" style="width: 100%; min-height: 50px; border: 1px solid {INK}; border-radius: 26px; background: #ffffff; color: {INK}; font-family: inherit; font-size: 16px; font-weight: 600; cursor: pointer">{{{{ playLabel }}}}</button>' if c else ''}
</div>
{'' if c else f'<button type="button" onClick="{{{{ play }}}}" style="position: absolute; z-index: 3; right: 4vw; bottom: 4vw; min-height: 52px; padding: 0 26px; border: 1px solid {INK}; border-radius: 28px; background: #ffffff; color: {INK}; font-family: inherit; font-size: 16px; font-weight: 600; cursor: pointer">{{{{ playLabel }}}}</button>'}
</div>
</section>
'''
hero=IF('wide',stage(False))+IF('compact',stage(True)+f'<section style="padding: 28px 20px 0"><p style="{P}; font-size: 17px">{LEAD}</p><a href="Contact.dc.html" style="{BTN}; width: 100%; margin-top: 20px">無料で相談する</a></section>\n','false')
TL=[('solar','太陽光・蓄電池','Solar','電気をつくって、ためて使います。蓄電池の入れ替えも承ります。',1.55),('heat','給湯・電化','Services','エコキュートの交換、IHへの切り替え。',1),('water','浄水・UFB','Services','給水の元で、家じゅうの水を浄水します。',1),('siding','外壁','Services','塗り替え、目地の補修、張り替え。色は画像で選べます。',1.55),('roof','屋根','Services','補修、塗装、雨どい、台風のあとの点検。',1.55),('yard','外構・お庭','Services','カーポート、フェンス、砂利敷き。',1)]
AL['siding']=AL['wall']
serv=IF('wide',f'''<section style="padding: clamp(72px, 9vw, 160px) {X} 0">
<h2 style="{GIANT}; font-size: clamp(44px, 7vw, 140px); margin-bottom: clamp(24px, 3.4vw, 60px)">承っている工事</h2>
<div style="display: flex; flex-wrap: wrap; gap: clamp(36px, 3.6vw, 64px) clamp(12px, 1.6vw, 28px)">
'''+''.join(f'<a class="ah-tile" href="{u}.dc.html" style="flex: {w} 1 min(100%, {520 if w>1 else 330}px); min-width: 0; color: {INK}; text-decoration: none"><span style="display: block; overflow: hidden; background: #eef1f2">{pic(k,AL[k],"width: 100%; height: clamp(250px, 30vw, 580px); object-fit: cover; transition: transform .9s cubic-bezier(.2,.8,.2,1)")}</span><span style="display: block; margin-top: 16px; font-size: clamp(25px, 2.5vw, 46px); font-weight: 500; line-height: 1.35; letter-spacing: -0.04em">{n}</span><span style="display: block; margin-top: 4px; font-size: 16px; line-height: 1.8">{d}</span></a>\n' for k,n,u,d,w in TL)+'''</div>
</section>
''')+IF('compact',f'''<section style="padding: 64px 0 0"><h2 style="{GIANT}; font-size: 44px; padding: 0 20px 20px">承っている工事</h2><div tabindex="0" role="region" aria-label="承っている工事" style="display: flex; gap: 12px; overflow-x: auto; scrollbar-width: none; scroll-snap-type: x mandatory; scroll-padding-left: 20px; padding: 0 20px">'''+''.join(f'<a href="{u}.dc.html" style="flex: 0 0 80%; scroll-snap-align: start; color: {INK}; text-decoration: none">{pic(k,AL[k],"width: 100%; aspect-ratio: 1 / 1; object-fit: cover")}<span style="display: block; margin-top: 14px; font-size: 27px; font-weight: 500; line-height: 1.35; letter-spacing: -0.04em">{n}</span><span style="display: block; margin-top: 4px; font-size: 16px; line-height: 1.75">{d}</span></a>\n' for k,n,u,d,w in TL)+'</div></section>\n','false')
gap='<div style="height: clamp(64px, 7vw, 130px)"></div>\n'
ask=f'''<section style="background: {INK}; color: #ffffff; padding: clamp(72px, 9vw, 160px) {X}">
<h2 style="margin: 0 0 1vw; font-size: clamp(17px, 1.5vw, 26px); font-weight: 600"><label for="ah-ask">お困りのことを選んでください</label></h2>
<div style="position: relative; border-bottom: 1px solid #ffffff"><select id="ah-ask" onChange="{{{{ choose }}}}" style="display: block; width: 100%; height: 2em; padding: 0 1.1em 0 0; border: 0; border-radius: 0; background: transparent; color: #ffffff; font-family: inherit; font-size: clamp(21px, 5.2vw, 104px); font-weight: 500; letter-spacing: -0.05em; appearance: none; -webkit-appearance: none; cursor: pointer">'''+''.join(f'<option value="{n}" style="font-size: 18px; color: {INK}">{q}</option>' for n,(q,_,_) in enumerate(WR))+f'''</select><svg viewBox="0 0 24 24" aria-hidden="true" style="position: absolute; right: 0; top: 50%; width: clamp(24px, 4vw, 72px); transform: translateY(-50%); pointer-events: none" fill="none" stroke="#ffffff" stroke-width="1.2"><path d="M4 8l8 8 8-8"></path></svg></div>
<div aria-live="polite" style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 18px 4vw; margin-top: clamp(24px, 2.6vw, 48px)"><p style="{P}; flex: 1 1 340px; max-width: 36em; font-size: 18px"><b style="font-weight: 600">{{{{ ans.t }}}}</b><br>{{{{ ans.d }}}}</p><a href="{{{{ ans.to }}}}" style="{BTN}; background: #ffffff; color: {INK}">この工事を見る</a></div>
</section>
'''
tool=f'''<section style="padding: clamp(64px, 7.5vw, 140px) 0 0 {X}; overflow: hidden">
<h2 style="{GIANT}; font-size: clamp(40px, 8vw, 164px); padding-right: 20px">工事のあとの家を、<br>3Dで確かめる。</h2>
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 32px 4vw; margin-top: clamp(28px, 2.6vw, 52px)">
<div style="flex: 1 1 280px; min-width: 0; padding-right: 20px"><p style="{P}; font-size: 17px">図面や写真をもとに、ご自宅の3Dを作成します。季節や時刻ごとの日当たり、パネルの置き方、カーポートの位置、外壁の色を、契約の前にご覧いただけます。</p><p style="{P}; margin-top: 18px; font-size: 14px; color: #565d63">発電量は推定値です。計算の根拠は書面でお渡しします。画面はサンプルの家（架空）です。</p></div>
{pic('tool','家の3Dに太陽光パネルと外構を配置し、13時の日当たりを表示した画面','flex: 3 1 min(100%, 560px); min-width: 0; width: 100%; height: auto')}
</div>
</section>
'''
def wk(k,t,s,cs): return f'<article style="flex: 0 0 {{{{ {s} }}}}; scroll-snap-align: start"><div style="position: relative">{pic(k,AL[k],"width: 100%; height: {{ wh }}; object-fit: cover")}<span style="position: absolute; left: 0; top: 0; padding: 7px 14px; background: #ffffff; font-size: 13px; font-weight: 600">イメージ写真</span></div><h3 style="{MID}; margin-top: 16px">{t}</h3></article>\n'
works=f'''<section style="padding: clamp(64px, 7.5vw, 140px) 0 0">
<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 8px 32px; padding: 0 {X}; margin-bottom: clamp(24px, 3vw, 52px)"><h2 style="{GIANT}; font-size: clamp(50px, 7.6vw, 150px)">施工事例</h2><a href="Works.dc.html" style="{TXT}">すべて見る</a></div>
<div tabindex="0" role="region" aria-label="施工事例の一覧" style="display: flex; gap: clamp(12px, 1.6vw, 28px); overflow-x: auto; scrollbar-width: none; scroll-snap-type: x proximity; scroll-padding-left: {X}; padding: 0 {X} 18px">
'''+wk('wsolar','太陽光・蓄電池の設置','w1','')+wk('wwater','オール浄水装置の設置','w2','')+wk('wyard','ガレージの砂利敷き整地','w1','')+'</div>\n</section>\n'
FLOW=[('ご相談','電話またはフォームで承ります'),('現地調査','ご希望の日時に伺います'),('お見積もり','ここまで無料です'),('ご契約','内容と金額をご確認のうえで'),('着工','近隣へご挨拶してから始めます'),('完工','お立ち会いで仕上がりを確認します'),('定期点検','お引き渡し後も伺います')]
FI=[25,21,17,13,9,5,0]
flow=f'''<section style="padding: clamp(64px, 7.5vw, 140px) 0 0">
<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 8px 32px; padding: 0 {X}"><h2 style="{GIANT}; font-size: clamp(44px, 7vw, 140px)">工事の流れ</h2><a href="Flow.dc.html" style="{TXT}">流れと保証をくわしく見る</a></div>
<ol tabindex="0" aria-label="工事の流れ" style="margin: 2vw 0 0; padding: 0 {X} 8px; list-style: none; display: flex; gap: clamp(10px, 1.1vw, 20px); overflow-x: auto; scrollbar-width: none">'''+''.join(f'<li style="flex: 1 0 clamp(148px, 11vw, 260px); min-width: 0"><img src="{B[f"s{FI[i-1]:02d}"]}" alt="" style="display: block; width: 100%; aspect-ratio: 4 / 5"><p style="margin: 14px 0 0; padding-top: 12px; border-top: 1px solid {INK}; font-size: clamp(19px, 1.6vw, 28px); font-weight: 500; line-height: 1.4; letter-spacing: -0.03em"><span style="display: inline-block; width: 1.3em">{i}</span>{t}</p><p style="margin: 6px 0 0; font-size: 14px; line-height: 1.75">{d}</p></li>\n' for i,(t,d) in enumerate(FLOW,1))+'''</ol>
</section>
'''
visit=split('訪問販売について','<dl style="margin: 0">\n'+rows([('会社名と目的','訪問の際は、はじめに会社名、担当者名、ご用件をお伝えします。'),('お断りいただいた場合','契約をお断りになった方に、続けて、または改めて勧誘することはいたしません。'),('お見積もりの比較','他社との相見積もりで構いません。お見積もりの修正にも対応します。'),('クーリング・オフ','訪問販売によるご契約は、契約書面を受け取った日から8日以内であれば解除できます。')])+'</dl>\n')
mainjs='''const compact = this.props.compact ?? false, { q, far, open } = this.state, Q = ASKS;
    return { compact, wide: !compact, w1: compact ? '86%' : '62%', w2: compact ? '66%' : '34%', wh: compact ? '64vw' : '39vw',
      root: this.root, frames: this.frames, play: this.play, playLabel: open ? '組み立てる' : '家を分解して見る', lv: far ? 'visible' : 'hidden', iv: far ? 'hidden' : 'visible',
      ans: Q[q], choose: (e) => this.setState({ q: Number(e.target.value) }) };'''.replace('ASKS',json.dumps([dict(t=t,to=u+'.dc.html',d=d) for (_,t,u),d in zip(WR,WD)],ensure_ascii=False))
mainctor='''  constructor(props) {
    super(props);
    this.state = { q: 0, far: false, open: false };
    this.m = 0; this.cur = 0; this.el = null; this.fr = null;
    this.root = (el) => { this.el = el; if (el) this.sync(); };
    this.frames = (el) => { this.fr = el; };
    this.sync = () => {
      const el = this.el; if (!el) return;
      const vh = window.innerHeight, page = vh < 1500, H = page ? Math.max(560, vh) : 830;
      el.style.setProperty('--h', H + 'px'); el.style.height = (page ? H * 2.7 : H) + 'px';
      const s = page ? Math.max(0, Math.min(1, -el.getBoundingClientRect().top / (H * 1.35))) : 0;
      if (page) this.wake();
      this.show(Math.max(s, this.m));
    };
    this.wake = () => { if (this.up || !this.fr) return; this.up = true; for (const i of this.fr.children) { i.loading = 'eager'; i.style.display = 'block'; } };
    this.show = (t) => {
      this.el.style.setProperty('--t', t.toFixed(3));
      const k = Math.round(t * 25), L = this.fr ? this.fr.children : [];
      if (L[k] && k !== this.cur && L[k].complete && L[k].naturalWidth) { L[k].style.visibility = 'visible'; if (L[this.cur]) L[this.cur].style.visibility = 'hidden'; this.cur = k; }
      const far = t > 0.55; if (far !== this.state.far) this.setState({ far });
      const open = t > 0.5; if (open !== this.state.open) this.setState({ open });
    };
    this.play = () => {
      this.wake();
      const to = this.state.open ? 0 : 1, el = this.el, page = window.innerHeight < 1500;
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (page) { const top = window.scrollY + el.getBoundingClientRect().top; this.m = 0; window.scrollTo({ top: top + (to ? parseFloat(el.style.getPropertyValue('--h')) * 1.4 : 0), behavior: calm ? 'auto' : 'smooth' }); return; }
      const from = this.m, t0 = performance.now(), run = (n) => {
        const p = calm ? 1 : Math.min(1, (n - t0) / 1800); this.m = from + (to - from) * p; this.sync(); if (p < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    };
    this.onS = () => { if (this.q) return; this.q = requestAnimationFrame(() => { this.q = 0; this.sync(); }); };
  }
  componentDidMount() { document.addEventListener('scroll', this.onS, true); window.addEventListener('resize', this.onS); this.sync(); }
  componentWillUnmount() { document.removeEventListener('scroll', this.onS, true); window.removeEventListener('resize', this.onS); }
'''
page('Main','トップページ',hero+serv+gap+DAY+ask+WALL+tool+works+flow+gap,1280,8600,mainjs,mainctor,'clear',css='.ah-tile:hover img{transform:scale(1.035)}.ah-lb:hover span:first-child{text-decoration:underline 2px;text-underline-offset:6px}')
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
<div style="flex: 1 1 min(100%, 500px); min-width: 0; position: relative; background: #eef1f2; min-height: clamp(300px, 46vw, 900px)">{pic({'wall':'siding'}.get(k,k),AL[k],'position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover')}</div>
<div style="flex: 1 1 min(100%, 500px); min-width: 0; box-sizing: border-box; padding: clamp(28px, 4vw, 76px) {X} clamp(52px, 4vw, 76px); display: flex; flex-direction: column; justify-content: space-between; gap: 24px; border-bottom: 1px solid {INK}">
<div><h2 style="{BIG}; font-size: clamp(32px, 3.9vw, 74px)">{n}</h2><p style="{P}; margin-top: 16px">{t}</p></div>
<div><ul style="margin: 0; padding: 0; list-style: none">{''.join(f'<li style="padding: 10px 0; border-top: 1px solid #cfd4d8; font-size: 16px; font-weight: 600; line-height: 1.7">{x}</li>' for x in it)}</ul><p style="{P}; margin-top: 10px; font-size: 14px; color: #565d63">{g}</p>{more}</div>
</div>
</section>
'''
    if k=='wall': sv+=WALL
page('Services','サービス一覧',sv,1280,5000,tone='sky')
# ---- Solar
T=[('朝','日が昇ると発電が始まり、まず家で使う電気に回ります。'),('昼','使いきれない電気を蓄電池にためます。さらに余った分は売電します。'),('夜','昼にためた電気を使います。足りない分は電力会社から買います。'),('停電','ためた電気で冷蔵庫や照明を使えます。使える範囲は機種によって異なります。')]
so=title('太陽光・蓄電池',SKY)+DAY+split('ご検討の状況に<br>合わせて','<dl style="margin: 0">\n'+rows([('これから設置する方','屋根の向きと日当たり、昼と夜の電気の使用量から、パネルと蓄電池の容量を決めます。'),('太陽光だけお使いの方','売電の期間が終わる時期は、家で使う方がよいかを見直すタイミングです。蓄電池を足した場合と比べてご説明します。'),('蓄電池が古くなった方','状態と容量を点検します。そのまま使い続ける案も含めてご提案します。')])+'</dl>\n',SKY)+f'''<section style="background: {INK}; color: #ffffff; display: flex; flex-wrap: wrap; align-items: stretch">
<div style="flex: 1.3 1 min(100%, 520px); min-width: 0">{pic('shade','屋根のパネルのうち、影がかかる部分を色で示した3D画面','width: 100%; height: 100%; min-height: 300px; object-fit: cover')}</div>
<div style="flex: 1 1 min(100%, 400px); min-width: 0; box-sizing: border-box; padding: clamp(40px, 5vw, 96px) {X}"><h2 style="{BIG}">影のかかり方を<br>事前に確認</h2><p style="{P}; margin-top: 22px">隣の家や電柱の影が、どの季節のどの時間にパネルへかかるかを3Dで確かめ、枚数と配置を決めます。発電量は推定値で、天候や屋根の条件によって変わります。</p><p style="{P}; margin-top: 16px; font-size: 14px; color: #aab1b7">緑が日なた、青が日陰です。サンプルの家（架空）の画面です。</p></div>
</section>
<section style="padding: clamp(72px, 9vw, 160px) {X} 0"><h2 style="margin: 0 0 18px; font-size: 18px; font-weight: 600">取り扱いメーカー</h2><p style="{BIG}">DMM、長州産業、シャープ、<span style="display: inline-block">カナディアン・ソーラー</span></p><p style="{P}; margin-top: 18px">蓄電池の容量は6.5kWhから15kWh前後まで取り扱っています。</p></section>
'''+split('よくある質問',faq([('電気代はゼロになりますか。','ゼロになるとは限りません。蓄電池があれば夜間の電気もかなり賄えますが、足りない分は電力会社から買うことになります。'),('曇りや雨の日に停電しませんか。','停電しません。電力会社との契約は続くため、発電が足りないときは自動的に電気が送られます。'),('蓄電池の寿命はどれくらいですか。','使用頻度によりますが、一般的なリチウムイオン電池で約10年が目安です。'),('運転音は気になりませんか。','一般に35〜40dBほどで、昼の静かな住宅地と同じくらいです。寝室や隣家との境界を避けて設置します。')]))
page('Solar','太陽光・蓄電池',so,1280,4600,tone='sky')
# ---- Works
def work(flag,k,t,d,R,ml,w):
    return IF(flag,f'''<article style="margin: 0 0 clamp(64px, 8vw, 140px) {ml}">
<div style="position: relative">{pic(k,AL[k],f'width: 100%; height: {w}; object-fit: cover')}<span style="position: absolute; left: 0; top: 0; padding: 7px 14px; background: #ffffff; font-size: 13px; font-weight: 600">イメージ写真</span></div>
<div style="display: flex; flex-wrap: wrap; gap: 14px 5vw; padding: 22px 20px 0 {X if ml=='0' else '0'}"><div style="flex: 1.4 1 340px; min-width: 0"><h2 style="{BIG}; font-size: clamp(30px, 3.9vw, 74px)">{t}</h2><p style="{P}; margin-top: 8px">{d}</p></div><dl style="flex: 1 1 260px; min-width: 0; margin: 0; font-size: 15px; line-height: 1.8">{''.join(f'<div style="display: flex; gap: 20px; padding: 9px 0; border-top: 1px solid {INK}"><dt style="flex: 0 0 3em; font-weight: 600">{a}</dt><dd style="margin: 0">{b}</dd></div>' for a,b in R)}</dl></div>
</article>
''')
wks=f'''<section style="padding: clamp(40px, 6vw, 110px) {X} clamp(24px, 3vw, 48px)">
<h1 style="{GIANT}; font-size: clamp(66px, 16vw, 310px); line-height: 1.05; letter-spacing: -0.09em; white-space: nowrap">施工事例</h1>
<div role="group" aria-label="工事の種類" style="display: flex; flex-wrap: wrap; gap: 4px 32px; margin-top: clamp(20px, 3vw, 48px)"><sc-for list="{{{{ kinds }}}}" as="k" hint-placeholder-count="4"><button type="button" onClick="{{{{ k.pick }}}}" aria-pressed="{{{{ k.on }}}}" style="min-height: 48px; padding: 0; border: 0; border-bottom: 5px solid {{{{ k.line }}}}; background: transparent; color: {{{{ k.fg }}}}; font-family: inherit; font-size: clamp(18px, 1.7vw, 28px); font-weight: 600; cursor: pointer">{{{{ k.name }}}}</button></sc-for></div>
</section>
'''+work('showSolar','wsolar','太陽光・蓄電池の設置','屋根に太陽光パネル、屋外に蓄電池を設置しました。',[('地域','[施工した地域]'),('工期','[日数]'),('設備','[メーカーと容量]')],'0','clamp(280px, 56vw, 1000px)')+work('showWater','wwater','オール浄水装置の設置','給水の元に浄水装置を設置しました。',[('地域','[施工した地域]'),('工期','[日数]'),('設備','Living Plus')],'clamp(20px, 33vw, 640px)','clamp(260px, 44vw, 820px)')+work('showYard','wyard','ガレージの砂利敷き整地','ガレージの地面を整え、砂利を敷きました。',[('地域','[施工した地域]'),('工期','[日数]'),('範囲','[面積]')],'0','clamp(280px, 50vw, 900px)')
page('Works','施工事例',wks,1280,4000,f"""const k = this.state.k, show = (n) => k === 'all' || k === n;
    return {{ {BASE}, showSolar: show('solar'), showWater: show('water'), showYard: show('yard'),
      kinds: [['all', 'すべて'], ['solar', '太陽光・蓄電池'], ['water', '浄水'], ['yard', '外構']].map(([id, name]) => ({{ name, on: id === k, line: id === k ? '{INK}' : 'transparent', fg: id === k ? '{INK}' : '#5d646a', pick: () => this.setState({{ k: id }}) }})) }};""","  constructor(props) { super(props); this.state = { k: 'all' }; }\n")
# ---- Flow
FL=['お電話またはフォームで、お困りのことやご希望をお聞かせください。ご予算や資金計画のご相談も承ります。','ご希望の日時に伺い、住まいと敷地の状況、間取り、設備を確認します。','工事内容、金額、おおよその日程をまとめてご説明します。','内容、金額、日程にご納得いただいてからご契約となります。リフォームローンのご紹介もできます。','着工前に近隣へご挨拶します。工事中は騒音と振動を抑え、現場の整理と清掃を行います。','お立ち会いのうえで仕上がりを確認し、工事前後の写真を入れた報告書をお渡しします。','お引き渡し後も定期的に伺います。不具合や気になる点があればお知らせください。']
fl=title('工事の流れと保証',SKY,'現地調査とお見積もりまでは無料です。')+f'<section style="padding: clamp(24px, 3vw, 56px) {X} clamp(72px, 9vw, 160px)">\n<ol style="margin: 0; padding: 0; list-style: none">\n'+''.join(f'<li style="display: flex; flex-wrap: wrap; align-items: center; gap: 0 4vw; padding: clamp(14px, 1.3vw, 26px) 0; border-bottom: 1px solid {INK}"><span style="flex: 0 0 1.05em; font-size: clamp(80px, 10vw, 190px); font-weight: 100; line-height: 1.05; letter-spacing: -0.06em">{i}</span><h2 style="{BIG}; flex: 1 1 210px; min-width: 0; font-size: clamp(28px, 3.4vw, 64px)">{t}</h2><p style="{P}; flex: 1.5 1 min(100%, 300px); min-width: 0">{d}</p><img src="{B[f"s{FI[i-1]:02d}"]}" alt="" style="display: block; flex: 0 0 auto; width: clamp(96px, 11vw, 200px); aspect-ratio: 4 / 5; margin-left: auto"></li>\n' for i,((t,_),d) in enumerate(zip(FLOW,FL),1))+'</ol>\n</section>\n'+split('保証と点検','<dl style="margin: 0">\n'+rows([('蓄電池の延長保証','メーカー保証に延長保証を組み合わせます。保証期間は合計 [保証年数] です。機種ごとの条件は、契約前に書面でお渡しします。'),('会員保証','エコキュートの修理費用を1回 [上限額] まで負担します。エコキュートやIHの買い替えは会員価格でご案内します。'),('浄水のフィルター交換','2年に一度ご案内し、交換後に水質検査を行います。')],'#3b4147')+'</dl>\n',INK,'#ffffff')+visit+split('よくある質問',faq([('資料だけもらえますか。','はい。フォームまたはお電話で、気になる工事をお知らせください。'),('見積もりのあとに断っても構いませんか。','構いません。他社との相見積もりや、お見積もりの修正も承ります。'),('支払いにローンは使えますか。','必要に応じてリフォームローンをご紹介します。金利と総支払額をご確認のうえでお決めください。')]))
page('Flow','工事の流れと保証',fl,1280,4000,tone='sky')
# ---- Company
TX=[('在宅で過ごす時間が増え、自然災害や電気代の上昇への備えも必要になりました。家に求められる役割は、以前より増えています。私たちは設備と建物の両方から、お客様の大切な資産である住まいを守るお手伝いをします。'),('工事は、終わってからのお付き合いのほうが長くなります。「アフターホームでリフォームをしてよかった」と思っていただけるよう、引き渡し後の点検まで責任を持って対応いたします。')]
CH='住みやすさの、<br>その先へ。'
co=f'''<section style="background: #ece8e4; overflow: hidden"><div style="padding: clamp(40px, 5vw, 96px) {X} 0; position: relative; z-index: 1"><h1 style="{GIANT}">{CH}</h1></div><div style="margin-top: clamp(0px, 1vw, 0px)"><img src="{B['t07']}" alt="朝の光が当たる2階建て住宅の模型" style="display: block; width: clamp(420px, 82vw, 1600px); max-width: none; margin: clamp(-190px, -9.5vw, 10px) 0 0 auto; aspect-ratio: 1700 / 1160"></div></section>
<section style="padding: clamp(72px, 9vw, 160px) {X} 0"><p style="{BIG}; max-width: 17em">アフターホームは、住宅のリフォームとメンテナンスの会社です。</p><div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr)); gap: 24px 5vw; margin-top: clamp(32px, 4vw, 72px)"><p style="{P}; font-size: 17px">{TX[0]}</p><div><p style="{P}; font-size: 17px">{TX[1]}</p><p style="{P}; margin-top: 18px; font-weight: 600">代表　[代表者名]</p></div></div></section>
'''+split('会社概要','<dl style="margin: 0">\n'+rows([('会社名','アフターホーム（仮称）'),('代表者','[代表者名]'),('所在地','東京都豊島区 [池袋オフィスの住所]'),('電話番号','[東京の電話番号]'),('設立','[設立年月]'),('資本金','[資本金]'),('事業内容','住宅リフォーム全般、リフォームとメンテナンス、省エネ設備の提案・設置・販売'),('許可・登録','[建設業許可、電気工事業登録などの番号]'),('対応エリア','東京都 [対応する市区町村]、群馬県など関東'),('受付時間','平日9:00〜18:00')])+'</dl>\n')
page('Company','会社案内',co,1280,2900,tone='white')
# ---- Contact
IN=f'display: block; box-sizing: border-box; width: 100%; height: 60px; margin-top: 4px; padding: 0; border: 0; border-bottom: 2px solid {INK}; border-radius: 0; background: transparent; color: {INK}; font-family: inherit; font-size: 20px'
LB='font-size: 16px; font-weight: 600'
ct=f'''<div style="display: flex; flex-wrap: wrap; align-items: stretch">
<section style="flex: 1 1 min(100%, 420px); min-width: 0; box-sizing: border-box; background: {DUSK}; padding: clamp(36px, 5vw, 96px) {X} clamp(40px, 5vw, 80px); display: flex; flex-direction: column; justify-content: space-between; gap: 40px">
<h1 style="{GIANT}; font-size: clamp(56px, 8vw, 160px)">お問い<br>合わせ</h1>
<div><p style="{P}; margin-bottom: 26px">原則24時間以内にご返信します。休日にいただいた場合は、翌営業日より順次対応いたします。</p><p style="margin: 0; font-size: 28px; font-weight: 600; line-height: 1.4">[東京の電話番号]</p><p style="margin: 0; font-size: 15px; line-height: 1.8">受付時間　平日9:00〜18:00</p></div>
</section>
<section style="flex: 1.35 1 min(100%, 560px); min-width: 0; box-sizing: border-box; padding: clamp(36px, 5vw, 96px) {X}; min-height: 720px; display: flex; flex-direction: column">
'''+IF('asking','<p style="margin: 0 0 14px; font-size: 16px; font-weight: 600">{{ where }}</p>\n')+IF('s1',f'''<fieldset style="margin: 0; padding: 0; border: 0; min-width: 0"><legend style="{BIG}; padding: 0; margin-bottom: 26px; font-size: clamp(27px, 2.9vw, 50px)">ご相談の内容をお選びください</legend>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 8px"><sc-for list="{{{{ topics }}}}" as="t" hint-placeholder-count="8"><label style="display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 68px; box-sizing: border-box; padding: 8px 20px; background: {{{{ t.bg }}}}; color: {{{{ t.fg }}}}; font-size: 18px; font-weight: 600; cursor: pointer">{{{{ t.name }}}}<input type="checkbox" checked="{{{{ t.on }}}}" onChange="{{{{ t.pick }}}}" style="flex: none; width: 20px; height: 20px; margin: 0; accent-color: #2f6fd6"></label></sc-for></div>
<p style="{P}; margin-top: 12px; font-size: 15px">複数選べます。</p></fieldset>
''')+IF('s2',f'''<h2 style="{BIG}; margin-bottom: 26px; font-size: clamp(27px, 2.9vw, 50px)">お住まいについて</h2>
<div style="display: grid; gap: 28px"><label style="{LB}">市区町村<input type="text" autocomplete="address-level2" style="{IN}"></label><label style="{LB}">築年数（おおよそ）<select style="{IN}"><option>わからない</option><option>5年未満</option><option>5〜10年</option><option>10〜20年</option><option>20年以上</option></select></label><label style="{LB}">ご相談内容（任意）<textarea rows="3" style="{IN}; height: auto; padding: 12px 0"></textarea></label></div>
''','false')+IF('s3',f'''<h2 style="{BIG}; margin-bottom: 26px; font-size: clamp(27px, 2.9vw, 50px)">ご連絡先</h2>
<div style="display: grid; gap: 28px"><label style="{LB}">お名前<input type="text" autocomplete="name" style="{IN}"></label><label style="{LB}">メールアドレス<input type="email" autocomplete="email" style="{IN}"></label><label style="{LB}">電話番号（任意）<input type="tel" autocomplete="tel" style="{IN}"></label><p style="{P}; font-size: 14px">ご入力いただいた情報は、お問い合わせへの回答とサービス向上のために使用します。</p></div>
''','false')+IF('done',f'<h2 style="{BIG}">お問い合わせを<br>受け付けました</h2><p style="{P}; margin-top: 18px">原則24時間以内に、メールでご返信します。これはデザイン案なので、実際には送信されていません。</p>\n','false')+f'''<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 32px">
'''+IF('canBack',f'<button type="button" onClick="{{{{ back }}}}" style="min-height: 72px; padding: 0 32px; border: 2px solid {INK}; background: #ffffff; color: {INK}; font-family: inherit; font-size: 18px; font-weight: 600; cursor: pointer">{{{{ backLabel }}}}</button>','false')+IF('asking',f'<button type="button" onClick="{{{{ next }}}}" style="flex: 1 1 200px; min-height: 72px; border: 0; background: {INK}; color: #ffffff; font-family: inherit; font-size: 20px; font-weight: 600; cursor: pointer">{{{{ nextLabel }}}}</button>')+'</div>\n</section>\n</div>\n'
page('Contact','お問い合わせ',ct,1280,820,f"""const {{ step, on }} = this.state, go = (n) => () => this.setState({{ step: n }});
    return {{ {BASE}, s1: step === 0, s2: step === 1, s3: step === 2, done: step === 3, asking: step < 3,
      canBack: step > 0, back: step === 3 ? go(0) : go(step - 1), backLabel: step === 3 ? '最初から見る' : '戻る',
      next: go(step + 1), nextLabel: step === 2 ? '送信する' : '次へ', where: Math.min(step + 1, 3) + ' / 3',
      topics: ['太陽光・蓄電池', 'エコキュート・電化', '浄水・UFB', '外壁', '屋根', '外構・お庭', '点検・修理', '決まっていない'].map((name) => ({{ name, on: !!on[name], bg: on[name] ? '{INK}' : '{GREY}', fg: on[name] ? '#ffffff' : '{INK}', pick: () => this.setState({{ on: {{ ...on, [name]: !on[name] }} }}) }})) }};""","  constructor(props) { super(props); this.state = { step: 0, on: { '太陽光・蓄電池': true } }; }\n",'dusk',foot=False)
# ---- Mobile
for n,src,t in [('MobileTop','Main','スマホ トップ'),('MobileSolar','Solar','スマホ 太陽光・蓄電池'),('MobileContact','Contact','スマホ お問い合わせ')]:
    bar='' if src=='Contact' else f'<div style="position: sticky; bottom: 0; z-index: 9; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr))"><a href="MobileContact.dc.html" style="padding: 20px 8px; background: #ffffff; color: {INK}; font-size: 16px; font-weight: 600; text-align: center; text-decoration: none">電話する</a><a href="MobileContact.dc.html" style="padding: 20px 8px; background: {INK}; color: #ffffff; font-size: 16px; font-weight: 600; text-align: center; text-decoration: none">お問い合わせ</a></div>\n'
    page(n,t,f'<dc-import name="{src}" compact="{{{{ true }}}}" hint-size="100%,5000px"></dc-import>\n{bar}',390,6000,chrome=False)

c=json.load(open('canvas.json'));B2=c['boards']
B2['DayHouse.dc.html']=dict(x=0,y=2000,w=1280,h=900,title='電気の一日',page='parts',is_interactive=True)
B2['WallColor.dc.html']=dict(x=0,y=3100,w=1280,h=700,title='外壁の色',page='parts',is_interactive=True)
for k in ('DayHouse','WallColor'):
    if k+'.dc.html' not in c['order']: c['order'].append(k+'.dc.html')
for k,v in json.load(open('../scripts/heights.json')).items(): B2[k+'.dc.html']['h']=v
json.dump(c,open('canvas.json','w'),ensure_ascii=False)
