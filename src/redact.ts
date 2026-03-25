/*
 Parses a keyword string into individual keywords/phrases.
 Supports comma and space separation, with single or double-quoted phrases.
 
 Examples:
 'Boston Red Sox", "Pepperoni Pizza', 'Cheese Pizza', beer
 returns array ["Boston Red Sox", "Pepperoni Pizza", "Cheese Pizza", "beer"]
*/
export function parseKeywords(input: string): string[] {
  const keywords: string[] = [];
  const regex = /"([^"]+)"|'([^']+)'|([^,\s]+)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    const value = match[1] ?? match[2] ?? match[3];
    if (value && value.trim().length > 0) {
      keywords.push(value.trim());
    }
  }

  return keywords;
}

/*
  Replaces all occurrences of the given keywords/phrases in the text with XXXX.
  Matching is case-insensitive. Longer phrases are matched first to avoid
  partial replacements.
*/
export function redact(keywords: string[], text: string): string {
  if (keywords.length === 0) return text;

  // Sort by length descending so longer phrases match first
  const sorted = [...keywords].sort((a, b) => b.length - a.length);

  // Escape regex special characters in each keyword
  const escaped = sorted.map((k) =>
    k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );

  const pattern = new RegExp(escaped.join("|"), "gi");
  return text.replace(pattern, "XXXX");
}
