const copyButton = document.querySelector("[data-copy-value]");
const copyLabel = copyButton?.querySelector("[data-copy-label]");
const copyStatus = document.querySelector("#copy-status");

let resetTimer;

async function copyText(value) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const input = document.createElement("textarea");
  input.value = value;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.append(input);
  input.select();

  const copied = document.execCommand("copy");
  input.remove();

  if (!copied) {
    throw new Error("Copy command failed");
  }
}

function setCopyState(state, label, announcement) {
  clearTimeout(resetTimer);
  copyButton.dataset.state = state;
  copyLabel.textContent = label;
  copyStatus.textContent = announcement;

  resetTimer = window.setTimeout(() => {
    delete copyButton.dataset.state;
    copyLabel.textContent = "复制";
    copyStatus.textContent = "";
  }, 2400);
}

copyButton?.addEventListener("click", async () => {
  try {
    await copyText(copyButton.dataset.copyValue);
    setCopyState("success", "已复制", "QQ群号已复制");
  } catch {
    setCopyState("error", "复制失败", "复制失败，请手动复制群号");
  }
});

const historyYears = document.querySelectorAll(".history-year");
let historyScrollTimer;

historyYears.forEach((year) => {
  const summary = year.querySelector("summary");

  summary?.addEventListener("click", () => {
    clearTimeout(historyScrollTimer);
    historyScrollTimer = window.setTimeout(() => {
      if (year.open) {
        const root = document.documentElement;
        const previousScrollBehavior = root.style.scrollBehavior;
        root.style.scrollBehavior = "auto";
        window.scrollTo(0, window.scrollY + summary.getBoundingClientRect().top - 16);
        root.style.scrollBehavior = previousScrollBehavior;
      }
    }, 50);
  });
});
