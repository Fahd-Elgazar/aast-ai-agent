import fs from "fs";
import path from "path";

const faqPath = path.resolve("data/faq.json");
let faqData = [];
try {
  faqData = JSON.parse(fs.readFileSync(faqPath, "utf-8"));
} catch (err) {
  console.warn("⚠️ FAQ failed to load, using empty array");
}

const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const keywordPattern = keyword => new RegExp(`(^|[^a-z0-9])${escapeRegExp(String(keyword).toLowerCase().trim())}($|[^a-z0-9])`, "i");

export function searchFAQ(query) {
  const qNormalized = query.toLowerCase().trim();

  // 1) Exact match first
  for (const item of faqData) {
    if (qNormalized === item.question.toLowerCase().trim()) {
      console.log("[FAQ][MATCH] exact");
      return item;
    }
  }

  // 2) Keyword match
  for (const item of faqData) {
    // Whole words only: "graduate" must not catch "graduates" in a career question.
    if (item.keywords && item.keywords.some(k => keywordPattern(k).test(qNormalized))) {
      console.log("[FAQ][MATCH] keyword");
      return item;
    }
  }

  console.log("[FAQ][MISS]");
  return null;
}
