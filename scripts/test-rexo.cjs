const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith("@/") ? path.join(process.cwd(), name.slice(2)) : name, ...args);
};
require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  module._compile(output, filename);
};

const { localAnswer, relevantReferences, responseFormat } = require("../lib/rexoKnowledge.ts");
assert.equal(responseFormat("Explain in point wise"), "points");
assert.equal(responseFormat("Answer in paragraphs"), "paragraph");
assert.match(localAnswer("Show me all AI classes in point wise"), /- AI Fundamentals\n- Data Handling/);
assert.match(localAnswer("What topics are in Data Analysis?"), /Finding patterns in data/);
assert.match(localAnswer("What is machine learning in point wise"), /^- /);
assert.equal(localAnswer("What is machine learning without training data?"), null);
assert.match(relevantReferences("Explain the Data Analysis class"), /\/classes\/data-analysis/);
assert.equal(relevantReferences("Write a poem about a moonlit lake"), "");
console.log("ReXo knowledge tests passed.");
