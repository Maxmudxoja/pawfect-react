// MUI uchun 25 ta soya darajasi: "Warm cream" soyalari (rgba(74, 52, 38) — --text rangi asosida).
// 1 = --shadow-sm, 2..8 = --shadow, yuqorisi asta-sekin --shadow-lg (dialog, menyu) gacha kuchayadi.
const warm = (alpha: number) => `rgba(74, 52, 38, ${alpha})`;

const shadows: string[] = ["none", `0 1px 2px ${warm(0.06)}`];
for (let level = 2; level < 25; level++) {
  const blur = 6 + level * 2;
  const offset = 2 + Math.round(level * 0.7);
  shadows.push(
    `0 2px 6px ${warm(0.05)}, 0 ${offset}px ${blur}px ${warm(Math.min(0.06 + level * 0.005, 0.16))}`,
  );
}

export default shadows;
