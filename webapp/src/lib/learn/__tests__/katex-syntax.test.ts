import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToString } from "katex";
import * as ts from "typescript";
import { describe, expect, it, vi } from "vitest";

import { GLOSSARY_TERMS } from "../glossary";
import { PARTICLES, chargeTex, massTex, particleWidth, particleWidthTex, spinTex, symbolTex } from "../particles";

const here = dirname(fileURLToPath(import.meta.url));
const webappRoot = resolve(here, "../../../..");
const repoRoot = resolve(webappRoot, "..");
const srcRoot = join(webappRoot, "src");
const propertyTexFields = new Set(["equation", "tex", "relationTex"]);
const jsxTexFields = new Set(["equation", "formula", "tex", "relationTex"]);
// Inline $…$ math is authored only in the learn data files and in String.raw
// prose passed to a JSX `text=` attribute (e.g. MathText); keep the scan
// scoped there so unrelated src strings containing "$" are never read as TeX.
const inlineTexFields = new Set(["front", "back", "summary", "text", "definitionEN", "definitionCS"]);
const inlineTexFiles = new Set([
  "webapp/src/lib/learn/quizbank.ts",
  "webapp/src/lib/learn/glossary.ts",
  "webapp/src/lib/learn/timeline.ts",
]);
const renderOptions = { throwOnError: true, strict: "warn", trust: false, output: "htmlAndMathml" } as const;

interface EquationCase {
  source: string;
  sourceLine: number;
  field: string;
  id?: string;
  tex: string;
  displayMode: boolean;
}

function sourcePath(file: string): string {
  return relative(repoRoot, file).split(sep).join("/");
}

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "__tests__" || entry.name === "node_modules" || entry.name === "dist") continue;
      out.push(...sourceFiles(path));
    } else if (/\.tsx?$/.test(entry.name) && !/\.(test|spec)\.tsx?$/.test(entry.name) && !entry.name.endsWith(".d.ts")) {
      out.push(path);
    }
  }
  return out.sort();
}

function propertyName(name: ts.PropertyName): string | null {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name)) return name.text;
  return null;
}

function isStringRawNoSubstitution(expr: ts.Expression | undefined): boolean {
  if (!expr || !ts.isTaggedTemplateExpression(expr) || !ts.isNoSubstitutionTemplateLiteral(expr.template)) return false;
  const { tag } = expr;
  return ts.isPropertyAccessExpression(tag) && tag.name.text === "raw" && ts.isIdentifier(tag.expression) && tag.expression.text === "String";
}

function extractStrings(expr: ts.Expression | undefined, sourceFile?: ts.SourceFile): string[] {
  if (!expr) return [];
  if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) return [expr.text];
  if (ts.isParenthesizedExpression(expr)) return extractStrings(expr.expression, sourceFile);
  if (ts.isConditionalExpression(expr)) return [...extractStrings(expr.whenTrue, sourceFile), ...extractStrings(expr.whenFalse, sourceFile)];
  if (ts.isTaggedTemplateExpression(expr)) {
    // String.raw`…` keeps backslashes literal, so the cooked .text would corrupt
    // TeX (\f, \b, …); slice the raw source between the backticks instead.
    // String.raw WITH substitutions (${…}) is skipped: not one static TeX string.
    const { template } = expr;
    if (isStringRawNoSubstitution(expr)) {
      const sf = sourceFile ?? template.getSourceFile();
      if (!sf) return [];
      const raw = template.getText(sf);
      return raw.length >= 2 && raw.startsWith("`") && raw.endsWith("`") ? [raw.slice(1, -1)] : [];
    }
    return [];
  }
  return [];
}

function extractInlineTex(value: string): { tex: string; displayMode: boolean }[] {
  const segments: { tex: string; displayMode: boolean }[] = [];
  for (const m of value.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g)) {
    const tex = (m[1] ?? m[2] ?? "").trim();
    if (tex) segments.push({ tex, displayMode: m[1] !== undefined });
  }
  return segments;
}

function lineOf(sourceFile: ts.SourceFile, node: ts.Node): number {
  return sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
}

function lineContaining(file: string, needle: string): number {
  const index = readFileSync(file, "utf8").split(/\r?\n/).findIndex((line) => line.includes(needle));
  return index + 1;
}

function scanSourceTree(): EquationCase[] {
  const cases: EquationCase[] = [];
  for (const file of sourceFiles(srcRoot)) {
    const text = readFileSync(file, "utf8");
    const sourceFile = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const source = sourcePath(file);
    const add = (node: ts.Node, field: string, expr: ts.Expression | undefined, displayMode = false): void => {
      const line = lineOf(sourceFile, node);
      for (const tex of extractStrings(expr, sourceFile)) cases.push({ source, sourceLine: line, field, tex, displayMode });
    };
    const visit = (node: ts.Node): void => {
      if (ts.isPropertyAssignment(node)) {
        const name = propertyName(node.name);
        if (name && propertyTexFields.has(name)) add(node, name, node.initializer, name === "equation" || name === "relationTex");
        else if (name && inlineTexFields.has(name) && inlineTexFiles.has(source)) {
          const line = lineOf(sourceFile, node);
          for (const value of extractStrings(node.initializer, sourceFile)) {
            for (const seg of extractInlineTex(value)) {
              cases.push({ source, sourceLine: line, field: `${name} $…$`, tex: seg.tex, displayMode: seg.displayMode });
            }
          }
        }
      }
      if (ts.isJsxAttribute(node)) {
        const name = node.name.getText(sourceFile);
        if (jsxTexFields.has(name)) {
          let expr: ts.Expression | undefined;
          if (node.initializer && ts.isStringLiteral(node.initializer)) expr = node.initializer;
          if (node.initializer && ts.isJsxExpression(node.initializer)) expr = node.initializer.expression;
          add(node, name, expr, name === "equation" || name === "formula" || name === "relationTex");
        } else if (name === "text" && node.initializer && ts.isJsxExpression(node.initializer) && isStringRawNoSubstitution(node.initializer.expression)) {
          // Prose passed via String.raw`…` to a `text=` JSX attribute (MathText)
          // is not TeX as a whole, but its embedded $…$ / $$…$$ segments are.
          const line = lineOf(sourceFile, node);
          for (const value of extractStrings(node.initializer.expression, sourceFile)) {
            for (const seg of extractInlineTex(value)) {
              cases.push({ source, sourceLine: line, field: "text $…$", tex: seg.tex, displayMode: seg.displayMode });
            }
          }
        }
      }
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === "rowNames" && node.initializer && ts.isArrayLiteralExpression(node.initializer)) {
        for (const element of node.initializer.elements) {
          if (ts.isStringLiteral(element)) cases.push({ source, sourceLine: lineOf(sourceFile, element), field: "tex.rowNames", tex: element.text, displayMode: false });
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sourceFile);
  }
  return cases;
}

function generatedParticleCases(): EquationCase[] {
  const particlesFile = join(srcRoot, "lib/learn/particles.ts");
  const source = sourcePath(particlesFile);
  const cases: EquationCase[] = [];
  for (const p of PARTICLES) {
    const add = (field: string, tex: string, needle: string): void => {
      cases.push({ source, sourceLine: lineContaining(particlesFile, needle), field, id: p.id, tex, displayMode: false });
    };
    add("symbolTex", symbolTex(p), "export function symbolTex");
    add("massTex", massTex(p), "export function massTex");
    add("chargeTex", `${chargeTex(p)}\\,e`, "export function chargeTex");
    add("spinTex", spinTex(p), "export function spinTex");
    if (particleWidth(p.id) !== undefined) add("particleWidthTex", `\\Gamma = ${particleWidthTex(p.id)}`, "export function particleWidthTex");
  }
  return cases;
}

function formatFailure(c: EquationCase, error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const id = c.id ? ` [${c.id}]` : "";
  return `${c.source}:${c.sourceLine} ${c.field}${id}: ${message}\nTeX: ${c.tex}`;
}

describe("KaTeX syntax", () => {
  it("renders every extractable equation, formula and tex string", () => {
    const cases = [...scanSourceTree(), ...generatedParticleCases()].sort((a, b) => `${a.source}:${a.sourceLine}:${a.field}:${a.tex}`.localeCompare(`${b.source}:${b.sourceLine}:${b.field}:${b.tex}`));
    const counts: Record<string, number> = {};
    const failures: string[] = [];
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const c of cases) {
      counts[c.source] = (counts[c.source] ?? 0) + 1;
      try {
        renderToString(c.tex, { ...renderOptions, displayMode: c.displayMode });
      } catch (error) {
        failures.push(formatFailure(c, error));
      }
    }
    const warnings = warn.mock.calls.flat().map(String);
    warn.mockRestore();
    if (process.env.KATEX_REPORT) console.log(JSON.stringify({ total: cases.length, counts, failures, warnings }, null, 2));
    expect(cases.length).toBeGreaterThan(0);
    expect(GLOSSARY_TERMS.length).toBeGreaterThan(0);
    expect(cases.some((c) => c.source === "webapp/src/lib/learn/quizbank.ts")).toBe(true);
    expect(cases.some((c) => c.source === "webapp/src/lib/learn/timeline.ts")).toBe(true);
    expect(cases.some((c) => c.field === "tex" && c.source.startsWith("webapp/src/components/"))).toBe(true);
    expect(cases.some((c) => c.field === "back $…$" && c.source === "webapp/src/lib/learn/quizbank.ts")).toBe(true);
    expect(cases.some((c) => c.field === "summary $…$" && c.source === "webapp/src/lib/learn/quizbank.ts")).toBe(true);
    expect(cases.some((c) => c.field === "definitionEN $…$" && c.source === "webapp/src/lib/learn/glossary.ts")).toBe(true);
    expect(cases.some((c) => c.field === "definitionCS $…$" && c.source === "webapp/src/lib/learn/glossary.ts")).toBe(true);
    expect(cases.some((c) => c.field === "text $…$" && c.source === "webapp/src/lib/learn/timeline.ts")).toBe(true);
    expect(cases.some((c) => c.field === "text $…$" && c.source === "webapp/src/pages/ScientificAtlas.tsx")).toBe(true);
    expect(failures.join("\n\n")).toBe("");
    expect(warnings.join("\n")).toBe("");
  });
});
