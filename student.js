(function () {
  "use strict";

  if (!window.StudentAuth?.isSessionActive()) {
    window.location.replace("./index.html?studentLogin=1&return=student.html");
    return;
  }

  const storageKey = "brightEnglishStudyV1";
  let state = {};

  try {
    state = JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch (_) {
    state = {};
  }

  const stageNames = { primary: "小学", middle: "初中", high: "高中", postgraduate: "考研", ielts: "雅思" };
  const viewNames = { vocabulary: "词汇", grammar: "知识", review: "复习" };
  try {
    const last = JSON.parse(localStorage.getItem("brightEnglishLastLesson"));
    if (last && Object.hasOwn(stageNames, last.stage) && Object.hasOwn(viewNames, last.view)) {
      const query = new URLSearchParams({ stage: last.stage });
      if (last.view === "grammar" && last.topic) query.set("topic", last.topic);
      const resume = document.querySelector("#resumeStudy");
      resume.href = "./learn.html?" + query + "#" + last.view;
      resume.textContent = "继续上次学习 →";
      document.querySelector("#resumeHint").textContent = "上次学习 · " + stageNames[last.stage] + " · " + viewNames[last.view];
    }
  } catch (_) {
    // A missing or obsolete bookmark leaves the stage selector available.
  }

  const totals = {
    known: Array.isArray(state.known) ? state.known.length : 0,
    review: Array.isArray(state.review) ? state.review.length : 0,
    saved: Array.isArray(state.saved) ? state.saved.length : 0,
    grammarDone: Array.isArray(state.grammarDone) ? state.grammarDone.length : 0
  };

  document.querySelector("#studentName").textContent = window.StudentAuth.getSession()?.username || "FJW";
  document.querySelector("#knownTotal").textContent = totals.known;
  document.querySelector("#reviewTotal").textContent = totals.review;
  document.querySelector("#savedTotal").textContent = totals.saved;
  document.querySelector("#knowledgeTotal").textContent = totals.grammarDone;

  document.querySelector("#studentLogout").addEventListener("click", () => {
    window.StudentAuth.endSession();
    window.location.replace("./index.html");
  });
})();
