/**
 * 主色派生：把设置页选择的主色转换为浅色/深色色阶，
 * 通过 CSS 变量注入 :root，使 Tailwind 的 brand-* 类名随主题实时变化。
 */
function hexToRgb(hex: string): [number, number, number] | null {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((char) => char + char)
          .join('')
      : value;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

const toHex = (channels: number[]) =>
  `#${channels
    .map((channel) => Math.max(0, Math.min(255, Math.round(channel))).toString(16).padStart(2, '0'))
    .join('')}`;

/** ratio 为主色占比：0 为纯白/纯黑，1 为主色 */
function mix(primary: [number, number, number], target: [number, number, number], ratio: number) {
  return toHex(primary.map((channel, index) => channel * ratio + target[index] * (1 - ratio)));
}

const WHITE: [number, number, number] = [255, 255, 255];
const BLACK: [number, number, number] = [0, 0, 0];

/** 由主色生成 Tailwind 所需的 brand-50 ~ brand-700 变量 */
export function buildBrandVars(primary: string): Record<string, string> {
  const rgb = hexToRgb(primary);
  if (!rgb) return {};
  return {
    '--brand-50': mix(rgb, WHITE, 0.07),
    '--brand-100': mix(rgb, WHITE, 0.14),
    '--brand-200': mix(rgb, WHITE, 0.3),
    '--brand-500': primary,
    '--brand-600': primary,
    '--brand-700': mix(rgb, BLACK, 0.84),
  };
}
