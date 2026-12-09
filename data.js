// data.js — 공부 내용. 한자 구절과 그 풀이는 원문에서 확인한 것만 넣었다.
// 본문에 덧붙인 설명 가운데 원문 구절이 없는 것은 "통설" 또는 "요령"이라고 적었다.
// 원문: 「신상전편(神相全編)」 등, 『고금도서집성』 예술전 상술부(권631–634·645) 수록본.
// 확인하지 못한 통설(예: 삼백안)은 일부러 뺐다. 자동 채점이 틀린 것을 가르치면 안 되므로.
window.GS = (function () {
  const SRC = {
    sipgwan: '신상전편 · 십관(十觀)',
    gung: '신상전편 · 십이궁',
    ogwan: '신상전편 · 오관설',
    oak: '신상전편 · 오악',
    sadok: '신상전편 · 사독',
    samjeong: '신상전편 · 삼재삼정론',
    yun: '유년운기부위가(流年運氣部位歌)',
    ohaeng: '오행정형 · 오행상설',
    brow: '권633 · 눈썹',
    mouth: '상구(相口)편(권634)',
    ear: '권632·634·645 · 귀',
    injung: '권634 · 인중',
    eye: '신상전편 · 오관설(감찰관)',
    eye4: '권633 · 달마상안(達摩相眼)',
    sim: '마의상심(麻衣相心) · 권634',
    sangmo: '신상전편 · 십이궁(상모궁)',
    bone: '신상전편 · 상골(相骨) · 권631',
    ogwanAll: '신상전편 · 오관설 (대통부 인용)',
  };

  const OGWAN = [
    { id: 'ear', part: '귀', name: '채청관', han: '採聽官', mean: '소리를 가려 듣는 관', region: 'ear' },
    { id: 'brow', part: '눈썹', name: '보수관', han: '保壽官', mean: '수명을 지키는 관', region: 'brow' },
    { id: 'eye', part: '눈', name: '감찰관', han: '監察官', mean: '살피고 가려보는 관', region: 'eye' },
    { id: 'nose', part: '코', name: '심변관', han: '審辨官', mean: '따져서 분별하는 관', region: 'nose' },
    { id: 'mouth', part: '입', name: '출납관', han: '出納官', mean: '내보내고 받아들이는 관', region: 'mouth' },
  ];

  const OAK = [
    { id: 'south', name: '남악 형산', han: '南嶽 衡山', part: '이마', region: 'forehead' },
    { id: 'north', name: '북악 항산', han: '北嶽 恆山', part: '턱', region: 'chin' },
    { id: 'mid', name: '중악 숭산', han: '中嶽 嵩山', part: '코', region: 'nose' },
    { id: 'east', name: '동악 태산', han: '東嶽 泰山', part: '왼쪽 관골(광대)', region: 'cheekL' },
    { id: 'west', name: '서악 화산', han: '西嶽 華山', part: '오른쪽 관골(광대)', region: 'cheekR' },
  ];

  const SADOK = [
    { id: 'ear', part: '귀', name: '강', han: '江', region: 'ear' },
    { id: 'eye', part: '눈', name: '하', han: '河', region: 'eye' },
    { id: 'mouth', part: '입', name: '회', han: '淮', region: 'mouth' },
    { id: 'nose', part: '코', name: '제', han: '濟', region: 'nose' },
  ];

  const SAMJEONG = [
    { id: 'up', name: '상정', han: '上停', from: '발제(머리털이 난 곳)', to: '눈썹', jae: '天', jaeKo: '하늘', jaePart: '이마', age: '15~30세' },
    { id: 'mid', name: '중정', han: '中停', from: '눈썹', to: '코끝(준두)', jae: '人', jaeKo: '사람', jaePart: '코', age: '31~50세' },
    { id: 'low', name: '하정', han: '下停', from: '코끝(준두)', to: '턱끝(지각)', jae: '地', jaeKo: '땅', jaePart: '턱', age: '51세 이후' },
  ];

  // 십이궁. good/bad는 원문 구절(han)과 풀이(ko). 없는 것은 원문에서 확인한 구절이 없어서 비워 둔 것.
  const GUNG = [
    { id: 'myeong', n: 1, name: '명궁', han: '命宮', set: 'gung1', region: 'indang',
      loc: '두 눈썹 사이, 산근 위 (인당)', locHan: '居兩眉之間 山根之上', topic: '타고난 운의 중심, 학문',
      good: { ko: '거울처럼 밝다', han: '光明如鏡 學問皆通', mean: '학문에 두루 통한다' },
      bad: { ko: '두 눈썹이 맞붙는다', han: '眉交者 身命早傾', mean: '몸과 명이 일찍 기운다' } },
    { id: 'jaebaek', n: 2, name: '재백궁', han: '財帛宮', set: 'gung1', region: 'nose',
      loc: '코', locHan: '鼻乃財星', topic: '재물',
      good: { ko: '대통을 자른 듯 곧고, 쓸개를 매단 듯 코끝이 둥글다', han: '截筒懸膽 千倉萬箱', mean: '곳간이 천, 궤짝이 만' },
      bad: { ko: '콧구멍이 들려서 보인다', han: '莫教孔仰 主無隔宿之糧', mean: '하룻밤 묵힐 양식도 없다' } },
    { id: 'hyeongje', n: 3, name: '형제궁', han: '兄弟宮', set: 'gung1', region: 'brow',
      loc: '두 눈썹', locHan: '兄弟位居兩眉', topic: '형제, 동기',
      good: { ko: '눈썹이 눈보다 길다', han: '眉長過目 三四兄弟無刑', mean: '형제가 여럿이고 탈이 없다' },
      bad: { ko: '눈썹이 짧고 모자라다', han: '短促不足 則有分離孤獨', mean: '헤어지고 외롭다' } },
    { id: 'jeontaek', n: 4, name: '전택궁', han: '田宅宮', set: 'gung1', region: 'eye',
      loc: '두 눈', locHan: '田宅者 位居兩眼', topic: '집과 땅, 가산',
      good: { ko: '눈동자가 옻칠한 점처럼 검고 또렷하다', han: '眼如點漆 終身產業榮', mean: '평생 가산이 넉넉하다' },
      bad: { ko: '붉은 핏줄이 눈동자를 침범한다', han: '最怕赤脈侵睛', mean: '가장 꺼리는 모습' } },
    { id: 'namnyeo', n: 5, name: '남녀궁', han: '男女宮', set: 'gung1', region: 'under',
      loc: '두 눈 바로 아래 (누당)', locHan: '位居兩眼下 名曰淚堂', topic: '자녀',
      good: { ko: '눈 밑에 와잠이 은은하게 도톰하다', han: '隱隱臥蠶 子息還須清貴', mean: '자식이 맑고 귀하다' },
      bad: { ko: '누당이 깊이 꺼졌다', han: '淚堂深陷 定為男女無緣', mean: '자녀와 인연이 얕다' } },
    { id: 'jilaek', n: 8, name: '질액궁', han: '疾厄宮', set: 'gung1', region: 'sangeun',
      loc: '인당 아래, 코뿌리 (산근)', locHan: '印堂之下 位居山根', topic: '건강, 질병',
      good: { ko: '산근이 솟고 풍만하다', han: '隆如豐滿 福祿無窮', mean: '복록이 끝이 없다' },
      bad: { ko: '주름·흉이 있고 낮게 꺼졌다', han: '紋痕低陷 連年速疾沉痾', mean: '해마다 병이 잦다' } },
    { id: 'nobok', n: 6, name: '노복궁', han: '奴僕宮', set: 'gung2', region: 'chin',
      loc: '턱 (지각)', locHan: '奴僕者 位居地閣', topic: '아랫사람, 따르는 사람',
      good: { ko: '턱이 둥글고 풍만하다', han: '頦圓豐滿 侍立成群', mean: '곁에 따르는 사람이 무리를 이룬다' },
      bad: { ko: '지각이 뾰족하고 비뚤다', han: '地閣尖斜 受恩深而反成怨恨', mean: '은혜를 베풀고도 원망을 산다' } },
    { id: 'cheocheop', n: 7, name: '처첩궁', han: '妻妾宮', set: 'gung2', region: 'tail',
      loc: '눈꼬리 옆 (어미·간문)', locHan: '妻妾者 位居魚尾 號曰奸門', topic: '배우자',
      good: { ko: '간문이 윤택하고 주름이 없다', han: '光潤無紋 必保妻全', mean: '배우자가 온전하다' },
      bad: { ko: '간문이 깊이 꺼졌거나 어미에 주름이 많다', han: '奸門深陷 常作新郎 · 魚尾紋多', mean: '혼인이 여러 번 바뀐다' } },
    { id: 'cheoni', n: 9, name: '천이궁', han: '遷移宮', set: 'gung2', region: 'temple',
      loc: '눈썹 끝 모서리 (천창)', locHan: '遷移者 位居眉角 號曰天倉', topic: '이사, 이동, 바깥 활동',
      good: { ko: '풍만하게 솟았다', han: '豐盈隆滿 華彩無憂', mean: '빛나고 근심이 없다' },
      bad: { ko: '이마 모서리가 낮게 꺼졌다', han: '額角低陷 到老住場難覓', mean: '늙도록 머물 곳을 찾기 어렵다' } },
    { id: 'gwanrok', n: 10, name: '관록궁', han: '官祿宮', set: 'gung2', region: 'forehead',
      loc: '이마 한가운데 (중정)', locHan: '官祿者 位居中正', topic: '벼슬, 직업',
      good: { ko: '밝고 맑고 깨끗하다', han: '光明瑩淨 顯達超群', mean: '무리에서 뛰어나게 드러난다' },
      bad: null },
    { id: 'bokdeok', n: 11, name: '복덕궁', han: '福德宮', set: 'gung2', region: 'temple', noMap: true, // 한 점이 아니라 이어 보는 자리라 누르기 문제로는 안 낸다
      loc: '천창에서 지각까지 이어지는 얼굴 둘레', locHan: '福德者 位居天倉 牽連地閣', topic: '타고난 복',
      good: null,
      bad: { ko: '이마와 턱이 한쪽만 넉넉하다', han: '頦圓額窄 須知苦在初年 · 額闊頤尖 迍否還從晚景', mean: '턱은 둥근데 이마가 좁으면 초년 고생, 이마는 넓은데 턱이 뾰족하면 말년이 막힌다' } },
    { id: 'sangmo', n: 12, name: '상모궁', han: '相貌宮', set: 'gung2', region: null,
      loc: '얼굴 전체', locHan: '相貌者 先觀五嶽 次辨三停盈滿', topic: '전체의 격',
      good: null, bad: null },
  ];

  const OHAENG = [
    { id: 'mok', name: '목형', han: '木', desc: '길고 곧고, 맑게 마른 형', q: '木形長直 清瘦條達', free: '마른 것', freeHan: '木不嫌瘦' },
    { id: 'hwa', name: '화형', han: '火', desc: '위는 뾰족하고 아래는 큰 형', q: '火形上尖下大', free: '뾰족한 것', freeHan: '火不嫌尖' },
    { id: 'to', name: '토형', han: '土', desc: '넓고 크고 두터운 형', q: '土形寬大 · 土喜厚', free: '탁한 것', freeHan: '土不嫌濁' },
    { id: 'geum', name: '금형', han: '金', desc: '네모반듯하고 바른 형', q: '金形方平正', free: '모난 것', freeHan: '金不嫌方' },
    { id: 'su', name: '수형', han: '水', desc: '둥글고 두텁고 살집이 풍성한 형', q: '水形圓厚豐隆', free: '살찐 것', freeHan: '水不嫌肥' },
  ];

  const BROW = [
    { id: 'il', name: '일자미', han: '一字眉', look: '一자처럼 곧게 뻗은 눈썹', q: '毫清首尾皆如蓋 富貴堪誇壽且高', mean: '부귀를 자랑할 만하고 수명도 길다', tone: 'good' },
    { id: 'sinwol', name: '신월미', han: '新月眉', look: '초승달처럼 둥글게 휜 눈썹', q: '眉清目秀最為良 又喜眉尾拂天倉', mean: '가장 좋게 치는 눈썹. 꼬리가 천창을 스치면 더 좋다', tone: 'good' },
    { id: 'geom', name: '검미', han: '劍眉', look: '칼처럼 곧게 치솟은 눈썹', q: '眉若山林秀且長 威權智識輔君王', mean: '위엄과 권세, 지략으로 임금을 돕는다', tone: 'good' },
    { id: 'pal', name: '팔자미', han: '八字眉', look: '八자로 꼬리가 처지고 흩어진 눈썹', q: '頭疏尾散壓奸門 到老數妻結不成', mean: '꼬리가 간문을 눌러 배우자 인연이 여러 번 바뀐다. 따로 "眉如八字者主孤"라고도 적었다', tone: 'bad' },
  ];

  // 유년: 나이마다 기운이 머무는 자리. 원문 원칙은 男左女右.
  const YUN = [
    { id: 'ear', age: '1~14', label: '귀', region: ['ear'], note: '천륜·천성·천곽·인륜·지륜' },
    { id: 'forehead', age: '15~25', label: '이마 가운데 줄', region: ['forehead'], note: '15 화성 · 16 천중 · 19 천정 · 22 사공 · 25 중정(中正)' },
    { id: 'indang', age: '28', label: '인당', region: ['indang'] },
    { id: 'brow', age: '31~34', label: '눈썹', region: ['brow'] },
    { id: 'eye', age: '35~40', label: '눈', region: ['eye'] },
    { id: 'sangeun', age: '41', label: '산근(코뿌리)', region: ['sangeun'] },
    { id: 'cheek', age: '46·47', label: '양 관골', region: ['cheekL', 'cheekR'] },
    { id: 'jundu', age: '48', label: '준두(코끝)', region: ['nose'], note: '44 연상 · 45 수상 · 49 난대 · 50 정위도 코에 있다' },
    { id: 'injung', age: '51', label: '인중', region: ['injung'] },
    { id: 'mouth', age: '60', label: '입(수성)', region: ['mouth'] },
    { id: 'chin', age: '71', label: '지각(턱끝)', region: ['chin'], note: '61 승장은 입술 바로 아래' },
  ];

  // 얼굴 지도에서 한 자리를 눌렀을 때 보여 줄 것
  const REGION = {
    forehead: { name: '이마 한가운데 (중정 中正)', tags: ['관록궁 · 벼슬과 직업', '오악의 남악 형산', '삼재의 天', '유년 15~25세 줄'] },
    temple: { name: '눈썹 끝 모서리 (천창)', tags: ['천이궁 · 이사와 이동', '복덕궁의 기준점 · 여기서 턱까지 이어 본다'] },
    indang: { name: '인당', tags: ['명궁 · 타고난 운의 중심', '유년 28세'] },
    brow: { name: '눈썹', tags: ['형제궁 · 형제와 동기', '오관의 보수관', '유년 31~34세'] },
    eye: { name: '눈', tags: ['전택궁 · 집과 땅', '오관의 감찰관', '사독의 하(河)', '유년 35~40세'] },
    under: { name: '눈 밑 (누당·와잠)', tags: ['남녀궁 · 자녀'] },
    tail: { name: '눈꼬리 옆 (어미·간문)', tags: ['처첩궁 · 배우자'] },
    sangeun: { name: '산근 (코뿌리)', tags: ['질액궁 · 건강', '유년 41세'] },
    nose: { name: '코 (준두)', tags: ['재백궁 · 재물', '오관의 심변관', '오악의 중악 숭산', '사독의 제(濟)', '삼재의 人', '유년 48세'] },
    cheekL: { name: '상대의 왼쪽 관골', tags: ['오악의 동악 태산', '관골은 권세의 자리(主權勢)', '유년 46·47세'] },
    cheekR: { name: '상대의 오른쪽 관골', tags: ['오악의 서악 화산', '관골은 권세의 자리(主權勢)', '유년 46·47세'] },
    ear: { name: '귀', tags: ['오관의 채청관', '사독의 강(江)', '유년 1~14세'] },
    injung: { name: '인중', tags: ['유년 51세', '깊고 길면 장수로 본다(深而長者長壽)'] },
    mouth: { name: '입', tags: ['오관의 출납관', '사독의 회(淮)', '유년 60세(수성)'] },
    chin: { name: '턱 (지각)', tags: ['노복궁 · 따르는 사람', '오악의 북악 항산', '삼재의 地', '유년 71세'] },
  };

  // 실전 풀이 규칙. when이 참이면 그 줄을 보여 준다. 근거 구절이 있는 것만.
  const READ = [
    { step: '얼굴형', when: (p) => p.shape === 'mok', tone: 'note', text: '목형. 길고 곧고 마른 형입니다. 이 형은 마른 것을 흠으로 치지 않습니다.', q: '木形長直 清瘦條達 · 木不嫌瘦' },
    { step: '얼굴형', when: (p) => p.shape === 'hwa', tone: 'note', text: '화형. 위가 뾰족하고 아래가 큰 형입니다. 이 형은 뾰족한 것을 흠으로 치지 않습니다.', q: '火形上尖下大 · 火不嫌尖' },
    { step: '얼굴형', when: (p) => p.shape === 'to', tone: 'note', text: '토형. 넓고 크고 두터운 형입니다. 두터울수록 좋게 봅니다.', q: '土形寬大 · 土喜厚' },
    { step: '얼굴형', when: (p) => p.shape === 'geum', tone: 'note', text: '금형. 네모반듯한 형입니다. 이 형은 모난 것을 흠으로 치지 않습니다.', q: '金形方平正 · 金不嫌方' },
    { step: '얼굴형', when: (p) => p.shape === 'su', tone: 'note', text: '수형. 둥글고 두텁고 살집이 풍성한 형입니다. 이 형은 살찐 것을 흠으로 치지 않습니다.', q: '水形圓厚豐隆 · 水不嫌肥' },
    { step: '삼정', when: (p) => p.up === p.mid && p.mid === p.low, tone: 'good', text: '삼정이 고릅니다. 원문이 가장 좋게 치는 모습입니다.', q: '三停平等 富貴榮顯' },
    { step: '삼정', when: (p) => p.up > p.mid && p.up > p.low, tone: 'note', text: '상정(이마)이 가장 깁니다. 유년으로 15~30세 자리입니다. 가결은 긴 정을 좋게 읽지만 어느 시기인지는 판본마다 글자가 엇갈립니다. 기준은 삼정이 고른 것입니다.', q: '上停長…吉昌 · 三停平等 富貴榮顯' },
    { step: '삼정', when: (p) => p.mid > p.up && p.mid > p.low, tone: 'note', text: '중정(눈썹~코끝)이 가장 깁니다. 유년으로 31~50세 자리입니다. 가결은 중정이 길면 임금 가까이 간다고 했습니다. 기준은 삼정이 고른 것입니다.', q: '中停長 近君王 · 三停平等 富貴榮顯' },
    { step: '삼정', when: (p) => p.low > p.up && p.low > p.mid, tone: 'note', text: '하정(코끝~턱)이 가장 깁니다. 유년으로 51세 이후 자리입니다. 가결은 긴 정을 좋게 읽지만 어느 시기인지는 판본마다 글자가 엇갈립니다. 기준은 삼정이 고른 것입니다.', q: '下停長…吉祥 · 三停平等 富貴榮顯' },
    { step: '오악', when: (p) => p.cheek === 1, tone: 'good', text: '관골이 솟았습니다. 관골은 권세의 자리입니다.', q: '面上有骨卓起 名為顴骨 主權勢' },
    { step: '오악 · 복덕궁', when: (p) => p.fore === 0 && p.chin === 2, tone: 'note', text: '턱은 둥근데 이마가 좁습니다. 고생이 초년에 있다고 읽습니다.', q: '頦圓額窄 須知苦在初年' },
    { step: '오악 · 복덕궁', when: (p) => p.fore === 2 && p.chin === 0, tone: 'bad', text: '이마는 넓은데 턱이 뾰족합니다. 말년에 막힘이 있다고 읽습니다.', q: '額闊頤尖 迍否還從晚景' },
    { step: '귀 · 채청관', when: (p) => p.earH === 1, tone: 'good', text: '귀가 눈썹보다 높이 솟았습니다. 귀하고 총명하며 글에 밝다고 봅니다.', q: '高起過眉者 主貴聰明文學' },
    { step: '귀 · 채청관', when: (p) => p.lobe === 2, tone: 'good', text: '귓불(수주)이 두툼합니다. 재물과 녹이 잘 통한다고 봅니다.', q: '貼肉垂珠 紅潤自然 主財祿亨通' },
    { step: '눈썹 · 보수관', when: (p) => !!p.brow, tone: null, brow: true },
    { step: '눈썹 · 형제궁', when: (p) => p.browLen === 2, tone: 'good', text: '눈썹이 눈보다 깁니다. 형제궁이 좋습니다.', q: '眉長過目 三四兄弟無刑' },
    { step: '눈썹 · 형제궁', when: (p) => p.browLen === 0, tone: 'bad', text: '눈썹이 눈보다 짧습니다. 형제궁의 흠입니다.', q: '短促不足 則有分離孤獨' },
    { step: '명궁', when: (p) => p.gap === 2, tone: 'note', text: '두 눈썹 사이가 트여 있습니다. 명궁에서 꺼리는 맞붙은 눈썹이 아닙니다. 원문이 좋게 본 것은 넓이가 아니라 밝음이니, 빛깔을 같이 보세요.', q: '光明如鏡 學問皆通' },
    { step: '명궁', when: (p) => p.gap === 0, tone: 'bad', text: '두 눈썹이 맞붙을 듯 좁습니다. 명궁에서 가장 꺼리는 모습입니다.', q: '眉交者 身命早傾' },
    { step: '눈 · 감찰관', when: (p) => p.eyeLong === 1, tone: 'good', text: '눈이 가늘고 깁니다. 감찰관이 제대로 이루어졌다고 봅니다. 여기에 흑백이 또렷하면 더 좋습니다.', q: '細長極寸 乃為監察官成 · 黑白分明' },
    { step: '코 · 재백궁', when: (p) => p.nostril === 0 && p.tip === 2, tone: 'good', text: '코끝이 둥글고 두툼하며 콧구멍이 가려져 있습니다. 재백궁이 좋습니다.', q: '截筒懸膽 千倉萬箱' },
    { step: '코 · 재백궁', when: (p) => p.nostril === 1, tone: 'bad', text: '콧구멍이 들려서 보입니다. 재물이 머물지 않는다고 봅니다.', q: '莫教孔仰 主無隔宿之糧' },
    { step: '입 · 출납관', when: (p) => p.corner === 1, tone: 'good', text: '입꼬리가 위로 휜 앙월구입니다. 좋게 봅니다.', q: '口如仰月上朝彎' },
    { step: '입 · 출납관', when: (p) => p.corner === -1, tone: 'bad', text: '입꼬리가 엎어진 배처럼 처진 복선구입니다. 흠으로 봅니다.', q: '口角渾如覆破船' },
    { step: '인중', when: (p) => p.philtrum === 2, tone: 'good', text: '인중이 깁니다. 깊고 길면 장수로 봅니다.', q: '深而長者長壽' },
    { step: '턱 · 노복궁', when: (p) => p.chin === 2, tone: 'good', text: '턱이 둥글고 풍만합니다. 따르는 사람이 많다고 봅니다.', q: '頦圓豐滿 侍立成群' },
    { step: '턱 · 노복궁', when: (p) => p.chin === 0, tone: 'bad', text: '턱끝이 뾰족합니다. 뾰족하고 비뚤어진 지각은 노복궁의 흠입니다. 다만 화형이면 뾰족한 것을 흠으로 치지 않는다는 구절(火不嫌尖)도 같이 보세요.', q: '地閣尖斜 受恩深而反成怨恨' },
  ];

  // 본문의 표와 목록은 위 자료에서 그대로 만든다. 문제도 같은 자료에서 나오므로 본문과 문제의 문구가 어긋나지 않는다.
  const cq = (han, ko, src) => `<blockquote><b>${han}</b><br>${ko} <cite>${src}</cite></blockquote>`;
  const table = (heads, rows) => `<table><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  const gungCards = (set) => `<div class="gcards">${GUNG.filter((g) => g.set === set).map((g) => `<section class="gcard"><h5>${g.name} <span>${g.han}</span></h5>
<p><b>자리</b>${g.loc} <small>${g.locHan}</small></p><p><b>주제</b>${g.topic}</p>${g.good ? `<p class="g"><b>좋게</b>${g.good.ko} <small>${g.good.han} · ${g.good.mean}</small></p>` : ''}${g.bad ? `<p class="b"><b>흠</b>${g.bad.ko} <small>${g.bad.han} · ${g.bad.mean}</small></p>` : ''}</section>`).join('')}</div>`;

  const LESSONS = [
    { id: 'order', n: 1, title: '보는 순서와 마음가짐', topic: 'order', min: 3,
      body: `
<p>관상은 부위 하나로 사람을 단정하지 않습니다. 원문이 정해 둔 순서가 있습니다.</p>
${cq('先觀五嶽 次辨三停盈滿', '오악을 먼저 보고, 다음에 삼정을 가린다(삼정이 찼는지를 본다).', SRC.sangmo)}
<p>원문이 정한 것은 큰 틀(오악·삼정)이 먼저라는 데까지입니다. 이 프로그램은 그 뒤를 오관(귀·눈썹·눈·코·입) 하나씩, 마지막에 궁금한 주제의 궁(재물이면 코, 배우자면 눈꼬리) 순서로 잇습니다. 코 하나만 보고 "돈복 있다"고 말하면 순서를 거꾸로 한 것입니다.</p>
${cq('未觀相貌 先看心田', '얼굴을 보기 전에 마음밭을 먼저 보라.', SRC.sipgwan)}
${cq('有心無相 相逐心生 · 有相無心 相隨心滅', '마음이 있으면 없던 상도 마음을 따라 생기고, 마음이 없으면 있던 상도 마음을 따라 사라진다.', SRC.sim)}
<p><b>좌우 주의.</b> 책에 나오는 왼쪽·오른쪽은 전부 <em>그 사람 기준</em>입니다. 마주 앉으면 상대의 왼쪽 관골(광대)은 내 눈에 오른쪽으로 보입니다. 나이 자리(유년)를 볼 때 원문의 원칙은 남자는 왼쪽, 여자는 오른쪽입니다(欲識流年運氣行 男左女右各分形).</p>`,
      fig: { type: 'map', focus: ['cheekL', 'cheekR'], labels: { cheekL: '상대의 왼쪽', cheekR: '상대의 오른쪽' } } },
    { id: 'samjeong', n: 2, title: '삼정 — 얼굴을 셋으로 나누기', topic: 'samjeong', min: 4,
      body: `
<p>얼굴을 세로로 세 토막 냅니다. 관상에서 가장 먼저 재는 자입니다.</p>
${table(['이름', '어디서 어디까지', '삼재', '유년 자리'], SAMJEONG.map((x) => [`${x.name} ${x.han}`, `${x.from} ~ ${x.to}`, `${x.jaePart} = ${x.jae} (${x.jaeKo})`, x.age]))}
${cq('自髮際至眉為上停 眉至準頭為中停 準頭至地閣為下停', '발제에서 눈썹까지가 상정, 눈썹에서 준두(코끝)까지가 중정, 준두에서 지각(턱끝)까지가 하정이다.', SRC.samjeong)}
<p><b>삼재(天·人·地)</b>는 얼굴을 하늘·사람·땅에 견준 것으로, 이마가 하늘, 코가 사람, 턱이 땅입니다(額為天 … 鼻為人 … 頦為地).</p>
${cq('三停平等 富貴榮顯', '세 정의 길이가 고르면 부귀하고 영화롭게 드러난다. 원문이 가장 좋게 치는 모습입니다.', SRC.samjeong)}
<p>그래서 보는 법은 "어디가 긴가"가 아니라 <b>"셋이 고른가, 어디가 유독 길거나 짧은가"</b>입니다. 가결에는 긴 정을 좋게 읽는 구절(上停長…吉昌, 中停長 近君王, 下停長…吉祥)도 있는데, 어느 시기가 좋은지는 판본마다 글자가 엇갈려 여기서는 외우지 않습니다.</p>
<p><b>유년 자리</b>는 나이별 부위표(8과)에서 온 것입니다. 귀가 1~14세, 이마가 15~30세, 눈썹에서 코까지가 31~50세, 인중 아래가 51세 이후입니다.</p>
<p>아래 네 얼굴에서 점선 사이 간격(발제–눈썹–코끝–턱끝)을 눈으로 재 보세요. 실제 얼굴에서는 손가락 세 마디를 떠올리면 편합니다.</p>`,
      fig: { type: 'gallery', overlay: 'sam', items: [
        { p: {}, cap: '셋이 고르다 (三停平等)' }, { p: { up: 1.45 }, cap: '상정이 가장 길다' }, { p: { mid: 1.45 }, cap: '중정이 가장 길다' }, { p: { low: 1.45 }, cap: '하정이 가장 길다' }] } },
    { id: 'oak', n: 3, title: '오악과 사독 — 산과 강', topic: 'oak', min: 4,
      body: `
<p>얼굴에서 솟은 다섯 곳을 산(오악), 뚫린 네 곳을 강(사독)에 견줍니다. 원문이 "먼저 보라"고 한 것이 이 오악입니다.</p>
${table(['오악', '자리'], OAK.map((o) => [`${o.name} ${o.han}`, o.part]))}
${cq('額為南嶽 頦為北嶽 鼻為中嶽 左顴為東嶽 右顴為西嶽', '이마가 남악, 턱이 북악, 코가 중악, 왼쪽 관골이 동악, 오른쪽 관골이 서악이다.', SRC.oak)}
<p>이마가 남쪽, 턱이 북쪽이니 지도를 거꾸로 든 셈입니다. 왼쪽 관골(광대)이 동쪽인데, 좌우는 그 사람 기준이라 마주 보면 내 눈에는 오른쪽입니다.</p>
${cq('面上有骨卓起 名為顴骨 主權勢', '얼굴에 우뚝 솟은 뼈를 관골이라 하고, 권세를 맡는다. 관골은 권세의 자리입니다.', SRC.bone)}
<p>통설로는 코(중악)를 주인으로 두고 나머지 네 산이 코를 향해 받쳐 주는지를 본다고 합니다(이 문장은 원문 구절을 확인하지 못했습니다).</p>
${table(['사독', '자리'], SADOK.map((o) => [`${o.name} ${o.han}`, o.part]))}
${cq('耳為江 目為河 口為淮 鼻為濟', '귀가 강(江), 눈이 하(河), 입이 회(淮), 코가 제(濟)다.', SRC.sadok)}
<p>아래 지도에서 자리를 눌러 보세요.</p>`,
      fig: { type: 'map', focus: ['forehead', 'chin', 'nose', 'cheekL', 'cheekR'], labels: { forehead: '남악', chin: '북악', nose: '중악', cheekL: '동악', cheekR: '서악' } } },
    { id: 'ogwan', n: 4, title: '오관 — 다섯 벼슬', topic: 'ogwan', min: 3,
      body: `
<p>귀·눈썹·눈·코·입 다섯 기관에 벼슬 이름을 붙였습니다. 이름이 곧 그 기관에서 무엇을 보는지입니다.</p>
${table(['기관', '이름', '뜻'], OGWAN.map((o) => [o.part, `${o.name} ${o.han}`, o.mean]))}
${cq('一官成十年之貴顯 · 五官俱成 其貴老終', '한 관이 이루어지면 십 년의 귀함이 있고, 오관이 다 제대로 이루어지면 늙도록 귀하다.', SRC.ogwanAll)}
<p>"이루어졌다(成)"가 핵심어입니다. 요령: 다섯 가운데 무엇이 가장 잘생겼고 무엇이 처지는지 순서를 매겨 보면 오관이 한눈에 들어옵니다.</p>
${cq('細長極寸 乃為監察官成 · 黑白分明', '가늘고 길며 흑백이 또렷한 눈을 두고 "감찰관이 이루어졌다"고 했습니다.', SRC.eye)}`,
      fig: { type: 'map', focus: ['ear', 'brow', 'eye', 'nose', 'mouth'], labels: { ear: '채청관', brow: '보수관', eye: '감찰관', nose: '심변관', mouth: '출납관' } } },
    { id: 'gung1', n: 5, title: '십이궁 ① — 얼굴 한가운데', topic: 'gung1', min: 5,
      body: `
<p>십이궁은 "무엇이 궁금하면 어디를 보는가"의 색인입니다. 먼저 가운데 줄과 눈 둘레의 여섯 궁입니다. 궁마다 <b>자리 · 주제 · 좋게 본 모습 · 흠</b> 네 가지를 봅니다.</p>
${gungCards('gung1')}
<p>공통 문법이 보입니다. <b>밝고, 차고, 솟은 것은 좋게</b> 보고 <b>어둡고, 꺼지고, 흉이 진 것은 흠</b>으로 봅니다. 이 문법만 기억하면 궁 이름과 자리만 외워도 절반은 읽을 수 있습니다.</p>
<p><b>그림으로 읽을 때.</b> 형제궁은 눈썹 꼬리가 눈꼬리를 넘는지(눈보다 긴지)를, 재백궁은 코끝이 둥근지와 콧구멍이 들려 보이는지를 봅니다. 명궁에서 원문이 꺼린 것은 맞붙은 눈썹이고, 좋게 본 것은 넓이가 아니라 밝음입니다. 그래서 두 눈썹 사이가 트여 있는 것은 "명궁의 흠이 아니다"까지만 읽습니다.</p>
<p>전택궁은 원문에 "두 눈"으로 적혀 있습니다. 눈과 눈썹 사이 눈두덩까지 넓혀 보는 풀이도 널리 쓰입니다(통설).</p>`,
      fig: { type: 'map', focus: ['indang', 'nose', 'brow', 'eye', 'under', 'sangeun'], labels: { indang: '명궁', nose: '재백궁', brow: '형제궁', eye: '전택궁', under: '남녀궁', sangeun: '질액궁' } } },
    { id: 'gung2', n: 6, title: '십이궁 ② — 얼굴 둘레', topic: 'gung2', min: 5,
      body: `
<p>나머지 여섯 궁은 얼굴 둘레에 있습니다. 관록궁과 복덕궁처럼 원문에 좋게 본 모습이나 흠 구절이 따로 없는 칸은 비워 두었습니다.</p>
${gungCards('gung2')}
<p><b>복덕궁 읽는 법.</b> 이마와 턱을 한 쌍으로 견줍니다. 턱은 둥근데 이마가 좁으면 고생이 초년에 있고(頦圓額窄 須知苦在初年), 이마는 넓은데 턱이 뾰족하면 말년이 막힌다(額闊頤尖 迍否還從晚景)고 했습니다. 복덕궁은 한 점이 아니라 천창에서 지각까지 이어 보는 자리라, 자리 누르기 문제로는 내지 않습니다.</p>
<p><b>상모궁</b>은 얼굴 전체입니다. 1과의 순서(오악을 먼저 보고, 다음에 삼정을 가린다)가 이 궁의 구절입니다.</p>
<p><b>이름 주의.</b> 관록궁 자리의 중정(中正)은 이마 한가운데 한 점의 이름입니다. 삼정의 중정(中停, 눈썹~코끝)과 소리만 같고 글자가 다릅니다.</p>
<p>천이궁과 복덕궁은 원문에서 둘 다 천창을 기준점으로 삼습니다. 그래서 아래 지도에서는 같은 자리로 표시합니다. 일부 목록은 열두째를 부모궁(이마 양쪽의 일월각, "日月角須要高")으로 넣기도 합니다.</p>`,
      fig: { type: 'map', focus: ['tail', 'temple', 'forehead', 'chin'], labels: { tail: '처첩궁', temple: '천이·복덕', forehead: '관록궁', chin: '노복궁' } } },
    { id: 'shape', n: 7, title: '모양 읽기 — 눈썹·입·코·귀', topic: 'shape', min: 5,
      body: `
<p>이제 자리가 아니라 <b>모양</b>입니다. 이름 붙은 모양은 수십 가지지만, 한눈에 구별되고 원문 풀이가 분명한 것부터 익힙니다.</p>
<h4>눈썹 넷</h4>
<ul>${BROW.map((b) => `<li><b>${b.name}</b> ${b.han} — ${b.look}. ${b.mean}. <small>${b.q}</small></li>`).join('')}</ul>
<h4>입 둘</h4>
<p><b>앙월구</b>는 입꼬리가 위로 휜 입(口如仰月上朝彎)으로 좋게 봅니다. <b>복선구</b>는 엎어진 배처럼 입꼬리가 처진 입(口角渾如覆破船)으로 흠으로 봅니다. 입꼬리가 수평이면 어느 쪽도 아닙니다.</p>
<h4>코, 귀, 인중, 눈</h4>
<ul><li>코: 콧대가 곧고 코끝이 둥글면 좋고(截筒懸膽), 콧구멍이 들려서 보이면 하룻밤 묵힐 양식도 없다고 했다(莫教孔仰 主無隔宿之糧).</li>
<li>귀: 귀 윗선이 눈썹보다 높이 솟으면 귀하고 총명하며 글에 밝다(高起過眉者 主貴聰明文學). 귓불(수주)이 두툼하면 재물과 녹이 잘 통한다(貼肉垂珠 紅潤自然 主財祿亨通). 귀가 얼굴보다 희면 이름이 널리 난다(耳白過面 名聞天下).</li>
<li>인중: 깊고 긴 인중은 장수(深而長者長壽), 위가 좁고 아래가 넓으면 자손이 많다(上狹下廣者多子孫).</li>
<li>눈: 가늘고 길며 흑백이 또렷하면 좋다. 사백안(四白眼)은 눈동자 둘레 사방으로 흰자가 드러난 눈으로, 원문이 꺼린다(目露四白).</li></ul>
<p>확인 문제에는 두 얼굴에서 다른 한 군데를 찾는 관찰 문제도 섞여 나옵니다.</p>`,
      fig: { type: 'gallery', items: [
        { p: { brow: 'il' }, cap: '일자미' }, { p: { brow: 'sinwol' }, cap: '신월미' }, { p: { brow: 'geom' }, cap: '검미' }, { p: { brow: 'pal' }, cap: '팔자미' },
        { p: { corner: 1 }, cap: '앙월구' }, { p: { corner: -1 }, cap: '복선구' }, { p: { tip: 2, wing: 2 }, cap: '둥근 코끝' }, { p: { nostril: 1, tip: 0 }, cap: '들린 콧구멍' },
        { p: { earH: 1 }, cap: '눈썹보다 높은 귀' }, { p: { lobe: 2 }, cap: '두툼한 귓불' }] } },
    { id: 'ohaeng', n: 8, title: '오행형과 나이 지도', topic: 'ohaeng', min: 5,
      body: `
<h4>오행형 — 얼굴의 큰 꼴</h4>
${table(['형', '모습', '흠으로 치지 않는 것'], OHAENG.map((o) => [`${o.name} ${o.han}`, `${o.desc} <small>${o.q}</small>`, `${o.free} <small>${o.freeHan}</small>`]))}
<p>오른쪽 칸이 중요합니다. 형에 맞는 특징은 흠이 아닙니다. 마른 것도 목형이면 흠이 아니고, 모난 것도 금형이면 흠이 아닙니다. <b>형을 먼저 정해야 부위의 좋고 나쁨이 정해집니다.</b> 요령: 실제 사람은 두 형이 섞인 경우가 많으니 "어느 쪽에 가까운가"로 봅니다.</p>
<h4>유년 — 나이가 머무는 자리</h4>
<p>나이마다 기운이 머무는 자리가 있고, 그 나이의 운은 그 자리의 생김과 빛깔로 봅니다. 큰 흐름은 <b>귀 → 이마 → 눈썹 → 눈 → 코 → 인중 → 입 → 턱</b>, 위에서 아래입니다. 좌우가 있는 자리는 남자는 왼쪽, 여자는 오른쪽부터 봅니다(1과).</p>
${table(['나이', '자리'], YUN.map((y) => [y.age + '세', y.label + (y.note ? ` <small>${y.note}</small>` : '')]))}
<p>지금 나이의 자리부터 찾아보는 것이 가장 빨리 외워집니다.</p>`,
      fig: { type: 'gallery', items: [
        { p: { shape: 'mok' }, cap: '목형' }, { p: { shape: 'hwa' }, cap: '화형' }, { p: { shape: 'to' }, cap: '토형' }, { p: { shape: 'geum' }, cap: '금형' }, { p: { shape: 'su' }, cap: '수형' }] } },
  ];

  const TOPICS = [
    { id: 'order', name: '순서·마음가짐' }, { id: 'samjeong', name: '삼정' }, { id: 'oak', name: '오악·사독' },
    { id: 'ogwan', name: '오관' }, { id: 'gung1', name: '십이궁 ①' }, { id: 'gung2', name: '십이궁 ②' },
    { id: 'shape', name: '모양 읽기' }, { id: 'ohaeng', name: '오행형·유년' },
  ];

  const SOURCES = [
    ['『고금도서집성』 예술전 권631 (신상전편 ① · 십이궁 · 십관)', 'https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第631卷'],
    ['권632 (오관설 · 오악 · 사독 · 삼재삼정론 · 육부)', 'https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第632卷'],
    ['권633 (눈썹 · 눈 · 오행상설)', 'https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第633卷'],
    ['권634 (입 · 귀 · 인중 · 마의상심)', 'https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第634卷'],
    ['권645 (오행정형 · 삼정소주)', 'https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第645卷'],
    ['유년운기부위가 (마의신상 수록 가결, 해설 글)', 'https://www.secretchina.com/news/gb/2023/10/18/1046778.html'],
  ];

  return { SRC, OGWAN, OAK, SADOK, SAMJEONG, GUNG, OHAENG, BROW, YUN, REGION, READ, LESSONS, TOPICS, SOURCES };
})();
