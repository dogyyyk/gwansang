// app.js — 화면과 문제 만들기. 내용은 data.js, 얼굴 그림은 face.js.
(function () {
  'use strict';
  const D = window.GS, F = window.Face, SRC = D.SRC;
  const KEY = 'gwansang.v1';
  const app = document.getElementById('app');

  // ── 작은 도구 ──
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rnd(a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => fmt(new Date());
  const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return fmt(d); };
  // 받침에 맞는 조사 고르기: jo('눈','은','는') → '은'. 끝의 괄호·따옴표는 빼고 본다.
  const jo = (word, a, b) => {
    const w = String(word).replace(/\s*\([^)]*\)\s*$/, '').replace(/["'”’]+$/, '');
    const c = w.charCodeAt(w.length - 1);
    const has = c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 !== 0 : /[013678]$/.test(w);
    return has ? a : b;
  };
  const cite = (han, ko, src) => `<span class="han">${han}</span>${ko ? ' ' + ko : ''}${src ? ` <cite>${src}</cite>` : ''}`;

  // ── 저장 (답할 때마다 바로 저장) ──
  const blank = () => ({ v: 1, lessons: {}, stats: {}, miss: {}, readings: [], diag: null, days: {}, draft: null, session: null, opens: 0 });
  let storeOK = true; // 브라우저가 기록을 실제로 받아 주는지
  // 손가락으로 쓰는 기기인지. 얼굴 지도 문제를 '고르고 → 확인' 두 단계로 바꾸는 데 쓴다.
  const TOUCH = !!((window.matchMedia && matchMedia('(pointer:coarse)').matches) || ('ontouchstart' in window && navigator.maxTouchPoints > 0));
  function load() {
    try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return blank(); }
  }
  let S = load();
  function save() {
    try {
      const txt = JSON.stringify(S); localStorage.setItem(KEY, txt);
      storeOK = localStorage.getItem(KEY) === txt; // 썼다고 하고 안 남기는 브라우저도 잡는다
    } catch (e) { storeOK = false; }
    if (!storeOK) toast('기록을 저장하지 못했습니다. 화면 아래 안내를 봐 주세요.');
    storeInfo();
  }
  function storeInfo() {
    const el = document.getElementById('storeinfo'); if (!el) return;
    const web = /^https?:/.test(location.protocol); // 사이트로 열었을 때만 붙는 안내
    el.innerHTML = storeOK ? `기록은 이 브라우저에만 저장됩니다 · 이 브라우저에서 ${S.opens}번째로 열었습니다.${web ? ' 브라우저가 오래 안 연 사이트의 기록을 지울 수 있으니 가끔 백업해 두세요.' : ''}` : '<b class="warnc">이 브라우저가 기록을 저장하지 못하고 있습니다. 개인정보 보호 창이면 일반 창으로 열어 주세요.</b>';
  }
  function toast(msg) {
    const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600);
  }

  // ── 얼굴 지도의 자리 ──
  function regions(g) {
    const A = g.A, CX = F.CX;
    const two = (k, rx, ry) => [{ c: A[k].vL, rx, ry }, { c: A[k].vR, rx, ry }];
    return {
      forehead: [{ c: A.jungjeong, rx: 26, ry: Math.min(20, g.up * 0.3) }],
      temple: two('cheonchang', 12, 12),
      indang: [{ c: A.indang, rx: 10, ry: 10 }],
      brow: two('brow', (g.browOut - g.browIn) / 2 + 2, 8),
      eye: two('eye', g.eyeW / 2 + 2, g.eyeH * 0.6 + 3),
      under: two('under', 15, 6),
      tail: two('tail', 9, 9),
      sangeun: [{ c: A.sangeun, rx: 8, ry: 9 }],
      nose: [{ c: [CX, g.yTip - g.tipR - 2], rx: g.tipR + g.wingR + 4, ry: g.tipR + 5 }],
      cheekL: [{ c: A.cheek.vR, rx: 15, ry: 11 }], // 상대의 왼쪽 = 화면 오른쪽
      cheekR: [{ c: A.cheek.vL, rx: 15, ry: 11 }],
      ear: two('ear', 13, 27),
      injung: [{ c: A.injung, rx: 8, ry: 7 }],
      mouth: [{ c: A.mouth, rx: g.mw / 2 + 3, ry: g.lipT + 5 }],
      chin: [{ c: A.jigak, rx: 24, ry: 11 }],
    };
  }
  // o: { focus:[자리], labels:{자리:글}, mark:{자리:'ok'|'no'}, act:'눌렀을 때 동작' }
  function mapSvg(p, o) {
    o = o || {};
    return F.svg(p, (g) => {
      const R = regions(g); let s = '', labs = '';
      for (const id in R) {
        const dim = o.focus && !o.focus.includes(id) ? 'dim' : '';
        const m = (o.mark && o.mark[id]) || '';
        for (const e of R[id]) s += `<ellipse class="hit ${dim} ${m}" data-a="${o.act || 'region'}" data-r="${id}" cx="${e.c[0].toFixed(1)}" cy="${e.c[1].toFixed(1)}" rx="${e.rx.toFixed(1)}" ry="${e.ry.toFixed(1)}"><title>${o.act === 'hit' ? '여기' : esc(D.REGION[id].name)}</title></ellipse>`;
        if (o.labels && o.labels[id]) {
          const e = R[id][R[id].length - 1];
          labs += `<text class="lab" x="${e.c[0].toFixed(1)}" y="${(e.c[1] - e.ry - 3).toFixed(1)}" text-anchor="middle">${esc(o.labels[id])}</text>`;
        }
      }
      return s + labs;
    }, 'map');
  }
  function samOverlay(g) {
    let s = '';
    for (const y of [g.y0, g.yBrow, g.yTip, g.yChin]) s += `<line class="samline" x1="26" x2="274" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
    [['상', g.y0, g.yBrow], ['중', g.yBrow, g.yTip], ['하', g.yTip, g.yChin]].forEach(([t, a, b]) => {
      s += `<text class="samlab" x="14" y="${((a + b) / 2 + 4).toFixed(1)}" text-anchor="middle">${t}</text>`;
    });
    return s;
  }

  // ── 문제 만들기 ──
  // 열쇠(key) 하나가 개념 하나. 그릴 얼굴과 정답이 같은 값에서 나온다.
  const Q = {}, META = {};
  const reg = (key, topic, kind, fn) => { Q[key] = fn; META[key] = { topic, kind }; };
  const opts = (correct, wrongs, n) => shuffle([{ t: correct, ok: true }].concat(shuffle(wrongs.filter((x) => x !== correct)).slice(0, (n || 4) - 1).map((t) => ({ t, ok: false }))));
  const fixed = (labels, correct) => labels.map((t) => ({ t, ok: t === correct }));
  const baseFace = () => ({ brow: pick(['il', 'sinwol']), browThick: pick([1, 1, 2]), eye: pick([0, 1, 1, 2]), eyeTilt: pick([-1, 0, 0, 1]), wing: pick([0, 1, 2]), mouth: pick([0, 1, 1, 2]), lip: pick([0, 1, 2]) });
  const face = (over) => Object.assign(baseFace(), over);

  // 1과: 순서와 마음가짐
  reg('order:first', 'order', 'mcq', () => ({ prompt: '원문이 얼굴을 볼 때 정해 둔 순서는?', options: opts('오악을 먼저 보고, 다음에 삼정을 가린다', ['십이궁을 차례로 본 뒤 오악을 본다', '점과 흉터부터 찾는다', '입을 먼저 보고 귀를 본다']), explain: cite('先觀五嶽 次辨三停盈滿', '큰 틀에서 작은 부위로 내려갑니다.', SRC.sangmo) }));
  reg('order:simjeon', 'order', 'mcq', () => ({ prompt: '"未觀相貌 先看心田"의 뜻은?', options: opts('얼굴을 보기 전에 마음밭을 먼저 보라', ['얼굴을 보면 마음밭이 다 드러난다', '마음은 볼 수 없으니 얼굴만 보라', '상이 좋으면 마음도 좋다']), explain: cite('未觀相貌 先看心田', '상보다 마음을 앞에 둡니다.', SRC.sipgwan) }));
  reg('order:simsaeng', 'order', 'mcq', () => ({ prompt: '"有心無相 相逐心生"이 말하는 것은?', options: opts('마음이 있으면 없던 상도 마음을 따라 생긴다', ['마음이 있어도 상이 없으면 소용없다', '상은 타고나는 것이라 바뀌지 않는다', '마음과 상은 서로 관계가 없다']), explain: cite('有心無相 相逐心生 · 有相無心 相隨心滅', '상은 마음을 따라 생기고 사라진다는 뜻입니다.', SRC.sim) }));
  reg('order:lr', 'order', 'mcq', () => ({ prompt: '책에 "왼쪽 관골"이라고 적혀 있습니다. 마주 앉은 사람 얼굴에서는 어디일까요?', options: opts('내 눈에 오른쪽으로 보이는 관골(광대)', ['내 눈에 왼쪽으로 보이는 관골(광대)', '양쪽 관골(광대) 모두', '코 옆 콧방울']), explain: '책의 좌우는 그 사람 기준입니다. 마주 보면 반대로 보입니다.' }));
  reg('order:namjwa', 'order', 'mcq', () => ({ prompt: '나이 자리(유년)를 볼 때 원문의 좌우 원칙은?', options: opts('남자는 왼쪽, 여자는 오른쪽', ['남자는 오른쪽, 여자는 왼쪽', '남녀 모두 왼쪽', '좌우를 가리지 않는다']), explain: cite('欲識流年運氣行 男左女右各分形', '', SRC.yun) }));

  // 2과: 삼정
  const SAMB = D.SAMJEONG.map((s) => `${s.from} ~ ${s.to}`).concat(['눈 ~ 입']);
  D.SAMJEONG.forEach((s) => {
    reg('sam:bound:' + s.id, 'samjeong', 'mcq', () => ({ prompt: `${s.name}은 어디서 어디까지인가요?`, options: fixed(SAMB, `${s.from} ~ ${s.to}`), explain: cite('自髮際至眉為上停 眉至準頭為中停 準頭至地閣為下停', '', SRC.samjeong) }));
    reg('sam:jae:' + s.id, 'samjeong', 'mcq', () => ({ prompt: `삼재(天·人·地)에서 ${s.jaePart}${jo(s.jaePart, '은', '는')} 무엇인가요?`, options: fixed(D.SAMJEONG.map((x) => `${x.jae} (${x.jaeKo})`), `${s.jae} (${s.jaeKo})`), explain: cite('額為天 … 鼻為人 … 頦為地', '이마가 하늘, 코가 사람, 턱이 땅입니다.', SRC.samjeong) }));
    reg('sam:age:' + s.id, 'samjeong', 'mcq', () => ({ prompt: `유년 자리로 따지면 ${s.name}은 대략 몇 세인가요?`, options: fixed(['1~14세', '15~30세', '31~50세', '51세 이후'], s.age), explain: '귀가 1~14세, 이마가 15~30세, 눈썹에서 코까지가 31~50세, 인중 아래가 51세 이후입니다. ' + `<cite>${SRC.yun}</cite>` }));
  });
  [['up', '상정이 가장 길다'], ['mid', '중정이 가장 길다'], ['low', '하정이 가장 길다'], ['eq', '셋이 고르다']].forEach(([id, label]) => {
    reg('see:sam:' + id, 'samjeong', 'see', () => {
      const p = face({ up: 1, mid: 1, low: 1 }); if (id !== 'eq') p[id] = 1.45;
      return { face: p, overlay: 'sam', prompt: '삼정을 눈으로 재 보세요. 발제–눈썹–코끝–턱끝.', options: fixed(['상정이 가장 길다', '중정이 가장 길다', '하정이 가장 길다', '셋이 고르다'], label), explain: (id === 'eq' ? cite('三停平等 富貴榮顯', '원문이 가장 좋게 치는 모습입니다.', SRC.samjeong) : '가결은 긴 정을 좋게 읽지만(' + cite('上停長…吉昌 · 中停長 近君王 · 下停長…吉祥', '', '') + '), 어느 시기인지는 판본마다 글자가 엇갈립니다. 기준은 ' + cite('三停平等', '입니다.', SRC.samjeong)) };
    });
  });

  // 3과: 오악·사독
  D.OAK.forEach((o) => {
    reg('oak:part:' + o.id, 'oak', 'mcq', () => ({ prompt: `${o.name}은 얼굴의 어디인가요?`, options: fixed(D.OAK.map((x) => x.part), o.part), explain: cite('額為南嶽 頦為北嶽 鼻為中嶽 左顴為東嶽 右顴為西嶽', '', SRC.oak) }));
    reg('oak:map:' + o.id, 'oak', 'map', () => ({ type: 'map', prompt: `${o.name}을 눌러 보세요.`, accept: [o.region], label: o.name, explain: `${o.name}은 ${o.part}입니다.` + (o.id === 'east' || o.id === 'west' ? ' 좌우는 그 사람 기준이라, 마주 보면 반대편에 있습니다.' : '') + ` <cite>${SRC.oak}</cite>` }));
  });
  D.SADOK.forEach((o) => {
    reg('sadok:name:' + o.id, 'oak', 'mcq', () => ({ prompt: `사독에서 ${o.part}${jo(o.part, '은', '는')} 어느 강인가요?`, options: fixed(D.SADOK.map((x) => `${x.name} ${x.han}`), `${o.name} ${o.han}`), explain: cite('耳為江 目為河 口為淮 鼻為濟', '', SRC.sadok) }));
    reg('sadok:map:' + o.id, 'oak', 'map', () => ({ type: 'map', prompt: `사독의 ${o.name}(${o.han})${jo(o.name, '을', '를')} 눌러 보세요.`, accept: [o.region], label: o.name, explain: cite('耳為江 目為河 口為淮 鼻為濟', `${o.name}(${o.han})${jo(o.name, '은', '는')} ${o.part}입니다.`, SRC.sadok) }));
  });
  reg('oak:gwangol', 'oak', 'mcq', () => ({ prompt: '원문은 관골(광대)을 무엇의 자리로 읽나요?', options: opts('권세', ['자녀', '수명', '학문']), explain: cite('面上有骨卓起 名為顴骨 主權勢', '얼굴에 우뚝 솟은 뼈를 관골이라 하고, 권세를 맡는다.', SRC.bone) }));

  // 4과: 오관
  D.OGWAN.forEach((o) => {
    reg('ogwan:name:' + o.id, 'ogwan', 'mcq', () => ({ prompt: `오관에서 ${o.part}의 이름은?`, options: fixed(D.OGWAN.map((x) => x.name), o.name), explain: `${o.part}${jo(o.part, '은', '는')} ${o.name}(${o.han}), ${o.mean}입니다. <cite>${SRC.ogwan}</cite>` }));
    reg('ogwan:part:' + o.id, 'ogwan', 'mcq', () => ({ prompt: `${o.name}(${o.han})은 어느 기관인가요?`, options: fixed(D.OGWAN.map((x) => x.part), o.part), explain: `${o.name}은 ${o.part}, ${o.mean}입니다. <cite>${SRC.ogwan}</cite>` }));
    reg('ogwan:map:' + o.id, 'ogwan', 'map', () => ({ type: 'map', prompt: `${o.name}을 눌러 보세요.`, accept: [o.region], label: o.name, explain: `${o.name}(${o.han})은 ${o.part}입니다. <cite>${SRC.ogwan}</cite>` }));
  });
  reg('ogwan:seong', 'ogwan', 'mcq', () => ({ prompt: '"五官俱成 其貴老終"의 뜻은?', options: opts('오관이 다 제대로 이루어지면 늙도록 귀하다', ['오관 중 하나만 좋아도 평생 귀하다', '오관은 늙을수록 좋아진다', '오관이 크면 귀하다']), explain: cite('一官成十年之貴顯 · 五官俱成 其貴老終', '한 관이 이루어지면 십 년의 귀함이 있고, 다섯이 다 이루어지면 늙도록 귀합니다.', SRC.ogwanAll) }));
  reg('ogwan:eye', 'ogwan', 'mcq', () => ({ prompt: '원문이 "감찰관이 이루어졌다"고 한 눈은?', options: opts('가늘고 길며 흑백이 또렷한 눈', ['크고 둥글며 튀어나온 눈', '흰자가 사방으로 드러난 눈', '붉은 핏줄이 선 눈']), explain: cite('細長極寸 乃為監察官成 · 黑白分明', '', SRC.eye) }));

  // 5·6과: 십이궁
  D.GUNG.forEach((g) => {
    const others = D.GUNG.filter((x) => x.id !== g.id && (g.set !== 'gung1' || x.set === 'gung1')); // 5과 문제에는 아직 안 배운 6과 궁이 보기로 나오지 않게
    reg('gung:topic:' + g.id, g.set, 'mcq', () => ({ prompt: `${g.name}(${g.han})이 맡는 주제는?`, options: opts(g.topic, others.map((x) => x.topic)), explain: `${g.name}은 ${g.loc}, 주제는 ${g.topic}입니다. ` + cite(g.locHan, '', SRC.gung) }));
    reg('gung:which:' + g.id, g.set, 'mcq', () => ({ prompt: `"${g.topic}"${jo(g.topic, '이', '가')} 궁금하면 어느 궁을 보나요?`, options: opts(g.name, others.map((x) => x.name)), explain: `${g.name}(${g.han}), 자리는 ${g.loc}입니다. <cite>${SRC.gung}</cite>` }));
    reg('gung:loc:' + g.id, g.set, 'mcq', () => ({ prompt: `${g.name}의 자리는?`, options: opts(g.loc, others.map((x) => x.loc)), explain: cite(g.locHan, '', SRC.gung) }));
    if (g.region && !g.noMap) reg('gung:map:' + g.id, g.set, 'map', () => ({ type: 'map', prompt: `${g.name}을 눌러 보세요.`, accept: [g.region], label: g.name, explain: `${g.name}은 ${g.loc}입니다. ` + cite(g.locHan, '', SRC.gung) }));
    if (g.good) reg('gung:good:' + g.id, g.set, 'mcq', () => ({ prompt: `원문이 ${g.name}에서 좋게 본 모습은?`, options: opts(g.good.ko, others.filter((x) => x.good).map((x) => x.good.ko)), explain: cite(g.good.han, g.good.mean + '.', SRC.gung) }));
    if (g.bad && g.id !== 'bokdeok') reg('gung:bad:' + g.id, g.set, 'mcq', () => ({ prompt: `"${g.bad.ko}" — 어느 궁의 흠인가요?`, options: opts(g.name, others.filter((x) => x.region && x.region !== g.region).map((x) => x.name)), explain: cite(g.bad.han, g.bad.mean + '.', SRC.gung) }));
  });
  [['long', 2, '눈썹이 눈보다 길다 → 좋게 본다', '眉長過目 三四兄弟無刑'], ['short', 0, '눈썹이 눈보다 짧다 → 흠으로 본다', '短促不足 則有分離孤獨']].forEach(([id, v, label, han]) => {
    reg('see:browlen:' + id, 'gung1', 'see', () => ({ face: face({ browLen: v, brow: 'il' }), prompt: '눈썹 꼬리가 눈꼬리를 넘나요? 형제궁으로 읽어 보세요.', options: fixed(['눈썹이 눈보다 길다 → 좋게 본다', '눈썹이 눈보다 짧다 → 흠으로 본다'], label), explain: cite(han, '', SRC.gung) }));
  });
  [['good', { tip: 2, wing: 2, nostril: 0 }, '코끝이 둥글고 콧구멍이 가려졌다 → 재백궁을 좋게 본다', '截筒懸膽 千倉萬箱'], ['bad', { tip: 0, nostril: 1 }, '콧구멍이 들려서 보인다 → 재백궁의 흠', '莫教孔仰 主無隔宿之糧']].forEach(([id, v, label, han]) => {
    reg('see:nose:' + id, 'gung1', 'see', () => ({ face: face(v), prompt: '코를 재백궁으로 읽어 보세요.', options: fixed(['코끝이 둥글고 콧구멍이 가려졌다 → 재백궁을 좋게 본다', '콧구멍이 들려서 보인다 → 재백궁의 흠'], label), explain: cite(han, '', SRC.gung) }));
  });
  [['wide', 2, '두 눈썹 사이가 트여 있다 → 명궁의 흠이 아니다'], ['narrow', 0, '두 눈썹이 맞붙을 듯하다 → 명궁의 흠']].forEach(([id, v, label]) => {
    reg('see:gap:' + id, 'gung1', 'see', () => ({ face: face({ gap: v, brow: 'il', browThick: 2 }), prompt: '두 눈썹 사이, 명궁을 보세요.', options: fixed(['두 눈썹 사이가 트여 있다 → 명궁의 흠이 아니다', '두 눈썹이 맞붙을 듯하다 → 명궁의 흠'], label), explain: '원문이 명궁에서 꺼린 것은 맞붙은 눈썹입니다. ' + cite('眉交者 身命早傾', '좋게 본 것은 넓이가 아니라 밝음(光明如鏡)입니다.', SRC.gung) }));
  });
  [['round', 2, '턱이 둥글고 풍만하다 → 따르는 사람이 무리를 이룬다', '頦圓豐滿 侍立成群'], ['point', 0, '턱끝(지각)이 뾰족하다 → 노복궁의 흠', '地閣尖斜 受恩深而反成怨恨']].forEach(([id, v, label, han]) => {
    reg('see:chin:' + id, 'gung2', 'see', () => ({ face: face({ chin: v }), prompt: '턱(지각)을 노복궁으로 읽어 보세요.', options: fixed(['턱이 둥글고 풍만하다 → 따르는 사람이 무리를 이룬다', '턱끝(지각)이 뾰족하다 → 노복궁의 흠'], label), explain: cite(han, '', SRC.gung) }));
  });
  [['a', { fore: 0, chin: 2 }, '턱은 둥근데 이마가 좁다 → 고생이 초년에 있다', '頦圓額窄 須知苦在初年'], ['b', { fore: 2, chin: 0 }, '이마는 넓은데 턱이 뾰족하다 → 말년이 막힌다', '額闊頤尖 迍否還從晚景']].forEach(([id, v, label, han]) => {
    reg('see:bokdeok:' + id, 'gung2', 'see', () => ({ face: face(v), prompt: '이마와 턱을 한 쌍으로 견줘 복덕궁을 읽어 보세요.', options: fixed(['턱은 둥근데 이마가 좁다 → 고생이 초년에 있다', '이마는 넓은데 턱이 뾰족하다 → 말년이 막힌다'], label), explain: cite(han, '', SRC.gung) }));
  });

  // 7과: 모양 읽기
  D.BROW.forEach((b) => {
    reg('see:brow:' + b.id, 'shape', 'see', () => ({ face: face({ brow: b.id, browThick: 2, browLen: 1 }), prompt: '이 눈썹의 이름은?', options: fixed(D.BROW.map((x) => x.name), b.name), explain: `${b.name}(${b.han}): ${b.look}. ` + cite(b.q, b.mean + '.', SRC.brow) }));
    reg('brow:mean:' + b.id, 'shape', 'mcq', () => ({ prompt: `원문은 ${b.name}(${b.look})를 어떻게 읽나요?`, options: opts(b.mean.split('.')[0], D.BROW.filter((x) => x.id !== b.id).map((x) => x.mean.split('.')[0])), explain: cite(b.q, '', SRC.brow) }));
  });
  [['up', 1, '앙월구', '口如仰月上朝彎', '입꼬리가 위로 휜 입. 좋게 봅니다.'], ['down', -1, '복선구', '口角渾如覆破船', '엎어진 배처럼 처진 입. 흠으로 봅니다.'], ['flat', 0, '어느 쪽도 아니다', '', '입꼬리가 수평입니다. 앙월구도 복선구도 아닙니다.']].forEach(([id, v, label, han, ko]) => {
    reg('see:corner:' + id, 'shape', 'see', () => ({ face: face({ corner: v, mouth: pick([1, 2]) }), prompt: '입꼬리를 보세요. 이 입의 이름은?', options: fixed(['앙월구', '복선구', '어느 쪽도 아니다'], label), explain: han ? cite(han, ko, SRC.mouth) : ko }));
  });
  [['high', 1, '눈썹보다 높다'], ['mid', 0, '눈썹과 비슷하다'], ['low', -1, '눈썹보다 낮다']].forEach(([id, v, label]) => {
    reg('see:earh:' + id, 'shape', 'see', () => ({ face: face({ earH: v }), prompt: '귀 윗선은 눈썹보다 높은가요?', options: fixed(['눈썹보다 높다', '눈썹과 비슷하다', '눈썹보다 낮다'], label), explain: '귀가 눈썹보다 높이 솟은 것을 좋게 봅니다. ' + cite('高起過眉者 主貴聰明文學', '귀하고 총명하며 글에 밝다.', SRC.ear) }));
  });
  [['big', 2, '귓불이 두툼하다'], ['small', 0, '귓불이 거의 없다']].forEach(([id, v, label]) => {
    reg('see:lobe:' + id, 'shape', 'see', () => ({ face: face({ lobe: v }), prompt: '귓불(수주)을 보세요.', options: fixed(['귓불이 두툼하다', '귓불이 거의 없다'], label), explain: '두툼한 귓불을 좋게 봅니다. ' + cite('貼肉垂珠 紅潤自然 主財祿亨通', '재물과 녹이 잘 통한다.', SRC.ear) }));
  });
  reg('shape:injung', 'shape', 'mcq', () => ({ prompt: '원문이 장수로 읽은 인중은?', options: opts('깊고 긴 인중', ['얕고 짧은 인중', '비뚤어진 인중', '위가 넓고 아래가 좁은 인중']), explain: cite('深而長者長壽 · 上狹下廣者多子孫', '깊고 길면 장수, 위가 좁고 아래가 넓으면 자손이 많다.', SRC.injung) }));
  reg('shape:earwhite', 'shape', 'mcq', () => ({ prompt: '"耳白過面"은 어떤 귀이고, 어떻게 읽나요?', options: opts('귀가 얼굴보다 희다 → 이름이 널리 난다', ['귀가 얼굴보다 크다 → 재물이 많다', '귀가 얼굴보다 붉다 → 성미가 급하다', '귀가 얼굴보다 높다 → 수명이 길다']), explain: cite('耳白過面 名聞天下', '', SRC.ear) }));
  reg('shape:sabaek', 'shape', 'mcq', () => ({ prompt: '사백안(四白眼)은 어떤 눈인가요?', options: opts('눈동자 둘레 사방으로 흰자가 드러난 눈', ['눈동자가 네 개로 보이는 눈', '흰자가 전혀 보이지 않는 눈', '네모난 눈']), explain: cite('目露四白', '원문이 꺼리는 눈입니다.', SRC.eye4) }));
  // 한 군데만 다른 두 얼굴: 관찰 훈련
  const DIFF = [
    ['눈썹', (p) => { p.brow = 'geom'; }, '오른쪽 얼굴은 눈썹이 칼처럼 치솟았습니다(검미).'],
    ['눈', (p) => { p.eyeLong = 1; }, '오른쪽 얼굴은 눈이 가늘고 깁니다(細長).'],
    ['코', (p) => { p.tip = 2; p.wing = 2; }, '오른쪽 얼굴은 코끝과 콧방울이 두툼합니다.'],
    ['입', (p) => { p.corner = 1; }, '오른쪽 얼굴은 입꼬리가 올라갔습니다(앙월구).'],
    ['귀', (p) => { p.lobe = 2; p.earH = 1; }, '오른쪽 얼굴은 귀가 높고 귓불이 두툼합니다.'],
    ['턱', (p) => { p.chin = 2; }, '오른쪽 얼굴은 턱이 둥글고 풍만합니다.'],
  ];
  DIFF.forEach(([name, fn, ex], i) => {
    reg('pair:diff:' + i, 'shape', 'pair', () => {
      const a = { brow: 'il', browThick: pick([1, 2]), eye: 1, eyeTilt: 0, wing: 1, mouth: pick([1, 2]), lip: pick([0, 1]) };
      const b = Object.assign({}, a); fn(b);
      const flip = rnd(2) === 1;
      return { faces: flip ? [b, a] : [a, b], prompt: '두 얼굴은 한 군데만 다릅니다. 어디일까요?', options: fixed(DIFF.map((d) => d[0]), name), explain: ex.replace('오른쪽 ', flip ? '왼쪽 ' : '오른쪽 ') + ' 좌우는 화면에 놓인 두 얼굴을 말합니다.' };
    });
  });
  // 어느 쪽이 더 좋은가: 궁으로 견주기
  // 마지막 칸이 true면 "흠으로 치는 쪽"을 묻는다(명궁은 원문이 좋게 본 것이 넓이가 아니라서).
  const BETTER = [
    ['nose', 'gung1', '재백궁(코)', { tip: 2, wing: 2, nostril: 0 }, { tip: 0, nostril: 1 }, '截筒懸膽 千倉萬箱 · 莫教孔仰 主無隔宿之糧', '코끝이 둥글고 콧구멍이 가려진 쪽을 좋게 보고, 콧구멍이 들려 보이는 쪽을 흠으로 봅니다.'],
    ['gap', 'gung1', '명궁(인당)', { gap: 2 }, { gap: 0 }, '眉交者 身命早傾', '두 눈썹이 맞붙을 듯한 쪽이 명궁의 흠입니다. 트여 있는 쪽은 흠이 아닐 뿐이고, 원문이 좋게 본 것은 넓이가 아니라 밝음입니다.', true],
    ['browlen', 'gung1', '형제궁(눈썹)', { browLen: 2 }, { browLen: 0 }, '眉長過目 三四兄弟無刑 · 短促不足 則有分離孤獨', '눈썹이 눈보다 긴 쪽을 좋게 보고, 짧고 모자란 쪽을 흠으로 봅니다.'],
    ['chin', 'gung2', '노복궁(턱)', { chin: 2 }, { chin: 0 }, '頦圓豐滿 侍立成群 · 地閣尖斜', '턱이 둥글고 풍만한 쪽을 좋게 보고, 뾰족한 쪽을 흠으로 봅니다.'],
    ['corner', 'shape', '입(출납관)', { corner: 1 }, { corner: -1 }, '口如仰月上朝彎 · 口角渾如覆破船', '입꼬리가 위로 휜 앙월구를 좋게 보고, 처진 복선구를 흠으로 봅니다.'],
  ];
  BETTER.forEach(([id, topic, name, good, bad, han, ko, askBad]) => {
    reg('pair:better:' + id, topic, 'pair', () => {
      const base = { brow: 'il', browThick: 2, eye: 1, mouth: 1 };
      const g = Object.assign({}, base, good), b = Object.assign({}, base, bad);
      const left = rnd(2) === 0; // 좋은 쪽이 왼쪽 얼굴인지
      const ansLeft = askBad ? !left : left;
      return { faces: left ? [g, b] : [b, g], prompt: `${name}만 놓고 보면, 원문이 ${askBad ? '흠으로 치는' : '더 좋게 치는'} 쪽은?`, options: fixed(['왼쪽 얼굴', '오른쪽 얼굴'], ansLeft ? '왼쪽 얼굴' : '오른쪽 얼굴'), explain: cite(han, ko, topic === 'shape' ? SRC.mouth : SRC.gung) };
    });
  });

  // 8과: 오행형·유년
  D.OHAENG.forEach((o) => {
    reg('see:shape:' + o.id, 'ohaeng', 'see', () => ({ face: face({ shape: o.id, brow: 'il' }), prompt: '이 얼굴은 오행 중 어느 형에 가깝나요?', options: fixed(D.OHAENG.map((x) => x.name), o.name), explain: `${o.name}: ${o.desc}. ` + cite(o.q, '', SRC.ohaeng) }));
    reg('ohaeng:desc:' + o.id, 'ohaeng', 'mcq', () => ({ prompt: `"${o.desc}"은 어느 형인가요?`, options: fixed(D.OHAENG.map((x) => x.name), o.name), explain: cite(o.q, '', SRC.ohaeng) }));
    reg('ohaeng:free:' + o.id, 'ohaeng', 'mcq', () => ({ prompt: `${o.name}이 흠으로 치지 않는 것은?`, options: fixed(D.OHAENG.map((x) => x.free), o.free), explain: cite('金不嫌方 木不嫌瘦 水不嫌肥 火不嫌尖 土不嫌濁', '형에 맞는 특징은 흠이 아닙니다.', SRC.ohaeng) }));
  });
  const AGES = D.YUN.map((y) => y.age + '세');
  D.YUN.forEach((y) => {
    reg('yun:age:' + y.id, 'ohaeng', 'mcq', () => ({ prompt: `유년에서 ${y.label}${jo(y.label, '은', '는')} 몇 세 자리인가요?`, options: opts(y.age + '세', AGES, 5).sort((a, b) => parseInt(a.t) - parseInt(b.t)), explain: `${y.label}: ${y.age}세.` + (y.note ? ' ' + y.note + '.' : '') + ` <cite>${SRC.yun}</cite>` }));
    reg('yun:map:' + y.id, 'ohaeng', 'map', () => ({ type: 'map', prompt: `유년 ${y.age}세의 자리를 눌러 보세요.`, accept: y.region, label: y.age + '세', explain: `${y.age}세는 ${y.label}입니다.` + (y.note ? ' ' + y.note + '.' : '') + ` <cite>${SRC.yun}</cite>` }));
  });

  const ALL = Object.keys(Q);
  const byTopic = (t) => ALL.filter((k) => META[k].topic === t);
  const DIAG = ['order:first', 'sam:bound:mid', 'see:sam:low', 'oak:part:east', 'ogwan:name:brow', 'gung:topic:jaebaek', 'gung:map:cheocheop', 'see:brow:pal', 'see:shape:geum', 'yun:age:indang'];

  function build(key) {
    const q = Q[key](); q.key = key; q.type = q.type || 'mcq'; return q;
  }
  function weight(k) { const s = S.stats[k]; return s ? 1 + s.w * 2 - Math.min(s.r, 3) * 0.2 : 2; }
  function sample(pool, n) {
    const out = [], p = pool.slice();
    while (out.length < n && p.length) {
      const tot = p.reduce((a, k) => a + weight(k), 0); let r = Math.random() * tot, i = 0;
      for (; i < p.length - 1; i++) { r -= weight(p[i]); if (r <= 0) break; }
      out.push(p.splice(i, 1)[0]);
    }
    return out;
  }
  D.selfCheck = () => ({ keys: ALL, meta: META, build, regions: Object.keys(regions(F.geom({}))) }); // 점검용
  const dueKeys = () => Object.keys(S.miss).filter((k) => Q[k] && S.miss[k].due <= today());

  function record(key, ok) {
    const st = S.stats[key] || (S.stats[key] = { r: 0, w: 0 }); ok ? st.r++ : st.w++;
    const t = today(), d = S.days[t] || (S.days[t] = { n: 0, ok: 0 }); d.n++; if (ok) d.ok++;
    const m = S.miss[key];
    if (!ok) S.miss[key] = { lv: 0, due: addDays(t, 1) };
    else if (m && m.due <= t) { m.lv++; if (m.lv >= 3) delete S.miss[key]; else m.due = addDays(t, [1, 3, 7][m.lv]); }
    save();
  }

  // ── 화면 상태 ──
  const V = { tab: 'learn', lesson: null, quiz: null, info: null, done: null };
  const NEUTRAL = {};
  const SAMV = { eq: [1, 1, 1], up: [1.4, 1, 1], mid: [1, 1.4, 1], low: [1, 1, 1.4] };
  const newDraft = () => ({ label: '', note: '', sam: '', eyeSel: 1, t: {}, p: Object.assign({}, F.DEF) }); // t: 직접 고른 항목
  let R = S.draft || newDraft();

  function startQuiz(keys, title, kind, extra) {
    if (!keys.length) return;
    V.quiz = Object.assign({ keys, title, kind, i: 0, res: [], q: build(keys[0]), ans: null }, extra || {});
    S.session = null; save();
    V.done = null; render(); window.scrollTo(0, 0);
  }
  // 풀던 묶음을 기록에 남긴다. i는 다음에 풀 문제 자리.
  const snap = (z) => ({ at: today(), keys: z.keys, title: z.title, kind: z.kind, i: z.i + 1, res: z.res, lessonId: z.lessonId, lessonTitle: z.lessonTitle, isRetry: z.isRetry });
  const liveSession = () => { const s = S.session; return s && s.at === today() && Array.isArray(s.keys) && s.keys.every((k) => Q[k]) ? s : null; };

  // ── 그리기 ──
  function render() {
    document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === V.tab && !V.quiz));
    if (V.quiz) app.innerHTML = V.done ? viewDone() : viewQuiz();
    else if (V.tab === 'learn') app.innerHTML = V.lesson ? viewLesson() : viewLearn();
    else if (V.tab === 'train') app.innerHTML = viewTrain();
    else app.innerHTML = viewRead();
  }

  function hero() {
    const due = dueKeys().length;
    const next = D.LESSONS.find((l) => !S.lessons[l.id]);
    const fresh = !S.diag && !Object.keys(S.lessons).length; // 진단도 과도 아직
    const ss = liveSession();
    if (ss) return `<section class="hero"><div><h2>풀던 문제가 있습니다: ${esc(ss.title)}</h2><p>${ss.keys.length}문제 중 ${Math.min(ss.i, ss.keys.length)}문제까지 풀었습니다. 푼 답은 이미 기록에 들어가 있습니다.</p></div><div class="col"><button class="btn pri" data-a="resume">이어서 풀기</button><button class="btn" data-a="drop">그만두기</button></div></section>`;
    if (fresh && !due) return `<section class="hero"><div><h2>처음이면 진단 10문제부터</h2><p>관상을 어디까지 알고 있는지 3분이면 나옵니다. 결과에 따라 어느 과부터 볼지 알려 드립니다.</p></div><button class="btn pri" data-a="diag">진단 시작</button></section>`;
    if (fresh && due) return `<section class="hero"><div><h2>처음이면 진단 10문제부터</h2><p>관상을 어디까지 알고 있는지 3분이면 나옵니다.</p></div><div class="col"><button class="btn pri" data-a="review">복습 ${due}개 먼저</button><button class="btn" data-a="diag">진단 시작</button></div></section>`;
    if (due) return `<section class="hero"><div><h2>오늘 복습 ${due}개</h2><p>틀렸던 것만 다시 나옵니다. 맞히면 3일 뒤, 7일 뒤로 간격이 벌어지고 세 번 맞히면 졸업합니다.</p></div><button class="btn pri" data-a="review">복습 시작</button></section>`;
    if (next) return `<section class="hero"><div><h2>다음: ${next.n}과 ${esc(next.title)}</h2><p>읽는 데 ${next.min}분, 확인 문제 3개. 하루 한 과면 충분합니다.</p></div><button class="btn pri" data-a="lesson" data-id="${next.id}">이어서 보기</button></section>`;
    return `<section class="hero"><div><h2>여덟 과를 다 봤습니다</h2><p>이제는 눈 훈련과 실전 기록이 실력을 올립니다. 하루 10문제만.</p></div><button class="btn pri" data-a="mix">훈련 10문제</button></section>`;
  }

  function viewLearn() {
    const diag = S.diag;
    let h = hero();
    const tot = Object.values(S.days).reduce((a, d) => a + d.n, 0), td = S.days[today()];
    if (tot) h += `<p class="note rec"><b>기록</b> 오늘 ${td ? td.n : 0}문제${td ? `(${td.ok}개 맞힘)` : ''} · 지금까지 ${tot}문제 · 끝낸 과 ${Object.keys(S.lessons).length}/8 · 복습 대기 ${Object.keys(S.miss).length}개</p>`;
    if (diag) {
      const weak = D.TOPICS.filter((t) => diag.by[t.id] === false).map((t) => t.name);
      h += `<p class="note">진단 ${diag.at} · ${diag.score}/10${weak.length ? ' · 먼저 볼 곳: ' + weak.join(', ') : ' · 틀린 주제 없음'} <button class="link" data-a="diag">다시 하기</button></p>`;
    }
    else if (Object.keys(S.lessons).length) h += `<p class="note">진단은 아직 안 했습니다. <button class="link" data-a="diag">진단 10문제 해 보기</button></p>`;
    h += `<h3 class="sec">여덟 과</h3><div class="lessons">`;
    for (const l of D.LESSONS) {
      const done = S.lessons[l.id];
      const flag = diag && diag.by[l.topic] === false && !done ? '<span class="tag warn">진단에서 틀림</span>' : '';
      h += `<button class="lesson ${done ? 'done' : ''}" data-a="lesson" data-id="${l.id}"><span class="num">${done ? '✓' : l.n}</span><span class="lt"><b>${esc(l.title)}</b><small>${l.min}분 · 확인 문제 3개${done ? ' · ' + done : ''}</small></span>${flag}</button>`;
    }
    h += `</div><p class="note">여기 풀이는 전부 "옛 상서가 그렇게 적었다"는 뜻입니다. 한자 구절은 원문에서 확인한 것만 넣고 출처를 붙였습니다. 확인하지 못한 것은 뺐거나 "통설"·"요령"이라고 적었습니다. 사람을 단정하는 도구가 아니라 관찰 훈련으로 쓰세요.</p>`;
    return h;
  }

  function figure(fig) {
    if (!fig) return '';
    if (fig.type === 'map') {
      const info = V.info && D.REGION[V.info];
      return `<div class="figmap"><div class="mapbox">${mapSvg(NEUTRAL, { focus: fig.focus, labels: fig.labels })}</div>
        <div class="info">${info ? `<b>${esc(info.name)}</b><ul>${info.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '<span class="mute">얼굴의 점선 자리를 누르면 그 자리에 얹힌 이름이 전부 나옵니다. 지금 과에서 다루는 자리는 진하게 표시했습니다.</span>'}</div></div>`;
    }
    return `<div class="gallery n${fig.items.length}">${fig.items.map((it) => `<figure>${F.svg(it.p, fig.overlay === 'sam' ? samOverlay : '')}<figcaption>${esc(it.cap)}</figcaption></figure>`).join('')}</div>`;
  }

  function viewLesson() {
    const l = D.LESSONS.find((x) => x.id === V.lesson), done = S.lessons[l.id];
    return `<article class="lessonv"><button class="link back" data-a="back">← 목록</button>
      <h2><span class="num">${l.n}</span> ${esc(l.title)}</h2>${l.body}${figure(l.fig)}
      <div class="cta"><button class="btn pri" data-a="check" data-id="${l.id}">확인 문제 3개</button>
      <span class="mute">${done ? '끝낸 과입니다 (' + done + '). 다시 풀어도 됩니다.' : '세 문제를 다 맞히면 이 과가 끝납니다.'}</span></div></article>`;
  }

  function viewQuiz() {
    const z = V.quiz, q = z.q, a = z.ans;
    let fig = '';
    if (q.type === 'map') {
      const mark = {}, labels = {};
      if (a) { q.accept.forEach((r) => { mark[r] = 'ok'; }); labels[q.accept[0]] = q.label; if (!a.ok && !a.skip) mark[a.r] = 'no'; }
      else if (z.pick) mark[z.pick] = 'pick';
      fig = `<div class="mapbox">${mapSvg(NEUTRAL, { act: a ? 'none' : 'hit', mark, labels: a ? labels : null })}</div>`;
    } else if (q.faces) fig = `<div class="pair">${q.faces.map((p, i) => `<figure>${F.svg(p)}<figcaption>${i ? '오른쪽' : '왼쪽'}</figcaption></figure>`).join('')}</div>`;
    else if (q.face) fig = `<div class="one">${F.svg(q.face, q.overlay === 'sam' && a ? samOverlay : '')}</div>`;
    let body = `<h2 class="prompt">${esc(q.prompt)}</h2>`;
    if (q.type === 'map') body += a ? '' : TOUCH ? `<p class="mute">얼굴에서 자리를 누른 뒤 아래 버튼으로 답하세요. 잘못 눌렀으면 다시 누르면 됩니다.</p><button class="btn pri confirm" data-a="confirm" ${z.pick ? '' : 'disabled'}>${z.pick ? '이 자리로 답하기' : '자리를 먼저 누르세요'}</button>` : '<p class="mute">얼굴에서 자리를 누르세요.</p>';
    else body += `<div class="opts">${q.options.map((o, i) => `<button class="opt ${a ? (o.ok ? 'ok' : a.i === i ? 'no' : 'off') : ''}" data-a="ans" data-i="${i}" ${a ? 'disabled' : ''}><kbd>${i + 1}</kbd>${esc(o.t)}</button>`).join('')}</div>`;
    if (!a) body += '<div class="skiprow"><button class="skip" data-a="skip">모르겠다 <kbd>0</kbd></button><span class="mute">찍어서 맞히면 복습에서 빠집니다. 모르면 이쪽이 낫습니다.</span></div>';
    if (a) {
      const wrongWhere = q.type === 'map' && !a.ok && !a.skip ? ` 누른 곳은 ${esc(D.REGION[a.r].name)}입니다.` : '';
      const head = a.ok ? '맞았습니다.' : a.skip ? '모르겠다고 했습니다.' : '틀렸습니다.';
      const rightIs = a.skip ? ` 정답: <b class="okc">${esc(z.res[z.res.length - 1].right)}</b>` : '';
      body += `<div class="fb ${a.ok ? 'ok' : a.skip ? 'skip' : 'no'}"><b>${head}</b>${wrongWhere}${rightIs}<p>${q.explain}</p>${a.ok ? '' : '<p class="mute">이 문제는 내일 복습에 다시 나옵니다.</p>'}</div>
        <button class="btn pri next" data-a="next">${z.i + 1 < z.keys.length ? '다음' : '결과 보기'} <kbd>Enter</kbd></button>`;
    }
    return `<section class="quiz"><div class="qhead"><button class="link" data-a="quit">← 그만하기</button><span>${esc(z.title)}</span><span class="cnt">${z.i + 1} / ${z.keys.length}</span></div>
      <div class="bar"><i style="width:${((z.i + (a ? 1 : 0)) / z.keys.length) * 100}%"></i></div>
      <div class="qbody ${fig ? 'two' : ''}">${fig ? `<div class="qfig">${fig}</div>` : ''}<div class="qmain">${body}</div></div></section>`;
  }

  function viewDone() {
    const z = V.quiz, ok = z.res.filter((r) => r.ok).length, n = z.res.length;
    const wrong = z.res.filter((r) => !r.ok);
    let msg = '';
    if (z.kind === 'diag') {
      const weak = D.TOPICS.filter((t) => S.diag.by[t.id] === false).map((t) => t.name);
      msg = weak.length ? `먼저 볼 곳: <b>${weak.join(', ')}</b>. 배우기 목록에 표시해 두었습니다. 맞힌 주제의 과는 훑어보고 확인 문제만 풀어도 됩니다.` : '틀린 주제가 없습니다. 과마다 확인 문제만 풀고 눈 훈련으로 넘어가세요.';
    } else if (z.kind === 'check') {
      msg = ok === n ? `<b>${z.lessonTitle}</b> 과를 끝냈습니다.` : '세 문제를 다 맞히면 과가 끝납니다. 본문을 한 번 더 보고 다시 풀어 보세요.';
    } else if (z.kind === 'review') msg = '맞힌 것은 간격이 벌어지고, 틀린 것은 내일 다시 나옵니다.';
    else msg = wrong.length ? '틀리거나 모른 것은 내일 복습에 자동으로 들어갑니다.' : '전부 맞혔습니다.';
    const skipped = wrong.some((r) => r.skip);
    return `<section class="result"><div class="score"><b>${ok}</b><span>/ ${n}</span></div><p>${msg}</p>
      ${wrong.length ? `<h3 class="sec">${skipped ? '틀리거나 모른 문제' : '틀린 문제'}</h3><ul class="wrongs">${wrong.map((r) => `<li><b>${r.skip ? '<small class="tag">모름</small> ' : ''}${esc(r.prompt)}</b><span>정답: ${esc(r.right)}</span></li>`).join('')}</ul>` : ''}
      <div class="cta">${z.kind === 'check' && ok < n ? `<button class="btn" data-a="lesson" data-id="${z.lessonId}">본문 다시 보기</button>` : ''}
      ${wrong.length ? `<button class="btn" data-a="retry">${skipped ? '틀리거나 모른 것만 다시' : '틀린 것만 다시'}</button>` : ''}<button class="btn pri" data-a="quit">끝</button></div></section>`;
  }

  function viewTrain() {
    const due = dueKeys().length, t = today(), d = S.days[t];
    const seePool = ALL.filter((k) => META[k].kind === 'see' || META[k].kind === 'pair').length;
    let h = `<section class="hero"><div><h2>훈련</h2><p>한 번에 10문제, 3~4분. 그림 문제는 매번 새 얼굴로 나옵니다.${d ? ` 오늘 ${d.n}문제 중 ${d.ok}개 맞힘.` : ''}</p></div>
      <div class="col">${due ? `<button class="btn pri" data-a="review">복습 ${due}개</button>` : ''}<button class="btn ${due ? '' : 'pri'}" data-a="mix">섞어서 10문제</button><button class="btn" data-a="eyes">눈 훈련만 10문제</button></div></section>`;
    h += `<h3 class="sec">주제별 8문제</h3><div class="topics">`;
    for (const tp of D.TOPICS) {
      const ks = byTopic(tp.id); let r = 0, w = 0, seen = 0;
      ks.forEach((k) => { const s = S.stats[k]; if (s) { r += s.r; w += s.w; seen++; } });
      const pct = r + w ? Math.round((r / (r + w)) * 100) : null;
      h += `<button class="topic" data-a="topic" data-id="${tp.id}"><b>${tp.name}</b><span class="meter"><i style="width:${pct || 0}%"></i></span><small>${pct === null ? '아직 안 풂' : `정답률 ${pct}% · ${seen}/${ks.length}개 풀어 봄`}</small></button>`;
    }
    const waiting = Object.keys(S.miss).length - due;
    h += `</div><p class="note">문제 ${ALL.length}종 (그림을 보고 답하는 것 ${seePool}종). ${waiting > 0 ? `복습 대기 ${waiting}개는 날짜가 되면 나옵니다.` : ''}</p>`;
    return h;
  }

  // ── 실전: 정해진 순서로 한 사람 읽기 ──
  const STEPS = [
    { t: '① 큰 꼴 · 오행형', hint: '윤곽부터. 두 형이 섞였으면 더 가까운 쪽으로.', f: [{ k: 'shape', o: [['std', '모르겠다'], ['mok', '목 · 길고 마름'], ['hwa', '화 · 위가 뾰족'], ['to', '토 · 넓고 두터움'], ['geum', '금 · 네모'], ['su', '수 · 둥글고 풍성']] }] },
    { t: '② 삼정', hint: '발제–눈썹–코끝–턱끝. 셋이 고른가.', f: [{ k: '_sam', o: [['eq', '고르다'], ['up', '상정이 길다'], ['mid', '중정이 길다'], ['low', '하정이 길다']] }] },
    { t: '③ 오악 · 이마, 턱, 관골', hint: '이마, 턱, 양 관골을 차례로.', f: [{ k: 'fore', l: '이마', o: [[0, '좁다'], [1, '보통'], [2, '넓다']] }, { k: 'chin', l: '턱', o: [[0, '뾰족하다'], [1, '보통'], [2, '둥글고 풍만']] }, { k: 'cheek', l: '관골', o: [[0, '평평하다'], [1, '솟았다']] }] },
    { t: '④ 귀 · 채청관', f: [{ k: 'earH', l: '높이', o: [[1, '눈썹보다 높다'], [0, '비슷하다'], [-1, '낮다']] }, { k: 'lobe', l: '귓불', o: [[0, '작다'], [1, '보통'], [2, '두툼하다']] }] },
    { t: '⑤ 눈썹 · 보수관, 그리고 인당', f: [{ k: 'brow', l: '모양', o: [['il', '一자'], ['sinwol', '초승달'], ['geom', '치솟음'], ['pal', '八자']] }, { k: 'browLen', l: '길이', o: [[0, '눈보다 짧다'], [1, '비슷하다'], [2, '눈보다 길다']] }, { k: 'browThick', l: '짙기', o: [[0, '옅다'], [1, '보통'], [2, '짙다']] }, { k: 'gap', l: '인당', o: [[0, '맞붙을 듯 좁다'], [1, '보통'], [2, '넓게 트였다']] }] },
    { t: '⑥ 눈 · 감찰관', f: [{ k: '_eye', l: '크기', o: [[0, '작다'], [1, '보통'], [2, '크다'], ['long', '가늘고 길다']] }, { k: 'eyeTilt', l: '눈꼬리', o: [[1, '올라갔다'], [0, '수평'], [-1, '처졌다']] }] },
    { t: '⑦ 코 · 심변관', f: [{ k: 'tip', l: '코끝', o: [[0, '작다'], [1, '보통'], [2, '둥글고 두툼']] }, { k: 'wing', l: '콧방울', o: [[0, '좁다'], [1, '보통'], [2, '넓다']] }, { k: 'nostril', l: '콧구멍', o: [[0, '가려졌다'], [1, '들려 보인다']] }] },
    { t: '⑧ 입 · 출납관, 그리고 인중', f: [{ k: 'mouth', l: '크기', o: [[0, '작다'], [1, '보통'], [2, '크다']] }, { k: 'corner', l: '입꼬리', o: [[1, '올라갔다'], [0, '수평'], [-1, '처졌다']] }, { k: 'lip', l: '입술', o: [[0, '얇다'], [1, '보통'], [2, '두툼하다']] }, { k: 'philtrum', l: '인중', o: [[0, '짧다'], [1, '보통'], [2, '길다']] }] },
  ];
  const curVal = (k) => (k === '_sam' ? R.sam : k === '_eye' ? R.eyeSel : R.p[k]);
  function setVal(k, v) {
    if (k === '_sam') { R.sam = v; [R.p.up, R.p.mid, R.p.low] = SAMV[v]; }
    else if (k === '_eye') { R.eyeSel = v; if (v === 'long') { R.p.eyeLong = 1; R.p.eye = 1; } else { R.p.eyeLong = 0; R.p.eye = v; } }
    else R.p[k] = v;
    (R.t || (R.t = {}))[k] = 1;
    S.draft = R; save();
  }
  function reading(p) {
    const out = [], t = R.t || {};
    for (const r of D.READ) {
      if (!r.when(p)) continue;
      if ((r.step === '삼정' && !t._sam) || (r.brow && !t.brow)) continue; // 고르지 않은 기본값은 풀이하지 않는다
      if (r.brow) { const b = D.BROW.find((x) => x.id === p.brow); out.push({ step: r.step, tone: b.tone, text: `${b.name}. ${b.look}입니다. ${b.mean}.`, q: b.q }); }
      else out.push(r);
    }
    return out;
  }
  function readPanel() {
    const lines = reading(R.p), g = lines.filter((x) => x.tone === 'good').length, b = lines.filter((x) => x.tone === 'bad').length;
    return `<div class="mirror">${F.svg(R.p)}</div>
      <h3 class="sec">풀이</h3>${lines.length ? '' : '<p class="mute">본 것을 고르면 풀이가 여기에 붙습니다.</p>'}<ul class="reading">${lines.map((x) => `<li class="${x.tone || 'note'}"><small>${esc(x.step)}</small>${esc(x.text)}<span class="han">${esc(x.q)}</span></li>`).join('')}</ul>
      <p class="note">좋게 읽히는 곳 ${g}, 흠으로 읽히는 곳 ${b}. 근거 구절이 있는 것만 나옵니다. 말로 전할 때는 좋은 곳부터, 흠은 "조심할 주제"로 바꿔서.</p>`;
  }
  function viewRead() {
    let h = `<section class="hero"><div><h2>실전 — 한 사람을 순서대로 읽기</h2><p>사진은 쓰지 않습니다. 사람을 보고 온 뒤, 본 것을 위에서부터 고르세요. 왼쪽 얼굴이 따라 바뀌고 풀이가 붙습니다. 순서를 몸에 붙이는 것이 목적입니다.</p></div><button class="btn" data-a="rnew">새로 시작</button></section>
      <div class="readgrid"><aside id="rpanel">${readPanel()}</aside><div class="steps">`;
    for (const st of STEPS) {
      h += `<div class="step"><h4>${st.t}</h4>${st.hint ? `<p class="mute">${st.hint}</p>` : ''}`;
      for (const f of st.f) {
        h += `<div class="frow">${f.l ? `<span class="fl">${f.l}</span>` : ''}<div class="chips">${f.o.map(([v, t]) => `<button class="chip ${String(curVal(f.k)) === String(v) && (f.k !== 'brow' || (R.t && R.t.brow)) ? 'on' : ''}" data-a="set" data-k="${f.k}" data-v="${v}">${t}</button>`).join('')}</div></div>`;
      }
      h += '</div>';
    }
    h += `<div class="step"><h4>⑨ 한 줄로 정리</h4><p class="mute">풀이를 그대로 옮기지 말고, 가장 두드러진 것 두 가지만 내 말로.</p>
      <input id="rlabel" class="inp" placeholder="누구인지 (예: 친구 ㄱ, 드라마 인물)" value="${esc(R.label)}">
      <textarea id="rnote" class="inp" rows="3" placeholder="예: 삼정이 고르고 코끝이 두툼. 눈썹이 짧아 형제궁은 약함.">${esc(R.note)}</textarea>
      <button class="btn pri" data-a="rsave">기록 저장</button></div></div></div>`;
    if (S.readings.length) {
      h += `<h3 class="sec">저장한 기록 ${S.readings.length}개</h3><div class="saved">${S.readings.map((r) => `<div class="savedrow"><div class="mini">${F.svg(r.p)}</div><div><b>${esc(r.label || '이름 없음')}</b><small>${r.at}</small><p>${esc(r.note || '')}</p></div><span><button class="link" data-a="rload" data-id="${r.id}">불러오기</button><button class="link" data-a="rdel" data-id="${r.id}">삭제</button></span></div>`).join('')}</div>`;
    }
    return h;
  }

  // ── 동작 ──
  function answer(a) {
    const z = V.quiz, q = z.q; if (z.ans) return;
    z.ans = a;
    const right = q.type === 'map' ? q.label + ' = ' + D.REGION[q.accept[0]].name : q.options.find((o) => o.ok).t;
    z.res.push({ key: q.key, ok: a.ok, skip: !!a.skip, prompt: q.prompt, right });
    S.session = snap(z);
    z.pick = null;
    record(q.key, a.ok); render();
    // 좁은 화면에서는 풀이와 '다음'이 화면 밖일 수 있어 보이는 곳까지만 내린다.
    try { const n = document.querySelector('.next'); if (n && window.innerWidth <= 760) n.scrollIntoView({ block: 'nearest' }); } catch (e) { /* 오래된 브라우저는 그냥 둔다 */ }
  }
  function finish() {
    const z = V.quiz, all = z.res.every((r) => r.ok);
    if (z.kind === 'diag' && !z.isRetry) {
      const by = {}; z.res.forEach((r) => { const t = META[r.key].topic; by[t] = by[t] === false ? false : r.ok; });
      S.diag = { at: today(), score: z.res.filter((r) => r.ok).length, by }; save();
    }
    if (z.kind === 'check' && all) S.lessons[z.lessonId] = today(); // 틀린 것만 다시 풀어 다 맞혀도 끝
    S.session = null; save();
    V.done = true; render(); window.scrollTo(0, 0);
  }
  const ACT = {
    tab: (d) => { V.tab = d.tab; V.lesson = null; V.quiz = null; V.info = null; render(); window.scrollTo(0, 0); },
    lesson: (d) => { V.quiz = null; V.tab = 'learn'; V.lesson = d.id; V.info = null; render(); window.scrollTo(0, 0); },
    back: () => { V.lesson = null; render(); },
    region: (d) => { V.info = d.r; const y = window.scrollY; render(); window.scrollTo(0, y); },
    none: () => {},
    diag: () => startQuiz(DIAG, '진단 10문제', 'diag'),
    review: () => startQuiz(shuffle(dueKeys()).slice(0, 12), '복습', 'review'),
    mix: () => {
      const see = ALL.filter((k) => META[k].kind !== 'mcq'), txt = ALL.filter((k) => META[k].kind === 'mcq');
      startQuiz(shuffle(sample(see, 6).concat(sample(txt, 4))), '섞어서 10문제', 'mix');
    },
    eyes: () => startQuiz(sample(ALL.filter((k) => META[k].kind === 'see' || META[k].kind === 'pair'), 10), '눈 훈련', 'mix'),
    topic: (d) => startQuiz(sample(byTopic(d.id), 8), D.TOPICS.find((t) => t.id === d.id).name, 'mix'),
    check: (d) => {
      const l = D.LESSONS.find((x) => x.id === d.id), pool = byTopic(l.topic);
      const vis = pool.filter((k) => META[k].kind !== 'mcq'), txt = pool.filter((k) => META[k].kind === 'mcq');
      const keys = vis.length ? sample(txt, 2).concat(sample(vis, 1)) : sample(txt, 3);
      startQuiz(keys, `${l.n}과 확인`, 'check', { lessonId: l.id, lessonTitle: l.title });
    },
    ans: (d) => { const i = +d.i; answer({ i, ok: !!V.quiz.q.options[i].ok }); },
    hit: (d) => { const z = V.quiz; if (!z || z.ans) return; if (TOUCH) { z.pick = d.r; render(); } else answer({ r: d.r, ok: z.q.accept.includes(d.r) }); },
    confirm: () => { const z = V.quiz; if (!z || z.ans || !z.pick) return; answer({ r: z.pick, ok: z.q.accept.includes(z.pick) }); },
    skip: () => answer({ skip: true, ok: false }), // 모르겠다: 틀린 것과 똑같이 복습에 들어간다
    next: () => {
      const z = V.quiz; if (!z.ans) return;
      if (z.i + 1 >= z.keys.length) return finish();
      z.i++; z.q = build(z.keys[z.i]); z.ans = null; z.pick = null; render(); window.scrollTo(0, 0);
    },
    retry: () => { const z = V.quiz; startQuiz(z.res.filter((r) => !r.ok).map((r) => r.key), '틀린 것 다시', z.kind, { lessonId: z.lessonId, lessonTitle: z.lessonTitle, isRetry: true }); },
    resume: () => {
      const s = liveSession(); if (!s) return;
      V.quiz = { keys: s.keys, title: s.title, kind: s.kind, i: Math.min(s.i, s.keys.length - 1), res: s.res.slice(), ans: null, lessonId: s.lessonId, lessonTitle: s.lessonTitle, isRetry: s.isRetry };
      V.done = null;
      if (s.i >= s.keys.length) return finish(); // 마지막 문제까지 답하고 닫았던 경우
      V.quiz.q = build(s.keys[s.i]); render(); window.scrollTo(0, 0);
    },
    drop: () => { S.session = null; save(); render(); },
    quit: () => { const z = V.quiz; V.quiz = null; V.done = null; S.session = null; save(); if (z && z.kind === 'check' && !S.lessons[z.lessonId]) V.lesson = z.lessonId; else V.lesson = null; render(); window.scrollTo(0, 0); },
    set: (d) => {
      const v = /^-?\d+$/.test(d.v) ? +d.v : d.v; setVal(d.k, v);
      document.querySelectorAll(`.chip[data-k="${d.k}"]`).forEach((b) => b.classList.toggle('on', b.dataset.v === d.v));
      document.getElementById('rpanel').innerHTML = readPanel();
    },
    rnew: () => { R = newDraft(); S.draft = R; save(); render(); },
    rsave: () => {
      S.readings.unshift({ id: Date.now(), at: today(), label: R.label, note: R.note, sam: R.sam, eyeSel: R.eyeSel, t: Object.assign({}, R.t), p: Object.assign({}, R.p) });
      R = newDraft(); S.draft = R; save(); render(); toast('기록을 저장했습니다.');
    },
    rload: (d) => { const r = S.readings.find((x) => String(x.id) === d.id); if (!r) return; R = { label: r.label, note: r.note, sam: r.sam || '', eyeSel: r.eyeSel === undefined ? 1 : r.eyeSel, t: Object.assign({}, r.t), p: Object.assign({}, F.DEF, r.p) }; S.draft = R; save(); render(); window.scrollTo(0, 0); },
    rdel: (d) => { if (!confirm('이 기록을 지울까요? 되돌릴 수 없습니다.')) return; S.readings = S.readings.filter((x) => String(x.id) !== d.id); save(); render(); },
    export: () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }));
      a.download = `관상공부-백업-${today()}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    },
    import: () => document.getElementById('file').click(),
    sources: () => document.getElementById('src').classList.toggle('on'),
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (!el) {
      const z = V.quiz, svg = TOUCH && z && !z.ans && !V.done && z.q.type === 'map' && e.target.closest ? e.target.closest('.mapbox svg') : null;
      if (svg && svg.createSVGPoint && svg.getScreenCTM) {
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        let best = null, bd = 14; // 그림 단위로 14 안쪽(손가락 반 마디쯤)까지만 받아 준다
        svg.querySelectorAll('.hit').forEach((h) => {
          const rx = +h.getAttribute('rx'), ry = +h.getAttribute('ry');
          const k = Math.sqrt(Math.pow((p.x - h.getAttribute('cx')) / rx, 2) + Math.pow((p.y - h.getAttribute('cy')) / ry, 2));
          const d = (k - 1) * Math.min(rx, ry);
          if (d < bd) { bd = d; best = h.dataset.r; }
        });
        if (best) ACT.hit({ r: best });
      }
      return;
    }
    const fn = ACT[el.dataset.a]; if (fn) fn(el.dataset);
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'rlabel') R.label = e.target.value;
    else if (e.target.id === 'rnote') R.note = e.target.value;
    else return;
    S.draft = R; clearTimeout(save.t); save.t = setTimeout(save, 400);
  });
  document.addEventListener('keydown', (e) => {
    const z = V.quiz; if (!z || V.done || e.metaKey || e.ctrlKey || e.altKey) return;
    if (z.ans && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ACT.next(); }
    else if (!z.ans && e.key === '0') ACT.skip();
    else if (!z.ans && z.q.type !== 'map' && /^[1-9]$/.test(e.key) && +e.key <= z.q.options.length) ACT.ans({ i: +e.key - 1 });
  });
  document.getElementById('file').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const o = JSON.parse(rd.result);
        if (!o || o.v !== 1 || typeof o.stats !== 'object') throw new Error('형식');
        if (!confirm('지금 기록을 백업 파일의 기록으로 바꿀까요?')) return;
        S = Object.assign(blank(), o); R = S.draft || newDraft(); save(); render(); toast('백업을 불러왔습니다.');
      } catch (err) { toast('이 프로그램의 백업 파일이 아닙니다.'); }
      e.target.value = '';
    };
    rd.readAsText(f);
  });
  window.addEventListener('storage', (e) => { if (e.key === KEY && !V.quiz) { S = load(); Object.keys(S.miss).forEach((k) => { if (!Q[k]) delete S.miss[k]; }); R = S.draft || newDraft(); render(); } });

  document.getElementById('src').innerHTML = '<b>원문 출처</b><ul>' + D.SOURCES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('') + '</ul>';
  // 카카오톡 같은 앱 안 브라우저는 기록 창고가 따로라, 밖에서 열라고 알려 준다.
  (function inApp() {
    const ua = navigator.userAgent, el = document.getElementById('inapp');
    if (!el || !/KAKAOTALK|Instagram|FBAN|FBAV|Line\//i.test(ua)) return;
    const kakao = /KAKAOTALK/i.test(ua);
    el.innerHTML = `앱 안에서 열면 기록이 따로 저장되고 백업이 안 될 수 있습니다. Safari나 Chrome에서 열어 주세요.${kakao ? `<a href="kakaotalk://web/openExternal?url=${encodeURIComponent(location.href)}">다른 브라우저로 열기</a>` : ''}`;
    el.hidden = false;
  })();

  Object.keys(S.miss).forEach((k) => { if (!Q[k]) delete S.miss[k]; }); // 없어진 문제는 복습 목록에서 뺀다(개수가 헛세지 않게)
  S.opens = (S.opens || 0) + 1; save();
  render();
})();
