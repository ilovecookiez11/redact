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
  XOR-encodes a string against a key and returns the result as a hex string.
*/
export function xorEncode(text: string, key: string): string {
  const buf = Buffer.from(text, "utf-8");
  const keyBuf = Buffer.from(key, "utf-8");
  const out = Buffer.alloc(buf.length);

  for (let i = 0; i < buf.length; i++) {
    out[i] = buf[i] ^ keyBuf[i % keyBuf.length];
  }

  return out.toString("hex");
}

/*
  Decodes a hex string by XOR-ing against the same key, returning the original text.
*/
export function xorDecode(hex: string, key: string): string {
  const buf = Buffer.from(hex, "hex");
  const keyBuf = Buffer.from(key, "utf-8");
  const out = Buffer.alloc(buf.length);

  for (let i = 0; i < buf.length; i++) {
    out[i] = buf[i] ^ keyBuf[i % keyBuf.length];
  }

  return out.toString("utf-8");
}

/*
  Replaces all occurrences of the given keywords/phrases in the text.
  - Without a key: replaces with XXXX
  - With a key: replaces with [REDACTED:<hex>] markers that can be reversed
  Matching is case-insensitive. Longer phrases are matched first to avoid
  partial replacements.
*/
export function redact(keywords: string[], text: string, key?: string): string {
  if (keywords.length === 0) return text;

  // Sort by length descending so longer phrases match first
  const sorted = [...keywords].sort((a, b) => b.length - a.length);

  // Escape regex special characters in each keyword
  const escaped = sorted.map((k) =>
    k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );

  const pattern = new RegExp(escaped.join("|"), "gi");

  if (!key) {
    return text.replace(pattern, "XXXX");
  }

  return text.replace(pattern, (match) => {
    const encoded = xorEncode(match, key);
    return `[REDACTED:${encoded}]`;
  });
}

/*
  Finds all [REDACTED:<hex>] markers in the text and decodes them using the
  provided key, restoring the original content.
*/
export function unredact(key: string, text: string): string {
  return text.replace(/\[REDACTED:([0-9a-f]+)\]/gi, (_, hex: string) => {
    return xorDecode(hex, key);
  });
}
