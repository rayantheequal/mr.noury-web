// Multi-step intake questionnaire handler for Dr. Fereydoun Nouri prototype
(function () {
  const form = document.getElementById("intakeForm");
  if (!form) return;

  const steps = Array.from(document.querySelectorAll(".intake-step"));
  const pills = Array.from(document.querySelectorAll(".step-pill"));
  const prevBtn = document.getElementById("prevStepBtn");
  const nextBtn = document.getElementById("nextStepBtn");
  const submitBtn = document.getElementById("submitIntakeBtn");
  const summaryBox = document.getElementById("intakeSummary");
  const copyBtn = document.getElementById("copySummaryBtn");

  let currentStep = 0;

  function showStep(index) {
    currentStep = Math.max(0, Math.min(steps.length - 1, index));
    steps.forEach((step, idx) => {
      step.style.display = idx === currentStep ? "block" : "none";
    });
    pills.forEach((pill, idx) => {
      pill.classList.toggle("active", idx === currentStep);
    });

    if (prevBtn) prevBtn.style.display = currentStep === 0 ? "none" : "inline-flex";
    if (nextBtn) nextBtn.style.display = currentStep === steps.length - 1 ? "none" : "inline-flex";
    if (submitBtn) submitBtn.style.display = currentStep === steps.length - 1 ? "inline-flex" : "none";
  }

  function buildSummaryText() {
    const data = new FormData(form);
    const getVal = (key) => (data.get(key) || "").toString().trim() || "—";

    return [
      "خلاصه پرسشنامه ارزیابی اولیه (پیش‌نمونه)",
      "----------------------------------------",
      "نام و نام خانوادگی: " + getVal("fullName"),
      "سن / محدوده سنی: " + getVal("ageRange"),
      "محل سکونت / اختلاف ساعت: " + getVal("locationTz"),
      "حوزه اصلی مراجعه: " + getVal("focusArea"),
      "الگوهای تکراری و ذهنیت: " + getVal("patterns"),
      "وضعیت روابط و کار/درآمد: " + getVal("lifeContext"),
      "ترجیح زمان جلسه آنلاین (گوگل میت): " + getVal("sessionPref"),
      "توضیحات تکمیلی: " + getVal("notes")
    ].join("\n");
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => showStep(currentStep - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => showStep(currentStep + 1));
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (summaryBox) {
      summaryBox.style.display = "block";
      summaryBox.textContent = buildSummaryText();
      summaryBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    if (copyBtn) {
      copyBtn.style.display = "inline-flex";
    }
  });

  if (copyBtn && summaryBox) {
    copyBtn.addEventListener("click", function () {
      const text = summaryBox.textContent || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          copyBtn.textContent = "خلاصه کپی شد";
          setTimeout(() => {
            copyBtn.textContent = "کپی متن خلاصه";
          }, 2000);
        });
      }
    });
  }

  showStep(0);
})();
