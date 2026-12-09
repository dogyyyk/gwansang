// face.js — 값(파라미터)으로 얼굴을 그린다.
// 문제의 얼굴과 정답이 같은 값에서 나오므로, 채점 기준이 그림과 어긋날 수 없다.
(function () {
  const CX = 150;
  const C = { skin: '#f2dcc4', skinDeep: '#e6c6a6', line: '#3a2d25', hair: '#2b2420', lip: '#c4796b', white: '#fffdf8' };

  // 얼굴형: 반폭(이마 f, 광대 c, 턱선 j, 턱끝 ch), 세로 배율 len, 곡선 부드러움 tens, 정수리 폭 top
  const SHAPES = {
    std:  { f: 88,  c: 98,  j: 78,  ch: 30, len: 1.00, tens: 1.00, top: 1.00 },
    mok:  { f: 74,  c: 78,  j: 60,  ch: 23, len: 1.08, tens: 1.00, top: 1.00 }, // 木 길고 마름
    hwa:  { f: 62,  c: 90,  j: 98,  ch: 48, len: 1.00, tens: 1.00, top: 0.74 }, // 火 위가 뾰족, 아래가 넓음
    to:   { f: 102, c: 114, j: 108, ch: 56, len: 0.95, tens: 1.00, top: 1.05 }, // 土 넓고 두터움
    geum: { f: 96,  c: 99,  j: 96,  ch: 52, len: 0.97, tens: 0.42, top: 1.00 }, // 金 네모반듯
    su:   { f: 92,  c: 113, j: 92,  ch: 38, len: 0.88, tens: 1.18, top: 1.00 }, // 水 둥글고 살집
  };

  const DEF = {
    shape: 'std', up: 1, mid: 1, low: 1,
    brow: 'il', browLen: 1, browThick: 1, gap: 1,
    eye: 1, eyeTilt: 0, eyeLong: 0,
    tip: 1, wing: 1, nostril: 0,
    mouth: 1, corner: 0, lip: 1,
    earH: 0, lobe: 1, cheek: 0, philtrum: 1, chin: 1, fore: 1,
  };

  const r1 = (n) => Math.round(n * 10) / 10;

  function geom(input) {
    const p = Object.assign({}, DEF, input || {});
    const s0 = SHAPES[p.shape] || SHAPES.std;
    // 이마 폭(fore)과 턱(chin)은 얼굴형 위에 덧붙여 조절한다
    const s = Object.assign({}, s0, {
      f: s0.f * [0.8, 1, 1.12][p.fore],
      j: s0.j * [0.88, 1, 1.07][p.chin],
      ch: Math.min(s0.ch * [0.5, 1, 1.5][p.chin], 58),
    });
    const T = 246 * s.len;
    const sum = p.up + p.mid + p.low;
    const up = (T * p.up) / sum, mid = (T * p.mid) / sum, low = (T * p.low) / sum;
    const y0 = 80, yTop = y0 - 42;
    const yBrow = y0 + up, yTip = yBrow + mid, yChin = yTip + low;
    const yEye = yBrow + 22;
    const eyeW = p.eyeLong ? 48 : [30, 38, 45][p.eye];
    const eyeH = p.eyeLong ? 10 : [10, 15, 21][p.eye];
    const ex = 43;
    const tipR = [8.5, 12, 16][p.tip];
    const wingR = [4.5, 7.5, 10.5][p.wing];
    const mw = [34, 50, 68][p.mouth];
    const lipT = [3.5, 6.5, 10.5][p.lip];
    const yMouth = yTip + low * [0.31, 0.39, 0.47][p.philtrum];
    const yF = y0 + up * 0.5, yC = yEye + 20, yJ = yMouth + 2;
    const pts = [
      [0, yTop], [s.f * 0.72 * s.top, yTop + 26], [s.f, yF], [s.c, yC], [s.j, yJ], [s.ch, yChin - 10], [0, yChin],
    ];
    const hw = (y) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        if (y >= a[1] && y <= b[1]) return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1] || 1);
      }
      return 0;
    };
    const earLen = 58;
    const earTop = yBrow + [22, 4, -18][p.earH + 1];
    const earMid = earTop + earLen / 2;
    const earX = hw(earMid) + 5;
    const eyeOuter = ex + eyeW / 2;
    const browIn = [10, 19, 29][p.gap];
    const browOut = eyeOuter + [-13, 2, 15][p.browLen];
    const g = {
      p, s, T, up, mid, low, y0, yTop, yBrow, yTip, yChin, yEye, eyeW, eyeH, ex, tipR, wingR, mw, lipT, yMouth,
      yF, yC, yJ, pts, hw, earLen, earTop, earMid, earX, eyeOuter, browIn, browOut, H: Math.ceil(yChin + 22),
    };
    // 부위 기준점. vL = 보는 사람 기준 왼쪽(= 상대의 오른쪽), vR = 보는 사람 기준 오른쪽(= 상대의 왼쪽)
    const side = (dx, y) => ({ vL: [CX - dx, y], vR: [CX + dx, y] });
    g.A = {
      cheonjung: [CX, y0 + 12],
      jungjeong: [CX, y0 + up * 0.56],
      indang: [CX, yBrow + 2],
      sangeun: [CX, yEye + 2],
      nyeonsu: [CX, (yEye + yTip - tipR) / 2 + 4],
      jundu: [CX, yTip - tipR],
      injung: [CX, (yTip + yMouth - lipT) / 2 + 1],
      mouth: [CX, yMouth],
      seungjang: [CX, yMouth + lipT * 1.2 + 10],
      jigak: [CX, yChin - 13],
      brow: side((browIn + browOut) / 2, yBrow),
      eye: side(ex, yEye),
      under: side(ex, yEye + eyeH * 0.5 + 10),
      tail: side(eyeOuter + 13, yEye - 1),
      cheonchang: side(Math.min(browOut + 2, hw(yBrow - 20) - 12), yBrow - 20),
      yeokma: side(hw(y0 + up * 0.3) - 15, y0 + up * 0.3),
      ilwol: side(27, y0 + up * 0.3),
      cheek: side(Math.max(s.c - 28, ex + 12), yC + 8),
      jaw: side(Math.max(s.ch * 0.95, 26), yChin - 27),
      ear: side(earX + 7, earMid),
      wing: side(tipR + wingR * 0.45, yTip - wingR - 1),
    };
    return g;
  }

  function spline(points, k) {
    const n = points.length;
    let d = `M${r1(points[0][0])},${r1(points[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = points[(i - 1 + n) % n], p1 = points[i], p2 = points[(i + 1) % n], p3 = points[(i + 2) % n];
      const c1 = [p1[0] + ((p2[0] - p0[0]) * k) / 6, p1[1] + ((p2[1] - p0[1]) * k) / 6];
      const c2 = [p2[0] - ((p3[0] - p1[0]) * k) / 6, p2[1] - ((p3[1] - p1[1]) * k) / 6];
      d += `C${r1(c1[0])},${r1(c1[1])} ${r1(c2[0])},${r1(c2[1])} ${r1(p2[0])},${r1(p2[1])}`;
    }
    return d + 'Z';
  }

  function headPath(g) {
    const right = g.pts.map(([x, y]) => [CX + x, y]);
    const left = g.pts.slice(1, -1).reverse().map(([x, y]) => [CX - x, y]);
    return spline(right.concat(left), g.s.tens);
  }

  function browShape(g, sign) {
    const p = g.p, len = g.browOut - g.browIn;
    const T = [2.6, 4.4, 6.6][p.browThick];
    const cy = (t) => {
      if (p.brow === 'sinwol') return -13 * Math.sin(Math.PI * t) + 3 * t; // 초승달: 둥글게 휜다
      if (p.brow === 'geom') return 7 - 19 * t;                             // 칼: 곧게 치솟는다
      if (p.brow === 'pal') return -7 + 19 * t;                             // 八자: 꼬리가 처진다
      return 0;                                                             // 一자: 곧다
    };
    const up = [], dn = [];
    const N = 14;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const x = CX + sign * (g.browIn + len * t);
      const y = g.yBrow + cy(t);
      let h = T * (1 - 0.8 * t * t);
      if (p.brow === 'pal') h = T * (0.9 - 0.45 * t);       // 꼬리가 흩어지듯 얇게
      if (i === 0) h *= 0.7;
      up.push(`${r1(x)},${r1(y - h)}`);
      dn.unshift(`${r1(x)},${r1(y + h)}`);
    }
    const op = p.brow === 'pal' ? 0.82 : 1;
    return `<polygon points="${up.concat(dn).join(' ')}" fill="${C.hair}" opacity="${op}" stroke="${C.hair}" stroke-width="1" stroke-linejoin="round"/>`;
  }

  let uid = 0;
  function eyeShape(g, sign) {
    const p = g.p, w = g.eyeW, h = g.eyeH, id = 'e' + ++uid;
    const ang = -sign * p.eyeTilt * 12;
    const d = `M${-w / 2},0Q0,${r1(-h * 1.25)} ${w / 2},0Q0,${r1(h * 0.95)} ${-w / 2},0Z`;
    const ir = Math.min(8.2, h * 0.62 + 1.5);
    return `<g transform="translate(${r1(CX + sign * g.ex)},${r1(g.yEye)}) rotate(${ang})">
      <clipPath id="${id}"><path d="${d}"/></clipPath>
      <path d="${d}" fill="${C.white}"/>
      <g clip-path="url(#${id})"><circle cx="0" cy="${r1(-h * 0.08)}" r="${r1(ir)}" fill="#4a3528"/><circle cx="0" cy="${r1(-h * 0.08)}" r="${r1(ir * 0.45)}" fill="#17110d"/><circle cx="${r1(ir * 0.35)}" cy="${r1(-h * 0.08 - ir * 0.35)}" r="1.4" fill="#fff" opacity=".85"/></g>
      <path d="M${-w / 2},0Q0,${r1(-h * 1.25)} ${w / 2},0" fill="none" stroke="${C.line}" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M${w / 2},0Q0,${r1(h * 0.95)} ${-w / 2},0" fill="none" stroke="${C.line}" stroke-width="1" opacity=".7"/>
    </g>`;
  }

  function nose(g) {
    const p = g.p, R = g.tipR, W = g.wingR;
    const lift = p.nostril ? 4 : 0;               // 들린 코는 코끝이 위로 올라가 구멍이 보인다
    const cy = g.yTip - R - lift;
    let o = '';
    o += `<path d="M${CX - 5},${r1(g.yEye + 4)}L${r1(CX - R * 0.5)},${r1(cy - R * 0.7)}M${CX + 5},${r1(g.yEye + 4)}L${r1(CX + R * 0.5)},${r1(cy - R * 0.7)}" stroke="${C.line}" stroke-width="1.1" opacity=".33" fill="none" stroke-linecap="round"/>`;
    o += `<circle cx="${CX}" cy="${r1(cy)}" r="${R}" fill="${C.skin}"/>`;
    o += `<path d="M${r1(CX - R)},${r1(cy)}A${R},${R} 0 0 0 ${r1(CX + R)},${r1(cy)}" fill="none" stroke="${C.line}" stroke-width="1.9" stroke-linecap="round"/>`;
    for (const sg of [-1, 1]) {
      const wx = CX + sg * (R + W * 0.45), wy = g.yTip - W - 1 - lift * 0.4;
      o += `<path d="M${r1(wx)},${r1(wy - W)}A${W},${W} 0 0 ${sg < 0 ? 0 : 1} ${r1(wx)},${r1(wy + W)}" fill="none" stroke="${C.line}" stroke-width="1.7" stroke-linecap="round"/>`;
      if (p.nostril) o += `<ellipse cx="${r1(CX + sg * R * 0.58)}" cy="${r1(g.yTip - 2.6)}" rx="${r1(Math.max(3.4, R * 0.36))}" ry="${r1(Math.max(2.6, R * 0.27))}" fill="#2a1d17"/>`;
      else o += `<path d="M${r1(CX + sg * R * 0.3)},${r1(g.yTip + 1.5)}q${sg * R * 0.35},2.4 ${sg * R * 0.7},0" fill="none" stroke="${C.line}" stroke-width="1" opacity=".35"/>`;
    }
    return o;
  }

  function mouth(g) {
    const p = g.p, w = g.mw, t = g.lipT, y = g.yMouth;
    const cy = -p.corner * 7;                     // 입꼬리: 위(+1)면 올라가고 아래(-1)면 처진다
    const k = p.corner * 6 + 1;
    const L = -w / 2, R = w / 2;
    const upper = `M${L},${cy}C${L / 2},${r1(cy * 0.4 - t - 2)} -6,${r1(-t - 2 + k * 0.3)} 0,${r1(-t + 1.5 + k * 0.3)}C6,${r1(-t - 2 + k * 0.3)} ${R / 2},${r1(cy * 0.4 - t - 2)} ${R},${cy}Q0,${k} ${L},${cy}Z`;
    const lower = `M${L},${cy}Q0,${k} ${R},${cy}Q0,${r1(k + t * 2.5)} ${L},${cy}Z`;
    return `<g transform="translate(${CX},${r1(y)})">
      <path d="${lower}" fill="${C.lip}" opacity=".92"/><path d="${upper}" fill="${C.lip}"/>
      <path d="M${L},${cy}Q0,${k} ${R},${cy}" fill="none" stroke="#6f3930" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M${L - 3},${r1(cy - p.corner * 2.5)}L${L},${cy}M${R + 3},${r1(cy - p.corner * 2.5)}L${R},${cy}" stroke="#6f3930" stroke-width="1.6" stroke-linecap="round"/>
    </g>`;
  }

  function ears(g) {
    const p = g.p;
    let o = '';
    for (const sg of [-1, 1]) {
      const x = CX + sg * g.earX, ry = g.earLen / 2;
      const lr = [5, 9, 14][p.lobe];
      // 귓바퀴와 귓불을 한 덩어리로: 테두리를 먼저 긋고 그 위에 색을 덮는다
      const el = `cx="${r1(x + sg * 5)}" cy="${r1(g.earMid - 3)}" rx="13" ry="${ry - 2}"`;
      const lb = `cx="${r1(x + sg * (4 + lr * 0.2))}" cy="${r1(g.earMid + 17 + lr * 0.45)}" r="${lr}"`;
      o += `<ellipse ${el} fill="none" stroke="${C.line}" stroke-width="3.2"/><circle ${lb} fill="none" stroke="${C.line}" stroke-width="3.2"/>`;
      o += `<ellipse ${el} fill="${C.skinDeep}"/><circle ${lb} fill="${C.skinDeep}"/>`;
      o += `<path d="M${r1(x + sg * 9)},${r1(g.earMid - 16)}q${sg * 5},10 ${-sg * 1},22" fill="none" stroke="${C.line}" stroke-width="1" opacity=".4"/>`;
    }
    return o;
  }

  function draw(input) {
    const g = geom(input), p = g.p, id = 'h' + ++uid;
    const hp = headPath(g);
    const hs = g.y0 + 26;
    let o = ears(g);
    o += `<clipPath id="${id}"><path d="${hp}"/></clipPath>`;
    o += `<path d="${hp}" fill="${C.skin}"/>`;
    o += `<path clip-path="url(#${id})" d="M0,0H300V${hs}Q${CX},${g.y0 - 26} 0,${hs}Z" fill="${C.hair}"/>`;
    o += `<path d="${hp}" fill="none" stroke="${C.line}" stroke-width="2"/>`;
    if (p.cheek) {
      for (const sg of [-1, 1]) {
        const [x, y] = g.A.cheek[sg < 0 ? 'vL' : 'vR'];
        o += `<ellipse cx="${r1(x)}" cy="${r1(y - 4)}" rx="16" ry="10" fill="#fff" opacity=".3"/>`;
        o += `<path d="M${r1(x - sg * 12)},${r1(y + 9)}q${sg * 14},7 ${sg * 26},-5" fill="none" stroke="${C.line}" stroke-width="1.3" opacity=".5" stroke-linecap="round"/>`;
      }
    }
    o += browShape(g, -1) + browShape(g, 1) + eyeShape(g, -1) + eyeShape(g, 1) + nose(g);
    const pt = g.yTip + 4, pb = g.yMouth - g.lipT - 3;
    if (pb - pt > 3) o += `<path d="M${CX - 3.5},${r1(pt)}L${CX - 5.5},${r1(pb)}M${CX + 3.5},${r1(pt)}L${CX + 5.5},${r1(pb)}" stroke="${C.line}" stroke-width="1.2" opacity=".42" stroke-linecap="round"/>`;
    o += mouth(g);
    return { g, inner: o };
  }

  // extra: 얼굴 위에 덧그릴 SVG(구역 표시 등). cls: svg에 붙일 클래스
  function svg(input, extra, cls) {
    const { g, inner } = draw(input);
    const ex = typeof extra === 'function' ? extra(g) : extra || '';
    return `<svg class="face ${cls || ''}" viewBox="0 0 300 ${g.H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="얼굴 그림">${inner}${ex}</svg>`;
  }

  window.Face = { geom, svg, DEF, SHAPES, CX };
})();
