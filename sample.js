(() => {
  const stages = { primary: "小学", middle: "初中", high: "高中" };
  const activities = {
    primary: [
      { skill: "天气词汇", prompt: "My shoes are wet. It is ___ outside.", options: ["sunny", "rainy", "dry"], answer: 1, note: "鞋子湿了，rainy 表示“下雨的”。" },
      { skill: "方位词", prompt: "The ball is under the desk. Where is it?", options: ["On the desk", "Behind the desk", "Below the desk"], answer: 2, note: "under the desk 指“在桌子下方”。" },
      { skill: "动物词汇", prompt: "Which animal has a long trunk?", options: ["An elephant", "A rabbit", "A duck"], answer: 0, note: "trunk 在这里指象鼻。" }
    ],
    middle: [
      { skill: "一般过去时", prompt: "We ___ the science museum last Friday.", options: ["visit", "are visiting", "visited"], answer: 2, note: "last Friday 表示过去，visit 用过去式 visited。" },
      { skill: "比较级", prompt: "My new bike is ___ than my old one.", options: ["lighter", "light", "lightest"], answer: 0, note: "than 引出比较对象，light 的比较级是 lighter。" },
      { skill: "现在完成时", prompt: "Lina has lived here ___ 2022.", options: ["for", "since", "during"], answer: 1, note: "since 接起始时间，for 接一段时间。" }
    ],
    high: [
      { skill: "转折关系", prompt: "The route was longer. ___, it was safer for cyclists.", options: ["However", "For example", "Therefore"], answer: 0, note: "“路更长”和“更安全”形成转折，用 However。" },
      { skill: "非限制性定语从句", prompt: "The painting, ___ was found in an attic, is now on display.", options: ["what", "which", "where"], answer: 1, note: "which 指代 the painting，在从句中作主语。" },
      { skill: "倒装句", prompt: "Only after the talk ___ how serious the issue was.", options: ["we realised", "we did realise", "did we realise"], answer: 2, note: "Only 加状语放在句首，主句用部分倒装。" }
    ]
  };
  const levels = document.querySelector(".sample-levels");
  const card = document.querySelector(".sample-card");
  const prompt = document.querySelector("#samplePrompt");
  const options = document.querySelector("#sampleOptions");
  const feedback = document.querySelector("#sampleFeedback");
  const more = document.querySelector("#sampleMore");
  const next = document.querySelector("#nextSample");
  const positions = { primary: 0, middle: 0, high: 0 };
  let stage = "middle";

  function render(animate = true) {
    const item = activities[stage][positions[stage]];
    for (const button of levels.children) button.setAttribute("aria-pressed", String(button.dataset.sample === stage));
    document.querySelector("#sampleSkill").textContent = item.skill;
    prompt.textContent = item.prompt;
    more.href = "./learn.html?stage=" + stage + "#grammar";
    more.textContent = "更多" + stages[stage] + "练习 →";
    feedback.textContent = "";
    options.replaceChildren(...item.options.map((label, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.lang = "en";
      button.textContent = label;
      button.addEventListener("click", () => {
        const correct = index === item.answer;
        for (const option of options.children) option.disabled = true;
        options.children[item.answer].classList.add("correct");
        if (!correct) button.classList.add("wrong");
        feedback.textContent = (correct ? "答对了。" : "答案是 " + item.options[item.answer] + "。") + item.note;
        next.focus({ preventScroll: true });
      });
      return button;
    }));
    if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      card.animate([{ opacity: .65, transform: "translateY(3px)" }, { opacity: 1, transform: "none" }], { duration: 165, easing: "ease-out" });
    }
  }

  levels.addEventListener("click", event => {
    const button = event.target.closest("[data-sample]");
    if (!button || button.dataset.sample === stage) return;
    stage = button.dataset.sample;
    render();
  });
  next.addEventListener("click", () => {
    positions[stage] = (positions[stage] + 1) % activities[stage].length;
    render();
  });
  render(false);
})();
