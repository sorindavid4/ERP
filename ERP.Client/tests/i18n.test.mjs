import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { createInstance } from "i18next";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const localeDirectory = new URL("src/i18n/locales/ro/", root);
const resources = Object.fromEntries(fs.readdirSync(localeDirectory).filter(file => file.endsWith(".json")).map(file => [
  path.basename(file, ".json"), JSON.parse(fs.readFileSync(new URL(file, localeDirectory), "utf8")),
]));
const i18n = createInstance();
await i18n.init({ lng: "ro", fallbackLng: "ro", defaultNS: "common", resources: { ro: resources }, interpolation: { escapeValue: false } });
const sourceDirectory = new URL("src/", root);
const sources = fs.readdirSync(sourceDirectory, { recursive: true }).filter(file => /\.tsx?$/.test(file)).map(file => ({
  file: file.replaceAll("\\", "/"),
  ast: ts.createSourceFile(file, fs.readFileSync(new URL(file.replaceAll("\\", "/"), sourceDirectory), "utf8"), ts.ScriptTarget.Latest, true),
}));
const walk = (node, visit) => { visit(node); ts.forEachChild(node, child => walk(child, visit)); };

test("all static translation keys and configured label keys exist", () => {
  const missing = [];
  for (const { file, ast } of sources) {
    let namespace = "common";
    walk(ast, node => {
      if (ts.isCallExpression(node) && node.expression.getText(ast) === "useTranslation" && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) namespace = node.arguments[0].text;
    });
    const check = (key, ns = namespace) => {
      if (!i18n.exists(key, { ns, count: 1 })) missing.push(`${file}: ${ns}:${key}`);
    };
    walk(ast, node => {
      if (ts.isCallExpression(node) && ["t", "i18n.t"].includes(node.expression.getText(ast)) && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) {
        check(node.arguments[0].text);
      }
      if (ts.isPropertyAssignment(node) && ts.isStringLiteral(node.initializer)) {
        const name = node.name.getText(ast);
        if (["labelKey", "messageKey", "titleKey"].includes(name)) {
          check(node.initializer.text, file.includes("/slaughters/") ? "slaughter" : "common");
        }
        if (file.endsWith("weightCategories.ts") && name === "label") check(node.initializer.text, "reports");
      }
    });
  }
  assert.deepEqual(missing, []);
});

test("UI text and accessible labels are read from translations", () => {
  const untranslated = [];
  const displayAttributes = new Set(["title", "subTitle", "label", "placeholder", "aria-label", "alt", "message", "description", "okText", "cancelText"]);
  for (const { file, ast } of sources) {
    walk(ast, node => {
      if (ts.isJsxText(node) && /\p{L}/u.test(node.text)) untranslated.push(`${file}: ${node.text.trim()}`);
      if (ts.isJsxAttribute(node) && displayAttributes.has(node.name.getText(ast)) && node.initializer && ts.isStringLiteral(node.initializer) && /\p{L}/u.test(node.initializer.text)) {
        untranslated.push(`${file}: ${node.name.getText(ast)}=${node.initializer.text}`);
      }
      if (ts.isPropertyAssignment(node) && displayAttributes.has(node.name.getText(ast)) && ts.isStringLiteral(node.initializer) && /\p{L}/u.test(node.initializer.text) && !/^\w+(\.\w+)+$/.test(node.initializer.text)) {
        untranslated.push(`${file}: ${node.name.getText(ast)}=${node.initializer.text}`);
      }
    });
  }
  assert.deepEqual(untranslated, []);
});

test("Romanian counts and dynamic shipment labels interpolate correctly", () => {
  assert.equal(i18n.t("carcasses.count", { ns: "slaughter", count: 1 }), "1 carcasă");
  assert.equal(i18n.t("carcasses.count", { ns: "slaughter", count: 2 }), "2 carcase");
  assert.equal(i18n.t("carcasses.count", { ns: "slaughter", count: 20 }), "20 de carcase");
  assert.equal(i18n.t("shipments.option", { ns: "slaughter", lotNumber: "LOT-1", supplierName: "Ferma Exemplu", count: 1 }), "LOT-1 — Ferma Exemplu (1 animal disponibil)");
  assert.equal(i18n.t("carcasses.cardTitle", { ns: "slaughter", number: 3 }), "Carcasă 3");
});
