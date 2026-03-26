# Document Redaction Tool

A CLI tool that redacts keywords and phrases from text, with support for reversible redaction using a key.

## Setup

```bash
npm install
```

## Usage

```bash
npm start
```

### Redact

Select mode `1`, enter keywords (supports `"quoted phrases"` and bare words), provide a key, then paste your document text.

### Unredact

Select mode `2`, enter the same key used during redaction, then paste the redacted text to restore the original.

## Tests

```bash
npm test
```
