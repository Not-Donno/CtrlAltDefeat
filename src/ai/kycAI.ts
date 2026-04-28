export function calculateKYCScore(text: string): number {
  let score = 0;
  const t = text.toLowerCase();

  // 📄 identity signals
  if (t.includes("name")) score += 20;
  if (t.includes("id")) score += 20;
  if (t.includes("date")) score += 15;
  if (t.includes("birth")) score += 15;

  // 🔢 structured data
  if (/\d{5,}/.test(t)) score += 20;

  // 📏 text quality
  if (text.length > 60) score += 10;

  return Math.min(100, score);
}

export function getDecision(score: number) {
  if (score >= 70) {
    return { approved: true, status: "APPROVED", message: "KYC Approved ✔" };
  }
  if (score >= 40) {
    return { approved: false, status: "REVIEW", message: "Needs Review ⚠️" };
  }
  return {
    approved: false,
    status: "REJECTED",
    message: "Invalid Document ❌",
  };
}
