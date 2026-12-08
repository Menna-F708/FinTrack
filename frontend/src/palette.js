// الألوان المركزية للمشروع — Dark: أسود + أخضر فلوس | Light: أبيض + نفس الأخضر
// ملحوظة: نفس القيم موجودة كمتغيرات CSS في App.css (للمكونات اللي بتستخدم var(--...)).
// الشارتس بتحتاج قيم JS حقيقية عشان بترسم على canvas/SVG، علشان كده موجودة هنا كمان.
export const palettes = {
  dark: {
    bg: "#080808",
    panel: "#111112",
    surface: "#1A1A1C",
    surface2: "#232326",
    border: "#2C2C30",
    text: "#F2F3F2",
    muted: "#9A9EA0",
    accent: "#2FD07F",
    accentHover: "#25B06B",
    onAccent: "#080808",
    income: "#2FD07F",
    expense: "#FF6B5E",
    balance: "#F5C451",
    grid: "rgba(255,255,255,0.06)",
    series: ["#2FD07F", "#F5C451", "#FF6B5E", "#5AA9FF", "#B28CFF", "#2EC4D6", "#FF8FB8", "#A8E063"],
  },
  light: {
    bg: "#EDF0EE",
    panel: "#FFFFFF",
    surface: "#F4F7F5",
    surface2: "#E8EDEA",
    border: "#DDE4DF",
    text: "#0E1A13",
    muted: "#5C6A62",
    accent: "#12A05A",
    accentHover: "#0E8A4C",
    onAccent: "#04120A",
    income: "#12A05A",
    expense: "#DC3B41",
    balance: "#C98A00",
    grid: "rgba(15,26,20,0.08)",
    series: ["#12A05A", "#E0A100", "#DC3B41", "#2F7BEA", "#8B5CF6", "#0E9FB5", "#E0508F", "#6BAA1F"],
  },
};

export const compact = (n) =>
  new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

export const getTooltipStyle = (p) => ({
  background: p.panel,
  border: `1px solid ${p.border}`,
  borderRadius: 10,
  color: p.text,
  boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
});
