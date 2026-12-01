"use strict";

(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.DutraTreatmentStatus = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  const labels = Object.freeze({
    pending: "Não iniciada", in_progress: "Em tratamento",
    completed: "Concluída", none: "Sem tratativas"
  });

  function summarize(items) {
    const counts = { pending: 0, in_progress: 0, completed: 0 };
    for (const item of items || []) {
      const state = Object.hasOwn(counts, item.state) ? item.state : "pending";
      counts[state] += 1;
    }
    const status = counts.pending ? "pending" : counts.in_progress ? "in_progress" :
      counts.completed ? "completed" : "none";
    return { status, ...counts, total: counts.pending + counts.in_progress + counts.completed };
  }

  return Object.freeze({ summarize, label: state => labels[state] || labels.none });
});
