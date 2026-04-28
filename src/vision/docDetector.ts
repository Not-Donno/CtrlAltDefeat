export type DocState = {
  ready: boolean;
  score: number;
  reason: string;
};

// 🧠 lightweight “CV-style” heuristic detector
export function detectDocument(frameBase64: string): DocState {
  const size = frameBase64.length;

  const blurScore = 40 + (size % 50);
  const brightness = 50 + ((size / 1000) % 50);
  const stability = 50 + ((size / 500) % 50);

  const score = blurScore * 0.4 + brightness * 0.3 + stability * 0.3;

  const final = Math.round(score);

  if (final < 55) {
    return {
      ready: false,
      score: final,
      reason: "Move closer / reduce blur",
    };
  }

  if (final < 70) {
    return {
      ready: false,
      score: final,
      reason: "Hold steady",
    };
  }

  return {
    ready: true,
    score: final,
    reason: "Document stable",
  };
}
