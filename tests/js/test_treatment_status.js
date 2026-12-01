const test = require("node:test");
const assert = require("node:assert/strict");
const treatment = require("../../web/assets/treatment-status.js");

test("prioriza pendente, depois em andamento, concluída e neutra", () => {
  assert.equal(treatment.summarize([{ state: "completed" }, { state: "pending" }]).status, "pending");
  assert.equal(treatment.summarize([{ state: "completed" }, { state: "in_progress" }]).status, "in_progress");
  assert.equal(treatment.summarize([{ state: "completed" }]).status, "completed");
  assert.equal(treatment.summarize([]).status, "none");
});

test("produz rótulos operacionais em português", () => {
  assert.equal(treatment.label("pending"), "Não iniciada");
  assert.equal(treatment.label("in_progress"), "Em tratamento");
  assert.equal(treatment.label("completed"), "Concluída");
  assert.equal(treatment.label("none"), "Sem tratativas");
});
