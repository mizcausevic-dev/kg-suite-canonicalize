#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { canonicalize, verifyHash } from "./canonicalize.js";

type Mode = "canonical" | "hash" | "verify";

interface Args {
  inputFile?: string;
  mode: Mode;
  expectedHash?: string;
  pretty: boolean;
  out?: string;
  help: boolean;
}

function parseArgs(argv: string[]): Args {
  const args: Args = { mode: "canonical", pretty: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") args.help = true;
    else if (a === "--hash") args.mode = "hash";
    else if (a === "--verify") {
      args.mode = "verify";
      args.expectedHash = argv[++i];
    } else if (a === "--pretty") args.pretty = true;
    else if (a === "--out") args.out = argv[++i];
    else if (!a.startsWith("-")) args.inputFile = a;
    else throw new Error(`Unknown option: ${a}`);
  }
  return args;
}

const HELP = `kg-suite-canonicalize — canonicalize any Kinetic Gain Suite spec doc

Usage:
  kg-suite-canonicalize <input.json>                  # emit canonical JSON to stdout
  kg-suite-canonicalize <input.json> --hash           # emit "sha256:<hex>" only
  kg-suite-canonicalize <input.json> --verify <hash>  # exit 0 on match, 1 on mismatch
  kg-suite-canonicalize <input.json> --pretty         # 2-space indent (still hashes stably)
  kg-suite-canonicalize <input.json> --out FILE       # write canonical to FILE

Exit codes:
  0 — success / hash matched
  1 — hash mismatch (verify mode)
  2 — usage / I/O error`;

export function run(argv: string[]): number {
  let args: Args;
  try {
    args = parseArgs(argv);
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 2;
  }
  if (args.help || !args.inputFile) {
    process.stdout.write(`${HELP}\n`);
    return args.help ? 0 : 2;
  }

  let input: unknown;
  try {
    input = JSON.parse(readFileSync(args.inputFile, "utf8"));
  } catch (e) {
    process.stderr.write(`error reading input: ${(e as Error).message}\n`);
    return 2;
  }

  if (args.mode === "verify") {
    const expected = args.expectedHash ?? "";
    const ok = verifyHash(input, expected);
    process.stdout.write(`${ok ? "match" : "mismatch"}\n`);
    return ok ? 0 : 1;
  }

  const result = canonicalize(input, { pretty: args.pretty });
  const out = args.mode === "hash" ? result.sha256 : result.canonical;
  if (args.out) writeFileSync(args.out, `${out}\n`, "utf8");
  else process.stdout.write(`${out}\n`);
  return 0;
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  try {
    process.exit(run(process.argv.slice(2)));
  } catch (e) {
    process.stderr.write(`fatal: ${(e as Error).message}\n`);
    process.exit(2);
  }
}
