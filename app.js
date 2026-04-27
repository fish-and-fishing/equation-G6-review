const $ = (id) => document.getElementById(id);

const STORAGE_KEY = "eq_practice_v1";

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[randInt(0, arr.length - 1)];

const gcd = (a, b) => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
};

const normRat = (n, d) => {
  if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
  let nn = Math.trunc(n);
  let dd = Math.trunc(d);
  if (dd < 0) {
    nn = -nn;
    dd = -dd;
  }
  const g = gcd(nn, dd);
  return { n: nn / g, d: dd / g };
};

const ratAdd = (a, b) => normRat(a.n * b.d + b.n * a.d, a.d * b.d);
const ratSub = (a, b) => normRat(a.n * b.d - b.n * a.d, a.d * b.d);
const ratMul = (a, b) => normRat(a.n * b.n, a.d * b.d);
const ratDiv = (a, b) => normRat(a.n * b.d, a.d * b.n);

const ratToText = (r) => (r.d === 1 ? String(r.n) : `${r.n}/${r.d}`);
const ratToNumber = (r) => r.n / r.d;
const ratToHtml = (r) => {
  if (r.d === 1) return String(r.n);
  const sign = r.n < 0 ? "-" : "";
  const nn = Math.abs(r.n);
  return `${sign}<span class="frac"><span class="top">${nn}</span><span class="bar"></span><span class="bottom">${r.d}</span></span>`;
};
const fracHtml = (top, bottom) =>
  `<span class="frac"><span class="top">${top}</span><span class="bar"></span><span class="bottom">${bottom}</span></span>`;

const parseRational = (raw) => {
  const s0 = String(raw ?? "").trim();
  if (!s0) return null;
  const s = s0.replaceAll("，", ".").replaceAll(" ", "");

  const fracMatch = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(s);
  if (fracMatch) {
    const n = Number(fracMatch[1]);
    const d = Number(fracMatch[2]);
    if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
    return normRat(n, d);
  }

  const num = Number(s);
  if (!Number.isFinite(num)) return null;
  if (Number.isInteger(num)) return normRat(num, 1);

  const parts = s.split(".");
  if (parts.length !== 2) return null;
  const sign = parts[0].startsWith("-") ? -1 : 1;
  const intPart = Number(parts[0] || "0");
  const fracPart = parts[1];
  if (!/^\d+$/.test(fracPart)) return null;
  const scale = 10 ** fracPart.length;
  const absInt = Math.abs(intPart);
  const n = sign * (absInt * scale + Number(fracPart));
  return normRat(n, scale);
};

const equalRat = (a, b) => a.n === b.n && a.d === b.d;

const formatEquation = (s) => s.replaceAll("*", "×").replaceAll("/", "÷");

const buildProblem = ({ title, text, answer, hints, solutionLines }) => ({
  title,
  text,
  answer,
  hints,
  solutionLines,
});

const genLevel1 = () => {
  const type = pick(["stickers", "money", "price", "share"]);
  if (type === "stickers") {
    const x = randInt(35, 90);
    const a = randInt(10, 30);
    const b = x - a;
    return buildProblem({
      title: "应用题：求原来数量",
      text: `小明原来有一些贴纸，送给同学 ${a} 张后还剩 ${b} 张。原来有多少张？`,
      answer: normRat(x, 1),
      hints: [`设原来有 x 张`, `列方程：x - ${a} = ${b}`],
      solutionLines: [
        `设原来有 x 张`,
        `列方程：x - ${a} = ${b}`,
        `两边同时加 ${a}：x = ${b} + ${a}`,
        `x = ${x}`,
        `答：原来有 ${x} 张。`,
      ],
    });
  }
  if (type === "money") {
    const x = randInt(10, 80);
    const a = randInt(5, 35);
    const b = x + a;
    return buildProblem({
      title: "应用题：求原来钱数",
      text: `小华原来有一些钱，妈妈又给了 ${a} 元，现在共有 ${b} 元。原来有多少元？`,
      answer: normRat(x, 1),
      hints: [`设原来有 x 元`, `列方程：x + ${a} = ${b}`],
      solutionLines: [
        `设原来有 x 元`,
        `列方程：x + ${a} = ${b}`,
        `两边同时减 ${a}：x = ${b} - ${a}`,
        `x = ${x}`,
        `答：原来有 ${x} 元。`,
      ],
    });
  }
  if (type === "price") {
    const a = randInt(2, 9);
    const x = randInt(3, 25);
    const c = a * x;
    return buildProblem({
      title: "应用题：单价×数量",
      text: `每支铅笔 ${a} 元，买了 x 支共花了 ${c} 元。买了多少支？`,
      answer: normRat(x, 1),
      hints: [`设买了 x 支`, `列方程：${a}×x = ${c}`],
      solutionLines: [
        `设买了 x 支`,
        `列方程：${a}×x = ${c}`,
        `两边同时÷${a}：x = ${c} ÷ ${a}`,
        `x = ${x}`,
        `答：买了 ${x} 支。`,
      ],
    });
  }
  const m = randInt(3, 8);
  const each = randInt(4, 12);
  const x = m * each;
  return buildProblem({
    title: "应用题：平均分",
    text: `把一些糖平均分给 ${m} 个同学，每人 ${each} 颗。一共有多少颗？`,
    answer: normRat(x, 1),
    hints: [`设一共有 x 颗`, `列方程：x ÷ ${m} = ${each}`],
    solutionLines: [
      `设一共有 x 颗`,
      `列方程：x ÷ ${m} = ${each}`,
      `两边同时×${m}：x = ${each}×${m}`,
      `x = ${x}`,
      `答：一共有 ${x} 颗。`,
    ],
  });
};

const genLevel2 = () => {
  const type = pick(["shopping", "gift", "takeThenShare"]);
  if (type === "shopping") {
    const a = randInt(2, 9);
    const x = randInt(3, 25);
    const b = randInt(5, 35);
    const c = a * x + b;
    return buildProblem({
      title: "应用题：两步建模（合并花费）",
      text: `买了 x 支笔，每支 ${a} 元；另外买了一个本子 ${b} 元，共花了 ${c} 元。买了多少支笔？`,
      answer: normRat(x, 1),
      hints: [`设买了 x 支`, `列方程：${a}×x + ${b} = ${c}`, `先移项，再÷${a}`],
      solutionLines: [
        `设买了 x 支`,
        `列方程：${a}×x + ${b} = ${c}`,
        `两边同时减 ${b}：${a}×x = ${c - b}`,
        `两边同时÷${a}：x = ${(c - b)} ÷ ${a}`,
        `x = ${x}`,
        `答：买了 ${x} 支。`,
      ],
    });
  }
  if (type === "gift") {
    const per = randInt(6, 16);
    const x = randInt(3, 18);
    const gift = randInt(2, 6);
    const total = per * (x + gift);
    return buildProblem({
      title: "应用题：括号建模（买＋赠）",
      text: `每盒彩笔 ${per} 支，买了 x 盒，又赠送 ${gift} 盒，一共有 ${total} 支。买了多少盒？`,
      answer: normRat(x, 1),
      hints: [`设买了 x 盒`, `列方程：${per}×(x + ${gift}) = ${total}`, `先÷${per}，再减 ${gift}`],
      solutionLines: [
        `设买了 x 盒`,
        `列方程：${per}×(x + ${gift}) = ${total}`,
        `两边同时÷${per}：x + ${gift} = ${total} ÷ ${per}`,
        `x + ${gift} = ${(total / per)}`,
        `两边同时减 ${gift}：x = ${(total / per)} - ${gift}`,
        `x = ${x}`,
        `答：买了 ${x} 盒。`,
      ],
    });
  }
  const take = randInt(5, 25);
  const m = randInt(2, 6);
  const each = randInt(4, 12);
  const x = take + m * each;
  return buildProblem({
    title: "应用题：两步建模（先取走再平均分）",
    text: `有一些铅笔，先拿走 ${take} 支，再平均分给 ${m} 个同学，每人 ${each} 支。原来有多少支？`,
    answer: normRat(x, 1),
    hints: [`设原来有 x 支`, `列方程：(x - ${take}) ÷ ${m} = ${each}`],
    solutionLines: [
      `设原来有 x 支`,
      `列方程：(x - ${take}) ÷ ${m} = ${each}`,
      `两边同时×${m}：x - ${take} = ${each}×${m}`,
      `x - ${take} = ${each * m}`,
      `两边同时加 ${take}：x = ${each * m} + ${take}`,
      `x = ${x}`,
      `答：原来有 ${x} 支。`,
    ],
  });
};

const genLevel3 = () => {
  const type = pick(["mix", "scale", "speed"]);
  if (type === "mix") {
    const a = randInt(2, 5);
    const b = randInt(3, 7);
    const k = randInt(2, 10);
    const water = b * k;
    const juice = a * k;
    return buildProblem({
      title: "应用题：按比配制",
      text: `调果汁时，果汁∶水 = ${a}∶${b}。已知水有 ${water} 杯，果汁有多少杯？`,
      answer: normRat(juice, 1),
      hints: [`设果汁为 x 杯`, `列比例：x∶${water} = ${a}∶${b}`],
      solutionLines: [
        `设果汁为 x 杯`,
        `列比例：x∶${water} = ${a}∶${b}`,
        `把比写成分数：${fracHtml("x", water)} = ${fracHtml(a, b)}`,
        `由比例性质：x = ${water}·${a} ÷ ${b}`,
        `x = ${juice}`,
        `答：果汁有 ${juice} 杯。`,
      ],
    });
  }
  if (type === "scale") {
    const n = pick([10, 20, 25, 50]);
    const draw = randInt(3, 15);
    const real = draw * n;
    return buildProblem({
      title: "应用题：比例尺建模",
      text: `图上长度∶实际长度 = 1∶${n}。图上量得 ${draw} cm，实际长度是多少 cm？`,
      answer: normRat(real, 1),
      hints: [`设实际长度为 x cm`, `列比例：${draw}∶x = 1∶${n}`],
      solutionLines: [
        `设实际长度为 x cm`,
        `列比例：${draw}∶x = 1∶${n}`,
        `把比写成分数：${fracHtml(draw, "x")} = ${fracHtml(1, n)}`,
        `x = ${draw}·${n}`,
        `x = ${real}`,
        `答：实际长度是 ${real} cm。`,
      ],
    });
  }
  const a = randInt(2, 6);
  const b = randInt(3, 8);
  const k = randInt(4, 15);
  const v1 = a * k;
  const v2 = b * k;
  return buildProblem({
    title: "应用题：速度按比关系",
    text: `甲乙两车速度之比是 ${a}∶${b}。已知甲车速度是 ${v1} km/h，乙车速度是多少 km/h？`,
    answer: normRat(v2, 1),
    hints: [`设乙车速度为 x`, `列比例：${v1}∶x = ${a}∶${b}`],
    solutionLines: [
      `设乙车速度为 x km/h`,
      `列比例：${v1}∶x = ${a}∶${b}`,
      `把比写成分数：${fracHtml(v1, "x")} = ${fracHtml(a, b)}`,
      `x = ${v1}·${b} ÷ ${a}`,
      `x = ${v2}`,
      `答：乙车速度是 ${v2} km/h。`,
    ],
  });
};

const genLevel4 = () => {
  const type = pick(["oneThird", "halfPlus", "ratioSum"]);
  if (type === "oneThird") {
    const b = randInt(4, 14);
    const ans = normRat(3 * b, 2);
    return buildProblem({
      title: "综合：分数关系建模",
      text: `一个数减去 ${b} 后等于它的 ⅓。这个数是多少？`,
      answer: ans,
      hints: [`设这个数为 x`, `列方程：x - ${b} = ⅓x`, `两边同时×3`],
      solutionLines: [
        `设这个数为 x`,
        `列方程：x - ${b} = ⅓x`,
        `两边同时×3：3x - ${3 * b} = x`,
        `两边同时减 x：2x = ${3 * b}`,
        `两边同时÷2：x = ${ratToHtml(ans)}`,
        `答：这个数是 ${ratToHtml(ans)}。`,
      ],
    });
  }
  if (type === "halfPlus") {
    const x = 2 * randInt(10, 40);
    const b = randInt(3, 18);
    const c = x / 2 + b;
    return buildProblem({
      title: "综合：含 ½ 的方程建模",
      text: `一个数的一半再加 ${b} 等于 ${c}。这个数是多少？`,
      answer: normRat(x, 1),
      hints: [`设这个数为 x`, `列方程：½x + ${b} = ${c}`, `两边同时×2`],
      solutionLines: [
        `设这个数为 x`,
        `列方程：½x + ${b} = ${c}`,
        `两边同时减 ${b}：½x = ${c - b}`,
        `两边同时×2：x = ${(c - b)}×2`,
        `x = ${x}`,
        `答：这个数是 ${x}。`,
      ],
    });
  }
  const a = randInt(2, 6);
  const b = randInt(3, 8);
  const k = randInt(4, 12);
  const sum = (a + b) * k;
  const jia = a * k;
  return buildProblem({
    title: "综合：比与和建模",
    text: `甲乙两数的比是 ${a}∶${b}，两数的和是 ${sum}。甲是多少？`,
    answer: normRat(jia, 1),
    hints: [`设甲 = ${a}·t，乙 = ${b}·t`, `列方程：(${a}+${b})·t = ${sum}`],
    solutionLines: [
      `设甲 = ${a}·t，乙 = ${b}·t`,
      `则甲 + 乙 = (${a}+${b})·t`,
      `列方程：(${a}+${b})·t = ${sum}`,
      `t = ${sum} ÷ (${a}+${b}) = ${k}`,
      `甲 = ${a}·t = ${a}·${k} = ${jia}`,
      `答：甲是 ${jia}。`,
    ],
  });
};

const genLevel5 = () => {
  const type = pick(["catchUp", "workRate", "mixture", "age", "fraction", "profit", "train", "cow", "meeting"]);

  if (type === "meeting") {
    const v1 = randInt(40, 60);
    const v2 = randInt(30, 50);
    const t = randInt(2, 5);
    const s = (v1 + v2) * t;
    return buildProblem({
      title: "AMC8：相遇问题",
      text: `甲乙两车分别从相距 ${s} km 的 A、B 两地同时出发，相向而行。已知甲车速度为 ${v1} km/h，乙车速度为 ${v2} km/h。两车经过几小时相遇？`,
      answer: normRat(t, 1),
      hints: [
        `设经过 x 小时两车相遇`,
        `相遇时，两车走的总路程 = A、B两地的距离`,
        `列方程：${v1}·x + ${v2}·x = ${s}`
      ],
      solutionLines: [
        `设经过 x 小时相遇`,
        `列方程：${v1}·x + ${v2}·x = ${s}`,
        `合并同类项：(${v1} + ${v2})·x = ${s}`,
        `${v1 + v2}·x = ${s}`,
        `x = ${s} ÷ ${v1 + v2}`,
        `x = ${t}`,
        `答：两车经过 ${t} 小时相遇。`
      ],
    });
  }

  if (type === "profit") {
    const cost = randInt(50, 200) * 10;
    const rate1 = pick([20, 30, 40]);
    const price = cost * (1 + rate1 / 100);
    const discount = pick([8, 9]);
    const sellPrice = price * (discount / 10);
    const profit = sellPrice - cost;
    return buildProblem({
      title: "AMC8：利润问题",
      text: `一件商品按进价提高 ${rate1}% 标价，然后打 ${discount} 折出售，结果仍可获利 ${profit} 元。这件商品的进价是多少元？`,
      answer: normRat(cost, 1),
      hints: [
        `设这件商品的进价为 x 元`,
        `标价为：x·(1 + ${rate1}%)`,
        `售价为：标价·${discount / 10}`,
        `列方程：x·(1 + ${rate1}%)·${discount / 10} - x = ${profit}`
      ],
      solutionLines: [
        `设进价为 x 元`,
        `标价：(1 + ${rate1}%)·x = ${1 + rate1 / 100}·x`,
        `售价：${1 + rate1 / 100}·x·${discount / 10} = ${(1 + rate1 / 100) * (discount / 10)}·x`,
        `列方程：${(1 + rate1 / 100) * (discount / 10)}·x - x = ${profit}`,
        `${((1 + rate1 / 100) * (discount / 10) - 1).toFixed(2)}·x = ${profit}`,
        `x = ${profit} ÷ ${((1 + rate1 / 100) * (discount / 10) - 1).toFixed(2)}`,
        `x = ${cost}`,
        `答：这件商品的进价是 ${cost} 元。`
      ],
    });
  }

  if (type === "train") {
    const L = randInt(10, 30) * 10;
    const v = randInt(15, 25);
    const t = randInt(20, 40);
    const bridge = v * t - L;
    return buildProblem({
      title: "AMC8：火车过桥",
      text: `一列火车长 ${L} 米，以 ${v} m/s 的速度通过一座大桥。从车头驶上桥到车尾离开桥共用了 ${t} 秒。这座桥长多少米？`,
      answer: normRat(bridge, 1),
      hints: [
        `设桥长为 x 米`,
        `火车过桥走过的总距离 = 桥长 + 火车长度`,
        `列方程：x + ${L} = ${v}·${t}`
      ],
      solutionLines: [
        `设桥长为 x 米`,
        `火车完全过桥的总路程是 (x + ${L}) 米`,
        `列方程：x + ${L} = ${v}·${t}`,
        `x + ${L} = ${v * t}`,
        `x = ${v * t} - ${L}`,
        `x = ${bridge}`,
        `答：这座桥长 ${bridge} 米。`
      ],
    });
  }

  if (type === "cow") {
    const n1 = randInt(15, 25);
    const d1 = randInt(10, 20);
    const n2 = n1 - randInt(3, 8);
    const d2 = randInt(25, 40);
    const y = (n1 * d1 - n2 * d2) / (d1 - d2);
    const x = n1 * d1 - y * d1;
    const d3 = randInt(5, 9);
    const n3 = (x + y * d3) / d3;
    if (Number.isInteger(y) && Number.isInteger(x) && Number.isInteger(n3) && y > 0 && x > 0) {
      return buildProblem({
        title: "AMC8：牛吃草问题",
        text: `牧场上有一片青草，草每天都在匀速生长。这片草可供 ${n1} 头牛吃 ${d1} 天，或可供 ${n2} 头牛吃 ${d2} 天。如果要让这片草 ${d3} 天吃完，需要多少头牛？`,
        answer: normRat(n3, 1),
        hints: [
          `设每头牛每天吃 1 份草，草每天生长 y 份，原有草量为 x 份`,
          `由条件可列方程组：x = (${n1} - y)·${d1} 和 x = (${n2} - y)·${d2}`,
          `解出原有草量 x 和每天生长量 y`,
          `设需要 N 头牛吃 ${d3} 天，列方程：x = (N - y)·${d3}`
        ],
        solutionLines: [
          `设每头牛每天吃 1 份草，每天生长 y 份，原有草量为 x 份`,
          `x = (${n1} - y)·${d1} = ${n1 * d1} - ${d1}y`,
          `x = (${n2} - y)·${d2} = ${n2 * d2} - ${d2}y`,
          `所以 ${n1 * d1} - ${d1}y = ${n2 * d2} - ${d2}y`,
          `${d2 - d1}y = ${n2 * d2 - n1 * d1}`,
          `y = ${y}`,
          `原有草量 x = ${n1 * d1} - ${d1}·${y} = ${x}`,
          `设需要 N 头牛，列方程：${x} = (N - ${y})·${d3}`,
          `N - ${y} = ${x / d3}`,
          `N = ${n3}`,
          `答：需要 ${n3} 头牛。`
        ],
      });
    }
  }

  if (type === "catchUp") {
    const v1 = randInt(40, 60);
    const diff = randInt(10, 30);
    const v2 = v1 + diff;
    const t = randInt(1, 4);
    const ans = normRat(v1 * t, diff);
    return buildProblem({
      title: "追及问题",
      text: `甲车以 ${v1} km/h 的速度从 A 地出发，${t} 小时后，乙车以 ${v2} km/h 的速度从 A 地沿同路线追赶甲车。乙车出发后几小时能追上甲车？`,
      answer: ans,
      hints: [
        `设乙车出发后 x 小时追上甲车`,
        `追上时，两车走的总路程相等`,
        `甲走的时间是 (x + ${t}) 小时，乙走的时间是 x 小时`,
        `列方程：${v2}·x = ${v1}·(x + ${t})`
      ],
      solutionLines: [
        `设乙车出发后 x 小时追上甲车`,
        `列方程：${v2}·x = ${v1}·(x + ${t})`,
        `展开括号：${v2}·x = ${v1}·x + ${v1 * t}`,
        `移项：(${v2} - ${v1})·x = ${v1 * t}`,
        `${diff}·x = ${v1 * t}`,
        `x = ${ratToHtml(ans)}`,
        `答：乙车需要 ${ratToHtml(ans)} 小时追上甲车。`
      ],
    });
  }

  if (type === "workRate") {
    const a = randInt(10, 20);
    const b = randInt(15, 30);
    const c = randInt(2, 5);
    const ans = normRat((a - c) * b, a + b);
    return buildProblem({
      title: "工程问题",
      text: `完成一项工程，甲单独做需要 ${a} 天，乙单独做需要 ${b} 天。现在甲先单独做了 ${c} 天，剩下的工程由甲乙两人合作完成，还需要多少天？`,
      answer: ans,
      hints: [
        `把总工程量看作 1`,
        `甲的工作效率是 ${fracHtml(1, a)}，乙的工作效率是 ${fracHtml(1, b)}`,
        `甲先做了 ${c} 天，完成了 ${fracHtml(c, a)}`,
        `设剩下的需要合作 x 天，列方程：x·(${fracHtml(1, a)} + ${fracHtml(1, b)}) = 1 - ${fracHtml(c, a)}`
      ],
      solutionLines: [
        `把总工程量看作 1`,
        `设还需要合作 x 天完成`,
        `甲乙合作的效率和：${fracHtml(1, a)} + ${fracHtml(1, b)} = ${fracHtml(a+b, a*b)}`,
        `剩下未完成的工程量：1 - ${fracHtml(c, a)} = ${fracHtml(a-c, a)}`,
        `列方程：x·${fracHtml(a+b, a*b)} = ${fracHtml(a-c, a)}`,
        `x = ${fracHtml(a-c, a)} ÷ ${fracHtml(a+b, a*b)}`,
        `x = ${ratToHtml(ans)}`,
        `答：还需要 ${ratToHtml(ans)} 天。`
      ],
    });
  }

  if (type === "mixture") {
    const a = pick([10, 15, 20]);
    const c = a + pick([5, 10, 15]);
    const b = c + pick([10, 15, 20, 25]);
    const m = pick([100, 200, 300, 400]);
    const ans = normRat(m * (c - a), b - c);
    return buildProblem({
      title: "浓度问题",
      text: `现有浓度为 ${a}% 的盐水 ${m} 克。需要加入多少克浓度为 ${b}% 的盐水，才能混合成浓度为 ${c}% 的盐水？`,
      answer: ans,
      hints: [
        `设需要加入 x 克 ${b}% 的盐水`,
        `混合前两种盐水中的纯盐质量之和 = 混合后总盐水中的纯盐质量`,
        `列方程：${a}%·${m} + ${b}%·x = ${c}%·(${m} + x)`
      ],
      solutionLines: [
        `设需要加入 x 克 ${b}% 的盐水`,
        `列方程：${a}%·${m} + ${b}%·x = ${c}%·(${m} + x)`,
        `两边同时乘 100 去掉百分号：${a}·${m} + ${b}·x = ${c}·(${m} + x)`,
        `${a * m} + ${b}·x = ${c * m} + ${c}·x`,
        `移项：(${b} - ${c})·x = ${c * m} - ${a * m}`,
        `${b - c}·x = ${m * (c - a)}`,
        `x = ${ratToHtml(ans)}`,
        `答：需要加入 ${ratToHtml(ans)} 克。`
      ],
    });
  }

  if (type === "age") {
    const k = randInt(2, 4);
    const B = randInt(5, 12);
    const x = randInt(2, 10);
    const A = k * (B + x) - x;
    return buildProblem({
      title: "年龄问题",
      text: `今年父亲 ${A} 岁，儿子 ${B} 岁。几年后父亲的年龄正好是儿子的 ${k} 倍？`,
      answer: normRat(x, 1),
      hints: [
        `设 x 年后父亲的年龄是儿子的 ${k} 倍`,
        `x 年后，父亲 ${A} + x 岁，儿子 ${B} + x 岁`,
        `列方程：${A} + x = ${k}·(${B} + x)`
      ],
      solutionLines: [
        `设 x 年后父亲的年龄是儿子的 ${k} 倍`,
        `列方程：${A} + x = ${k}·(${B} + x)`,
        `展开括号：${A} + x = ${k * B} + ${k}·x`,
        `移项：${k}·x - x = ${A} - ${k * B}`,
        `${k - 1}·x = ${A - k * B}`,
        `x = ${x}`,
        `答：${x} 年后父亲的年龄是儿子的 ${k} 倍。`
      ],
    });
  }

  const a = randInt(3, 5);
  const b = randInt(2, 4);
  const k = randInt(2, 8);
  const total = a * b * k;
  const rem1 = total - total / a;
  const read2 = rem1 / b;
  const c = rem1 - read2;
  return buildProblem({
    title: "分数剩余问题",
    text: `小明看一本小说，第一天看了全书的 ${fracHtml(1, a)}，第二天看了剩下页数的 ${fracHtml(1, b)}，最后还剩 ${c} 页没看。这本小说一共有多少页？`,
    answer: normRat(total, 1),
    hints: [
      `设这本小说一共有 x 页`,
      `第一天看完后，还剩全书的 (1 - ${fracHtml(1, a)})`,
      `第二天看完后，还剩全书的 (1 - ${fracHtml(1, a)})·(1 - ${fracHtml(1, b)})`,
      `列方程：x·(1 - ${fracHtml(1, a)})·(1 - ${fracHtml(1, b)}) = ${c}`
    ],
    solutionLines: [
      `设这本小说一共有 x 页`,
      `第一天看完后剩余：x·(1 - ${fracHtml(1, a)}) = x·${fracHtml(a-1, a)}`,
      `第二天看完后剩余：x·${fracHtml(a-1, a)}·(1 - ${fracHtml(1, b)}) = x·${fracHtml(a-1, a)}·${fracHtml(b-1, b)}`,
      `列方程：x·${fracHtml(a-1, a)}·${fracHtml(b-1, b)} = ${c}`,
      `x·${fracHtml((a-1)*(b-1), a*b)} = ${c}`,
      `x = ${c} ÷ ${fracHtml((a-1)*(b-1), a*b)}`,
      `x = ${total}`,
      `答：这本小说一共有 ${total} 页。`
    ],
  });
};

const LEVELS = [
  {
    id: "L1",
    name: "一级：一句话建模",
    desc: "从题意设未知数，列出一步方程并求解。",
    tags: ["设 x", "列方程", "一步"],
    generator: genLevel1,
  },
  {
    id: "L2",
    name: "二级：两步建模",
    desc: "包含合并条件与括号（买＋赠、先取走再平均分等）。",
    tags: ["两步", "括号", "移项"],
    generator: genLevel2,
  },
  {
    id: "L3",
    name: "三级：比例建模",
    desc: "根据“按比关系/比例尺”等情境列比例并求解。",
    tags: ["比", "比例", "交叉相乘"],
    generator: genLevel3,
  },
  {
    id: "L4",
    name: "四级：综合建模",
    desc: "包含分数关系与“比＋和”等综合信息的建模题。",
    tags: ["⅓/½", "比与和", "综合"],
    generator: genLevel4,
  },
  {
    id: "L5",
    name: "挑战",
    desc: "难度相当于AMC8水平的应用题（追及、工程、浓度、年龄等），范围不限。",
    tags: ["AMC8", "高阶建模", "综合"],
    generator: genLevel5,
  },
];

const emptyStats = () => ({ done: 0, correct: 0, streak: 0, problemNo: 0 });

const loadStore = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { levels: {} };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { levels: {} };
    if (!parsed.levels || typeof parsed.levels !== "object") return { levels: {} };
    return parsed;
  } catch {
    return { levels: {} };
  }
};

const saveStore = (store) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
};

const getLevelStats = (levelId) => {
  const store = loadStore();
  const st = store.levels[levelId];
  if (!st) return emptyStats();
  return {
    done: Number(st.done || 0),
    correct: Number(st.correct || 0),
    streak: Number(st.streak || 0),
    problemNo: Number(st.problemNo || 0),
  };
};

const setLevelStats = (levelId, stats) => {
  const store = loadStore();
  store.levels[levelId] = { ...stats };
  saveStore(store);
};

let currentLevelId = null;
let currentProblem = null;
let hintIndex = 0;
let answered = false;

const renderLevelCards = () => {
  const grid = $("level-grid");
  grid.innerHTML = "";
  for (const lv of LEVELS) {
    const card = document.createElement("div");
    card.className = "card";

    const h = document.createElement("h3");
    h.className = "card-title";
    h.textContent = lv.name;

    const p = document.createElement("p");
    p.className = "card-desc";
    p.textContent = lv.desc;

    const meta = document.createElement("div");
    meta.className = "card-meta";
    for (const t of lv.tags) {
      const pill = document.createElement("span");
      pill.className = "pill";
      pill.textContent = t;
      meta.appendChild(pill);
    }

    const btn = document.createElement("button");
    btn.className = "btn btn-primary";
    btn.type = "button";
    btn.textContent = "开始练习";
    btn.addEventListener("click", () => startLevel(lv.id));

    card.appendChild(h);
    card.appendChild(p);
    card.appendChild(meta);
    card.appendChild(btn);

    grid.appendChild(card);
  }
};

const showHome = () => {
  $("view-home").classList.remove("hidden");
  $("view-practice").classList.add("hidden");
  currentLevelId = null;
  currentProblem = null;
};

const showPractice = () => {
  $("view-home").classList.add("hidden");
  $("view-practice").classList.remove("hidden");
};

const setText = (id, text) => {
  $(id).textContent = text;
};

const setHtml = (id, html) => {
  $(id).innerHTML = html;
};

const resetProblemUI = () => {
  $("answer-input").value = "";
  $("answer-input").focus();
  hintIndex = 0;
  answered = false;
  $("btn-next").disabled = true;
  $("feedback").classList.add("hidden");
  $("hints").classList.add("hidden");
  $("solution").classList.add("hidden");
  $("feedback").classList.remove("ok", "bad");
  setHtml("hints", "");
  setHtml("solution", "");
};

const renderStats = () => {
  if (!currentLevelId) return;
  const st = getLevelStats(currentLevelId);
  setText("stat-done", String(st.done));
  setText("stat-correct", String(st.correct));
  setText("stat-streak", String(st.streak));
};

const newProblem = () => {
  const lv = LEVELS.find((x) => x.id === currentLevelId);
  if (!lv) return;
  currentProblem = lv.generator();
  resetProblemUI();
  const st = getLevelStats(currentLevelId);
  st.problemNo += 1;
  setLevelStats(currentLevelId, st);
  renderStats();

  setText("badge-level", lv.name);
  setText("practice-title", currentProblem.title);
  setText("practice-desc", lv.desc);
  setText("problem-index", `第 ${st.problemNo} 题`);
  setHtml("problem-text", currentProblem.text);
};

const startLevel = (levelId) => {
  currentLevelId = levelId;
  showPractice();
  renderStats();
  newProblem();
};

const showFeedback = (ok, text, isHtml = false) => {
  const el = $("feedback");
  el.classList.remove("hidden");
  el.classList.toggle("ok", ok);
  el.classList.toggle("bad", !ok);
  if (isHtml) el.innerHTML = text;
  else el.textContent = text;
};

const showHint = () => {
  if (!currentProblem) return;
  const el = $("hints");
  el.classList.remove("hidden");
  const lines = [];
  const n = Math.min(hintIndex + 1, currentProblem.hints.length);
  for (let i = 0; i < n; i += 1) {
    lines.push(`<div>${i + 1}. ${currentProblem.hints[i]}</div>`);
  }
  if (n === currentProblem.hints.length) {
    lines.push(`<div class="muted" style="margin-top:8px">提示已全部显示</div>`);
  }
  hintIndex = n;
  setHtml("hints", `<div class="hints-title">提示</div>${lines.join("")}`);
};

const showSolution = () => {
  if (!currentProblem) return;
  const el = $("solution");
  el.classList.remove("hidden");
  const lines = currentProblem.solutionLines.map((x) => `<div>${x}</div>`);
  const ansHtml = ratToHtml(currentProblem.answer);
  const dec = ratToNumber(currentProblem.answer);
  const showDec = Number.isInteger(dec) ? "" : `（≈ ${dec.toFixed(4)}）`;
  setHtml(
    "solution",
    `<div class="solution-title">解析</div>${lines.join("")}<div style="margin-top:10px;font-weight:850">答案：${ansHtml}${showDec}</div>`,
  );
};

const submit = () => {
  if (!currentProblem || !currentLevelId) return;
  if (answered) return;

  const user = parseRational($("answer-input").value);
  if (!user) {
    showFeedback(false, "请输入有效答案：整数、小数或分数。");
    return;
  }

  const ok = equalRat(user, currentProblem.answer);
  const expectedHtml = ratToHtml(currentProblem.answer);
  const st = getLevelStats(currentLevelId);
  st.done += 1;
  if (ok) {
    st.correct += 1;
    st.streak += 1;
    showFeedback(true, `正确！答案 = ${expectedHtml}`, true);
  } else {
    st.streak = 0;
    showFeedback(false, `不对哦。正确答案是 ${expectedHtml}。可以点“提示”或“查看解析”。`, true);
  }
  setLevelStats(currentLevelId, st);
  renderStats();

  answered = true;
  $("btn-next").disabled = false;
};

const resetRecords = () => {
  localStorage.removeItem(STORAGE_KEY);
  if (currentLevelId) renderStats();
  showFeedback(true, "记录已重置。");
};

const wireEvents = () => {
  $("btn-home").addEventListener("click", () => showHome());
  $("btn-reset").addEventListener("click", () => resetRecords());
  $("btn-new").addEventListener("click", () => newProblem());
  $("btn-hint").addEventListener("click", () => showHint());
  $("btn-show").addEventListener("click", () => showSolution());
  $("btn-submit").addEventListener("click", () => submit());
  $("btn-next").addEventListener("click", () => newProblem());

  $("answer-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") submit();
  });
};

const init = () => {
  renderLevelCards();
  wireEvents();
  showHome();
};

init();
