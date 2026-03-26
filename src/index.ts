import * as readline from "readline";
import { parseKeywords, redact, unredact } from "./redact";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question: string): Promise<string> {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function runRedact(): Promise<void> {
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

  const key = await ask("Enter a key for reversible redaction:\n> ");

  if (!key.trim()) {
    console.log("\nNo key provided. Exiting.");
    rl.close();
    return;
  }

  const documentText = await ask("\nEnter the document text to redact:\n> ");
  const result = redact(keywords, documentText, key.trim());

  console.log("\n=== Redacted Document ===");
  console.log(result);
}

async function runUnredact(): Promise<void> {
  const key = await ask("Enter the key used during redaction:\n> ");

  if (!key.trim()) {
    console.log("\nNo key provided. Exiting.");
    rl.close();
    return;
  }

  const redactedText = await ask("\nEnter the redacted document text:\n> ");
  const result = unredact(key.trim(), redactedText);

  console.log("\n=== Unredacted Document ===");
  console.log(result);
}

async function main(): Promise<void> {
  console.log("Document Redaction Tool\n");

  const mode = await ask("Select mode:\n  1) Redact\n  2) Unredact\n> ");

  if (mode.trim() === "1") {
    await runRedact();
  } else if (mode.trim() === "2") {
    await runUnredact();
  } else {
    console.log("\nInvalid selection.");
  }

  rl.close();
}

main();
