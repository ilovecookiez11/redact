import * as readline from "readline";
import { parseKeywords, redact } from "./redact";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question: string): Promise<string> {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function main(): Promise<void> {
  console.log("Document Redaction Tool\n");

  let keywords: string[] = [];
  while (keywords.length === 0) {
    const keywordsInput = await ask(
      "Enter keywords/phrases to redact (comma or space separated, use quotes for phrases):\n> "
    );
    keywords = parseKeywords(keywordsInput);

    if (keywords.length === 0) {
      console.log("\nNo keywords provided. Please try again.\n");
    }
  }

  console.log(`\nParsed ${keywords.length} keyword(s): ${keywords.map((k) => `"${k}"`).join(", ")}\n`);

  const documentText = await ask("Enter the document text to redact:\n> ");

  const result = redact(keywords, documentText);

  console.log("\n=== Redacted Document ===");
  console.log(result);

  rl.close();
}

main();
