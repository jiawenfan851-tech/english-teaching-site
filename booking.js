(function () {
  "use strict";

  const FORM = document.querySelector("#contactForm");
  const STATUS = document.querySelector("#bookingStatus");
  if (!FORM || !STATUS) return;

  const submitButton = FORM.querySelector('button[type="submit"]');
  const trialDate = FORM.elements.namedItem("希望试听日期");
  const wechat = FORM.elements.namedItem("微信号");
  const optionalContact = FORM.elements.namedItem("联系电话或邮箱");
  const configuredEndpoint = (FORM.dataset.bookingEndpoint || "").trim();
  const staticHost = location.protocol === "file:" || location.hostname.endsWith(".github.io") ||
    ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const useProvider = !configuredEndpoint || (staticHost && configuredEndpoint === "./api/booking");
  const endpoint = useProvider ? FORM.action : configuredEndpoint;
  const fallback = document.querySelector("#bookingFallback");
  const mailLink = document.querySelector("#bookingMailLink");
  const manualText = document.querySelector("#manualBookingText");
  const teacherEmail = "jiawenfan851@gmail.com";
  const originalButtonText = "提交预约";
  submitButton.textContent = originalButtonText;
  let isSubmitting = false;

  function getLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function setMinimumTrialDate() {
    if (trialDate) trialDate.min = getLocalDateString(new Date());
  }

  function exceedsMaxLength(field) {
    return field.maxLength > 0 && field.value.length > field.maxLength;
  }

  function validateWechat() {
    if (!wechat) return true;
    let message = "";
    if (!wechat.value.trim()) message = "请填写微信号。";
    else if (exceedsMaxLength(wechat)) message = `微信号不能超过 ${wechat.maxLength} 个字符。`;
    wechat.setCustomValidity(message);
    return !message;
  }

  function validateOptionalContact() {
    if (!optionalContact) return true;
    const value = optionalContact.value.trim();
    let message = "";
    if (exceedsMaxLength(optionalContact)) {
      message = `联系电话或邮箱不能超过 ${optionalContact.maxLength} 个字符。`;
    } else if (value) {
      const phone = value.replace(/[ -]/g, "");
      const isPhone = /^(?:\+?86)?1[3-9]\d{9}$/.test(phone);
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!isPhone && !isEmail) message = "请输入有效的手机号码或邮箱地址，也可以留空。";
    }
    optionalContact.setCustomValidity(message);
    return !message;
  }

  function showStatus(message, state) {
    STATUS.className = `booking-status booking-status--${state}`;
    STATUS.textContent = message;
  }

  function bookingDetails() {
    const ignored = new Set(["subject", "_gotcha", "信息使用确认"]);
    const lines = ["Bright English 试听预约", ""];
    new FormData(FORM).forEach((value, key) => {
      if (!ignored.has(key) && String(value).trim()) lines.push(`${key}：${String(value).trim()}`);
    });
    lines.push("", `提交时间：${new Date().toLocaleString("zh-CN")}`);
    return lines.join("\n");
  }

  async function copyDetails(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      return false;
    }
  }

  async function submitBooking(details) {
    const fields = Object.fromEntries(new FormData(FORM));
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(useProvider ? fields : { details, fields }),
        signal: controller.signal
      });
      if (!response.ok || (await response.json()).ok !== true) {
        throw new Error("Booking was not confirmed");
      }
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  function prepareEmail(details, message) {
    mailLink.href = `mailto:${teacherEmail}?subject=${encodeURIComponent("新的英语课程预约")}&body=${encodeURIComponent(details)}`;
    manualText.value = details;
    manualText.hidden = true;
    fallback.hidden = false;
    showStatus(message, "uncertain");
  }

  document.querySelector("#copyBookingDetails").addEventListener("click", async () => {
    if (await copyDetails(manualText.value)) {
      showStatus("预约内容已复制，可以粘贴到邮件中发给老师。", "pending");
    } else {
      manualText.hidden = false;
      manualText.focus();
      manualText.select();
      showStatus("请复制下方的预约内容，并通过邮件发给老师。", "pending");
    }
  });

  function clearBookingFeedback() {
    fallback.hidden = true;
    manualText.value = "";
    mailLink.removeAttribute("href");
    STATUS.textContent = "";
    STATUS.className = "booking-status";
  }

  FORM.addEventListener("input", clearBookingFeedback);
  const bookingPanel = document.querySelector("#contact");
  function openLinkedBooking() {
    if (["#contact", "#courses"].includes(location.hash)) bookingPanel.open = true;
  }
  document.querySelectorAll('a[href="#contact"]').forEach(link => {
    link.addEventListener("click", () => { bookingPanel.open = true; });
  });
  window.addEventListener("hashchange", openLinkedBooking);
  openLinkedBooking();

  setMinimumTrialDate();
  wechat?.addEventListener("input", validateWechat);
  optionalContact?.addEventListener("input", validateOptionalContact);

  FORM.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting || !submitButton) return;
    if (!validateWechat() || !validateOptionalContact() || !FORM.checkValidity()) {
      FORM.reportValidity();
      return;
    }

    clearBookingFeedback();
    const details = bookingDetails();
    isSubmitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "提交中…";
    FORM.setAttribute("aria-busy", "true");

    try {
      await submitBooking(details);
      FORM.reset();
      setMinimumTrialDate();
      showStatus("预约已接收，老师将与你确认时间。", "success");
    } catch (_) {
      prepareEmail(details, "暂未确认提交。请保留此页，或通过邮件联系老师。");
    } finally {
      FORM.removeAttribute("aria-busy");
      isSubmitting = false;
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }
  });
})();
