#!/usr/bin/env node
import * as NodeChildProcess from "node:child_process";
import * as NodeFS from "node:fs";
import * as NodePath from "node:path";

const dryRun = process.argv.includes("--dry-run");
const SELF = "scripts/rebrand-rrw.mjs";
const SKIP_PREFIXES = [".repos/", "patches/"];

const PROTECTED = [
  /https?:\/\/(?:apps\.apple\.com|play\.google\.com)[^\s"'`<>)\\$\]}]*/g,
  /\b(?:[a-z0-9-]+\\{0,2}\.)*t3\\{0,2}\.(?:codes|gg|chat|tools)\b/gi,
  /(?<![.\w-])(?:[a-z0-9-]+\.)*t3(?:tools|code)\.com\b/gi,
  /t3-oss|t3dotgg|t3\.gg/g,
  /t3\.[0-9N]/g,
  /[A-Za-z0-9@._-]+\.tgz/g,
  /sha(?:1|256|384|512)-[A-Za-z0-9+/=]+/g,
  /patch_hash=[0-9a-f]+/g,
];

const UPSTREAM_REPO = /pingdotgg\/t3code/gi;
const TEST_FILE =
  /\.(?:test|spec|e2e)\.[cm]?[jt]sx?$|(?:^|\/)(?:fixtures|__fixtures__|testkit|scenarios)\//;

const isBlob = (run) => {
  if (run.length < 20) return false;
  const digits = (run.match(/[0-9]/g) ?? []).length;
  if (run.length >= 60) {
    const upper = (run.match(/[A-Z]/g) ?? []).length;
    const lower = (run.match(/[a-z]/g) ?? []).length;
    return digits >= 6 && upper >= 6 && lower >= 6;
  }
  return !/[+/=]/.test(run) && digits >= 4;
};

const protectedRanges = (text, keepUpstreamRepo) => {
  const ranges = [];
  if (keepUpstreamRepo) {
    for (const m of text.matchAll(UPSTREAM_REPO)) ranges.push([m.index, m.index + m[0].length]);
  }
  for (const pattern of PROTECTED) {
    pattern.lastIndex = 0;
    for (const m of text.matchAll(pattern)) ranges.push([m.index, m.index + m[0].length]);
  }
  for (const m of text.matchAll(/[A-Za-z0-9+/=]{20,}/g)) {
    if (isBlob(m[0])) ranges.push([m.index, m.index + m[0].length]);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  return ranges;
};

const inRanges = (ranges, index) => {
  let lo = 0;
  let hi = ranges.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (ranges[mid][1] <= index) lo = mid + 1;
    else if (ranges[mid][0] > index) hi = mid - 1;
    else return true;
  }
  for (let i = Math.max(0, lo - 3); i < Math.min(ranges.length, lo + 3); i++) {
    if (ranges[i][0] <= index && index < ranges[i][1]) return true;
  }
  return false;
};

const NAME =
  /[Tt]3(?:(?:[_-]| +|\[[-_ ]+\]\??|%20|\+)?[Cc][Oo][Dd][Ee](?:s(?![a-z])|(?![a-z]))|[ ]?[Tt][Oo][Oo][Ll][Ss](?![a-z]))?/g;

const previousChar = (text, index) => {
  const before = text.slice(Math.max(0, index - 12), index);
  if (/(?:^|[^\\])\\[nrt]$/.test(before)) return " ";
  if (/\\u[0-9a-fA-F]{4}$/.test(before)) return " ";
  if (/%[0-9A-Fa-f]{2}$/.test(before)) return " ";
  if (/\[[0-9;]*m$/.test(before)) return " ";
  if (/RCT$/.test(before)) return " ";
  return before.slice(-1);
};

export const rebrand = (text, record, keepUpstreamRepo = true) => {
  const ranges = protectedRanges(text, keepUpstreamRepo);
  return text.replace(NAME, (match, offset) => {
    if (inRanges(ranges, offset)) return match;
    const prev = previousChar(text, offset);
    const next = text.slice(offset + match.length, offset + match.length + 48);
    const upperStart = match[0] === "T";
    const suffix = match.slice(2);
    if (suffix === "" && /^[0-9]/.test(next)) return match;
    if (upperStart ? /[A-Z0-9]/.test(prev) : /[A-Za-z0-9]/.test(prev)) return match;

    const tools = /tools$/i.test(suffix);
    const genitive = /codes$/i.test(suffix);
    const code = /codes?$/i.test(suffix);
    let out;
    if (!upperStart) {
      out = tools ? (/Tools$/.test(suffix) ? "rrwTools" : "rrwtools") : "rrw";
    } else if (tools) {
      out =
        suffix === "TOOLS"
          ? "RRWTOOLS"
          : suffix === "Tools"
            ? "RrwTools"
            : suffix === " Tools"
              ? "rrw Tools"
              : "rrwtools";
    } else if (code) {
      out = suffix === "CODE" || suffix === "_CODE" ? "RRW" : suffix === "Code" ? "Rrw" : "rrw";
      if (suffix === "Code" && !/[a-z]/.test(prev) && !/^[A-Za-z0-9_]/.test(next)) out = "rrw";
    } else if (prev === "_" || /^[A-Z0-9_]+(?![A-Za-z0-9_])/.test(next)) {
      out = "RRW";
    } else if (/^[A-Za-z]/.test(next) || /[a-z]/.test(prev)) {
      out = "Rrw";
    } else {
      out = "rrw";
    }
    if (genitive) out += "s";
    if (record) {
      const start = text.slice(0, offset).search(/[A-Za-z0-9_@./-]*$/);
      const tail = next.match(/^[A-Za-z0-9_./-]*/)[0];
      const token = text.slice(start, offset) + match + tail;
      const renamed = text.slice(start, offset) + out + tail;
      record.set(`${token} -> ${renamed}`, (record.get(`${token} -> ${renamed}`) ?? 0) + 1);
    }
    return out;
  });
};

const FIXUPS = [
  [
    "packages/shared/src/rrwMcpToolPresentation.ts",
    "  const label = normalizeRrwMcpToolLabel(value);\n  const mcpMatch",
    "  const label = normalizeRrwMcpToolLabel(value);\n  if (Object.hasOwn(RRW_MCP_TOOLS, label)) return label;\n  const mcpMatch",
  ],
  [
    "apps/server/src/feedback/FeedbackReport.ts",
    '  const tool = resolveRrwMcpToolId(name) ?? name.replace(RRW_PREFIX, "");\n',
    '  if (toolNames.includes(name)) return name;\n  const tool = resolveRrwMcpToolId(name) ?? name.replace(RRW_PREFIX, "");\n',
  ],
  [
    "packages/provider-acp/src/server/runtimeModel.ts",
    "    const qualifiedMatch = RRW_MCP_TITLE_CALL.exec(name) ?? RRW_MCP_TITLE_SUFFIX_CALL.exec(name);\n",
    "    const bareTool = RRW_MCP_BARE_TITLE_CALL.exec(name)?.groups?.tool;\n    const qualifiedMatch =\n      bareTool !== undefined && RRW_MCP_TOOL_NAMES.has(bareTool)\n        ? null\n        : (RRW_MCP_TITLE_CALL.exec(name) ?? RRW_MCP_TITLE_SUFFIX_CALL.exec(name));\n",
  ],
  ["packages/shared/src/hostRequest.test.ts", "CYPP-M4EE", "SHTD-6PAP"],
  [
    "apps/web/src/components/sidebar/SidebarChrome.tsx",
    '        {/* oxlint-disable-next-line rrw/no-untranslated-copy -- product wordmark */}\n        {"Code"}\n',
    "",
  ],
  [
    "apps/web/src/components/ui/standalone-page.tsx",
    '          {/* oxlint-disable-next-line rrw/no-untranslated-copy -- product wordmark */}\n          <span className="text-lg font-medium tracking-tight">Code</span>\n',
    "",
  ],
  [
    "apps/web/src/components/settings/LabsSettingsPanel.tsx",
    "Turning it off stops every guest link.",
    "Turning it off stops all guest links.",
  ],
  [
    "packages/shared/src/paletteSearch.test.ts",
    'rankTitles("rrwcoed", [thread("rrw perf audit"), thread("Other")])).toEqual([\n      "rrw perf audit",',
    'rankTitles("b2coed", [thread("b2code perf audit"), thread("Other")])).toEqual([\n      "b2code perf audit",',
  ],
  [
    "packages/client-runtime/src/state/filesystem.test.ts",
    '["my-rrw", "rrw", "cotton", "rrw-old", ".rrw", "docs"]',
    '["my-b2code", "b2code", "cotton", "B2Code-old", ".b2", "docs"]',
  ],
  [
    "packages/client-runtime/src/state/filesystem.test.ts",
    '    expect(names("code")).toEqual(["rrw", "rrw-old", "my-rrw"]);\n    expect(names("rrwc")).toEqual(["rrw", "rrw-old", "my-rrw"]);\n    expect(names("tcd")).toEqual(["rrw", "rrw-old", "my-rrw"]);',
    '    expect(names("code")).toEqual(["b2code", "B2Code-old", "my-b2code"]);\n    expect(names("b2c")).toEqual(["b2code", "B2Code-old", "my-b2code"]);\n    expect(names("bcd")).toEqual(["b2code", "B2Code-old", "my-b2code"]);',
  ],
];

const WORDMARK_PATH = /M33\.4509 93V47\.56H15\.5309V37H64\.3309[^"']*/g;
const WORDMARK_GLYPH =
  "M15.53 37H39.53V47H25.53V93.96H15.53ZM45.53 37H69.53V47H55.53V93.96H45.53ZM75.53 37H83.53V83.96H88.73V37H96.73V83.96H101.92V37H109.92V93.96H75.53Z";

const applyFixups = () => {
  for (const [file, from, to] of FIXUPS) {
    const text = NodeFS.readFileSync(file, "utf8");
    if (to !== "" && text.includes(to)) continue;
    if (to === "" && !text.includes(from)) continue;
    if (!text.includes(from)) throw new Error(`Fixup no longer applies: ${file}`);
    NodeFS.writeFileSync(file, text.replace(from, to));
  }
};

const isMain = process.argv[1] && NodePath.resolve(process.argv[1]) === NodePath.resolve(SELF);
if (isMain) {
  const files = NodeChildProcess.execFileSync("git", ["ls-files", "-z"], { maxBuffer: 1 << 28 })
    .toString("utf8")
    .split("\0")
    .filter(
      (file) =>
        file &&
        file !== SELF &&
        !SKIP_PREFIXES.some((p) => file.startsWith(p)) &&
        !file.endsWith(".tgz"),
    );

  const record = new Map();
  let changedFiles = 0;
  const renames = [];
  for (const file of files) {
    const renamed = rebrand(file);
    if (renamed !== file) renames.push([file, renamed]);
    let stat;
    try {
      stat = NodeFS.lstatSync(file);
    } catch {
      continue;
    }
    if (!stat.isFile()) continue;
    const buffer = NodeFS.readFileSync(file);
    if (buffer.subarray(0, 8000).includes(0)) continue;
    const text = buffer.toString("utf8");
    if (Buffer.byteLength(text, "utf8") !== buffer.length) continue;
    const next = rebrand(text, record, !TEST_FILE.test(file)).replace(
      WORDMARK_PATH,
      WORDMARK_GLYPH,
    );
    if (next !== text) {
      changedFiles += 1;
      if (!dryRun) NodeFS.writeFileSync(file, next);
    }
  }

  const targets = new Map();
  for (const [from, to] of renames) {
    const key = to.toLowerCase();
    if (targets.has(key))
      throw new Error(`Path collision: ${from} and ${targets.get(key)} -> ${to}`);
    targets.set(key, from);
  }
  if (!dryRun) {
    for (const [from, to] of renames) {
      NodeFS.mkdirSync(NodePath.dirname(to), { recursive: true });
      NodeChildProcess.execFileSync("git", ["mv", "-k", from, to]);
    }
  } else {
    const lines = [...record.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v}\t${k}`);
    NodeFS.writeFileSync("/tmp/rrw-dryrun.tsv", lines.join("\n"));
    NodeFS.writeFileSync("/tmp/rrw-renames.tsv", renames.map((r) => r.join("\t")).join("\n"));
  }
  if (!dryRun) applyFixups();
  console.log(
    `${dryRun ? "would change" : "changed"} ${changedFiles} files, ${renames.length} paths, ${record.size} distinct tokens`,
  );
}
