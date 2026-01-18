/**
 * 缓动函数集合
 * 基于 https://easings.net/
 */

export type EasingFunction = (progress: number) => number;

const pow = Math.pow;
const sqrt = Math.sqrt;
const sin = Math.sin;
const cos = Math.cos;
const PI = Math.PI;
const c1 = 1.70158;
const c2 = c1 * 1.525;
const c3 = c1 + 1;
const c4 = (2 * PI) / 3;
const c5 = (2 * PI) / 4.5;

const bounceOut: EasingFunction = (x) => {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) {
    return n1 * x * x;
  }
  if (x < 2 / d1) {
    return n1 * (x -= 1.5 / d1) * x + 0.75;
  }
  if (x < 2.5 / d1) {
    return n1 * (x -= 2.25 / d1) * x + 0.9375;
  }
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
};

export const Easing = {
  /** 线性 */
  Linear: (x: number) => x,

  /** 二次方 */
  InQuad: (x: number) => x * x,
  OutQuad: (x: number) => 1 - (1 - x) * (1 - x),
  InOutQuad: (x: number) => (x < 0.5 ? 2 * x * x : 1 - pow(-2 * x + 2, 2) / 2),

  /** 三次方 */
  InCubic: (x: number) => x * x * x,
  OutCubic: (x: number) => 1 - pow(1 - x, 3),
  InOutCubic: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - pow(-2 * x + 2, 3) / 2),

  /** 四次方 */
  InQuart: (x: number) => x * x * x * x,
  OutQuart: (x: number) => 1 - pow(1 - x, 4),
  InOutQuart: (x: number) => (x < 0.5 ? 8 * x * x * x * x : 1 - pow(-2 * x + 2, 4) / 2),

  /** 五次方 */
  InQuint: (x: number) => x * x * x * x * x,
  OutQuint: (x: number) => 1 - pow(1 - x, 5),
  InOutQuint: (x: number) => (x < 0.5 ? 16 * x * x * x * x * x : 1 - pow(-2 * x + 2, 5) / 2),

  /** 正弦 */
  InSine: (x: number) => 1 - cos((x * PI) / 2),
  OutSine: (x: number) => sin((x * PI) / 2),
  InOutSine: (x: number) => -(cos(PI * x) - 1) / 2,

  /** 指数 */
  InExpo: (x: number) => (x === 0 ? 0 : pow(2, 10 * x - 10)),
  OutExpo: (x: number) => (x === 1 ? 1 : 1 - pow(2, -10 * x)),
  InOutExpo: (x: number) =>
    x === 0 ? 0 : x === 1 ? 1 : x < 0.5 ? pow(2, 20 * x - 10) / 2 : (2 - pow(2, -20 * x + 10)) / 2,

  /** 圆形 */
  InCirc: (x: number) => 1 - sqrt(1 - pow(x, 2)),
  OutCirc: (x: number) => sqrt(1 - pow(x - 1, 2)),
  InOutCirc: (x: number) =>
    x < 0.5 ? (1 - sqrt(1 - pow(2 * x, 2))) / 2 : (sqrt(1 - pow(-2 * x + 2, 2)) + 1) / 2,

  /** 回弹 */
  InBack: (x: number) => c3 * x * x * x - c1 * x * x,
  OutBack: (x: number) => 1 + c3 * pow(x - 1, 3) + c1 * pow(x - 1, 2),
  InOutBack: (x: number) =>
    x < 0.5
      ? (pow(2 * x, 2) * ((c2 + 1) * 2 * x - c2)) / 2
      : (pow(2 * x - 2, 2) * ((c2 + 1) * (x * 2 - 2) + c2) + 2) / 2,

  /** 弹性 */
  InElastic: (x: number) =>
    x === 0 ? 0 : x === 1 ? 1 : -pow(2, 10 * x - 10) * sin((x * 10 - 10.75) * c4),
  OutElastic: (x: number) =>
    x === 0 ? 0 : x === 1 ? 1 : pow(2, -10 * x) * sin((x * 10 - 0.75) * c4) + 1,
  InOutElastic: (x: number) =>
    x === 0
      ? 0
      : x === 1
        ? 1
        : x < 0.5
          ? -(pow(2, 20 * x - 10) * sin((20 * x - 11.125) * c5)) / 2
          : (pow(2, -20 * x + 10) * sin((20 * x - 11.125) * c5)) / 2 + 1,

  /** 弹跳 */
  InBounce: (x: number) => 1 - bounceOut(1 - x),
  OutBounce: bounceOut,
  InOutBounce: (x: number) =>
    x < 0.5 ? (1 - bounceOut(1 - 2 * x)) / 2 : (1 + bounceOut(2 * x - 1)) / 2,
} satisfies Record<string, EasingFunction>;
