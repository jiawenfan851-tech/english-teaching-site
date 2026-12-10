(() => {
  const activities = {
    primary: {
      stage: "小学", skill: "词汇 · 根据情境选词",
      prompt: "My shoes are wet. It is ___ outside.",
      options: ["sunny", "rainy", "dry"], answer: 1,
      explanation: "Wet 表示“湿的”。鞋子湿了，三个选项中 rainy（下雨的）最符合情境。"
    },
    middle: {
      stage: "初中", skill: "语法 · 根据时间选动词",
      prompt: "We ___ the science museum last Friday.",
      options: ["visit", "are visiting", "visited"], answer: 2,
      explanation: "Last Friday 指过去的时间。这次参观已经结束，所以 visit 用过去式 visited。"
    },
    high: {
      stage: "高中", skill: "阅读 · 判断句子间的关系",
      prompt: "The route was longer. ___, it was safer for cyclists.",
      options: ["However", "For example", "Therefore"], answer: 0,
      explanation: "前一句说路线更长，后一句指出它更安全。两个评价形成转折，用 However。"
    }
  };
  const levels = document.querySelector(".sample-levels");
  const options = document.querySelector("#sampleOptions");
  const feedback = document.querySelector("#sampleFeedback");
  let activity;

  function showActivity(stage) {
    activity = activities[stage];
    levels.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.sample === stage));
    });
    document.querySelector("#sampleSkill").textContent = activity.skill;
    document.querySelector("#samplePrompt").textContent = activity.prompt;
    const more = document.querySelector("#sampleMore");
    more.href = "./learn.html?stage=" + stage + "#grammar";
    more.textContent = "进入" + activity.stage + "知识库 →";
    feedback.textContent = "";
    options.replaceChildren(...activity.options.map((label, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.lang = "en";
      button.textContent = label;
      button.addEventListener("click", () => {
        const correct = index === activity.answer;
        for (const option of options.children) option.disabled = true;
        options.children[activity.answer].classList.add("correct");
        if (!correct) button.classList.add("wrong");
        feedback.textContent = (correct ? "答对了。" : "正确答案是 " + activity.options[activity.answer] + "。") + activity.explanation;
      });
      return button;
    }));
  }

  levels.addEventListener("click", event => {
    const button = event.target.closest("[data-sample]");
    if (button) showActivity(button.dataset.sample);
  });
  showActivity("middle");
})();
