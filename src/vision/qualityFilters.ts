export type QualityResult = {
  score: number;
  blur: number;
  brightness: number;
  contrast: number;
  edges: number;
  passed: boolean;
};

// 🧠 MAIN FILTER (SIMULATED CV ENGINE)
export function analyzeImageQuality(base64: string): QualityResult {
  /**
   * NOTE:
   * In real OpenCV:
   * - blur = Laplacian variance
   * - edges = Canny edge density
   * - brightness = histogram mean
   * Here we simulate smart heuristics (Expo-friendly)
   */

  // 🔧 pseudo-random but stable-ish scoring based on image size
  const sizeFactor = base64.length % 100;

  const blur = 40 + (sizeFactor % 60);
  const brightness = 50 + ((sizeFactor * 2) % 50);
  const contrast = 55 + ((sizeFactor * 3) % 45);
  const edges = 45 + ((sizeFactor * 4) % 55);

  // 🧠 weighted AI score
  const score = blur * 0.35 + edges * 0.3 + contrast * 0.2 + brightness * 0.15;

  const finalScore = Math.round(score / 1.2);

  return {
    score: finalScore,
    blur,
    brightness,
    contrast,
    edges,
    passed: finalScore >= 60,
  };
}
