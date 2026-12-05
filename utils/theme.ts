
// ==========================================
// Theme Utility
// 基于 HSL 模型直接生成色板，拒绝与黑色混合
// ==========================================

// 辅助：RGB 转 HSL
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return [h * 360, s * 100, l * 100];
}

// 辅助：HSL 转 RGB (返回 0-255)
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;

  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

// 辅助：Hex 转 RGB
function hexToRgb(hex: string): [number, number, number] {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return [r, g, b];
}

// 核心函数：应用主题
export function applyTheme(primaryHex: string) {
  const root = document.documentElement;
  const [r, g, b] = hexToRgb(primaryHex);
  const [h, s, l] = rgbToHsl(r, g, b);

  // 策略：背景色直接使用主题色的 Hue 和 Saturation，只把 Lightness 压低。
  // 这样如果是红色主题，背景就是真正的深红，而不是黑红混合。
  
  // 为了保证背景不至于过饱和导致瞎眼，稍微降低一点点饱和度系数 (0.6 ~ 0.8)，但绝不混黑
  // 如果原本饱和度就很低（灰白色），则保持原样
  const bgSat = s > 10 ? s * 0.5 : s; 

  // 生成背景色板 (Lightness 极低)
  const bgBase = hslToRgb(h, bgSat, 6);        // L=6%  极深背景
  const bgBaseLight = hslToRgb(h, bgSat, 10);  // L=10% 
  const bgSurfaceDark = hslToRgb(h, bgSat, 14);// L=14% 
  const bgSurface = hslToRgb(h, bgSat, 18);    // L=18% 标准表面
  const bgSurfaceLight = hslToRgb(h, bgSat, 25);// L=25% 高亮表面

  // 生成主色色板 (Lightness 围绕原色调整)
  // 保持原始饱和度
  const p500 = [r, g, b]; // 原色
  
  // 计算变体，确保不超过 0-100 的范围
  const p300 = hslToRgb(h, s, Math.min(95, l + 30));
  const p400 = hslToRgb(h, s, Math.min(90, l + 15));
  const p600 = hslToRgb(h, s, Math.max(10, l - 10));
  const p900 = hslToRgb(h, s, Math.max(5, l - 30));

  // 辅助：格式化为 CSS 变量所需的 "r g b" 格式
  const fmt = (rgb: number[]) => `${rgb[0]} ${rgb[1]} ${rgb[2]}`;

  const setVar = (name: string, val: number[]) => {
    root.style.setProperty(name, fmt(val));
  };

  setVar('--bg-base', bgBase);
  setVar('--bg-base-light', bgBaseLight);
  setVar('--bg-surface-dark', bgSurfaceDark);
  setVar('--bg-surface', bgSurface);
  setVar('--bg-surface-light', bgSurfaceLight);

  setVar('--primary-300', p300);
  setVar('--primary-400', p400);
  setVar('--primary-500', p500);
  setVar('--primary-600', p600);
  setVar('--primary-900', p900);
  
  console.log(`[Theme] Applied Pure HSL Theme: ${primaryHex} (H:${Math.round(h)} S:${Math.round(s)} L:${Math.round(l)})`);
}

export function resetTheme() {
  // 默认灰白色
  applyTheme('#9ca3af'); 
}
