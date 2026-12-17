/* دکتر فریدون نوری - v3 */

// v4: سؤال‌های رسمی اینجا اضافه می‌شوند.
// نمونه ساختار: schema: { title: "...", options: [...], questions: [{ id: "q1", text: "..." }] }
const TESTS = {};

(function initIntake() {
  "use strict";
  const form = document.getElementById("intakeForm");
  if (!form) return;

  const $ = (id) => document.getElementById(id);
  const steps = Array.from(form.querySelectorAll(".intake-step"));
  const pills = Array.from(document.querySelectorAll(".step-pill"));
  const prevBtn = $("prevStepBtn");
  const nextBtn = $("nextStepBtn");
  const submitBtn = $("submitIntakeBtn");
  const copyBtn = $("copySummaryBtn");
  const summaryBox = $("intakeSummary");
  const status = $("formStatus");
  let current = 0;

  // مخفی‌سازی اولیه HTML با style انجام شده؛ از اینجا به بعد با hidden
  [...steps, prevBtn, nextBtn, submitBtn, copyBtn, summaryBox].forEach((el) => {
    el.style.display = "";
  });
  copyBtn.hidden = summaryBox.hidden = true;

  function showStep(index, moveFocus) {
    current = Math.max(0, Math.min(steps.length - 1, index));
    steps.forEach((step, i) => (step.hidden = i !== current));
    pills.forEach((pill, i) => {
      pill.classList.toggle("active", i === current);
      if (i === current) pill.setAttribute("aria-current", "step");
      else pill.removeAttribute("aria-current");
    });
    const last = current === steps.length - 1;
    prevBtn.hidden = current === 0;
    nextBtn.hidden = last;
    submitBtn.hidden = !last;
    if (moveFocus) {
      const heading = steps[current].querySelector("h2");
      heading.tabIndex = -1;
      heading.focus();
    }
  }

  function setError(field, message) {
    const group = field.closest(".form-group");
    let note = group.querySelector(".error");
    if (!message) {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
      if (note) note.remove();
      return;
    }
    if (!note) {
      note = document.createElement("span");
      note.className = "error";
      note.id = field.id + "-error";
      group.appendChild(note);
    }
    note.textContent = message;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", note.id);
  }

  // فاصله خالی هم «پرنشده» حساب می‌شود
  function isValid(field) {
    if (!field.required) return true;
    return field.type === "checkbox" ? field.checked : field.value.trim() !== "";
  }

  function validateStep(index) {
    let firstBad = null;
    steps[index].querySelectorAll("input, select, textarea").forEach((field) => {
      const ok = isValid(field);
      setError(field, ok ? "" : "پر کردن این مورد الزامی است.");
      if (!ok && !firstBad) firstBad = field;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  function buildSummary() {
    const lines = ["خلاصه پرسشنامه ارزیابی اولیه", "------------------------------"];
    form.querySelectorAll("input, select, textarea").forEach((field) => {
      if (field.type === "checkbox") return;
      const label = form.querySelector('label[for="' + field.id + '"]');
      const name = label.textContent.replace("*", "").trim();
      lines.push(name + ": " + (field.value.trim() || "—"));
    });
    return lines.join("\n");
  }

  function legacyCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.readOnly = true;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length); // Safari iOS
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }

  function report(ok) {
    status.textContent = ok ? "خلاصه کپی شد." : "کپی انجام نشد؛ متن را دستی انتخاب و کپی کنید.";
  }

  function goNext() {
    if (validateStep(current)) showStep(current + 1, true);
  }

  prevBtn.addEventListener("click", () => showStep(current - 1, true));
  nextBtn.addEventListener("click", goNext);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (current < steps.length - 1) return goNext(); // کلید Enter
    for (let i = 0; i < steps.length; i++) {
      showStep(i);
      if (!validateStep(i)) return;
    }
    summaryBox.textContent = buildSummary();
    summaryBox.hidden = copyBtn.hidden = false;
    status.textContent = "خلاصه آماده است.";
    summaryBox.focus();
  });

  // پس از هر تغییر، خلاصه قدیمی پنهان می‌شود
  function onEdit(event) {
    if (isValid(event.target)) setError(event.target, "");
    summaryBox.hidden = copyBtn.hidden = true;
    status.textContent = "";
  }
  form.addEventListener("input", onEdit);
  form.addEventListener("change", onEdit);

  copyBtn.addEventListener("click", () => {
    const text = summaryBox.textContent;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => report(true), () => report(legacyCopy(text)));
    } else {
      report(legacyCopy(text));
    }
  });

  showStep(0);
})();
