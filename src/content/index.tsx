import React from "react";
import { createRoot } from "react-dom/client";
import Sidebar from "../sidebar/Sidebar";

const SIDEBAR_ID = "persent-extension-sidebar";
const SIDEBAR_TOGGLE_ID = "persent-extension-toggle";
const SIDEBAR_WIDTH = "380px";

/**
 * Updated Theme: Midnight Stealth
 */
const THEME = {
  bg: "#0f172a", // Slate 900
  surface: "#1e293b", // Slate 800
  buttonBg: "#1a1a1a", // Deep charcoal
  accent: "#10b981", // Emerald 500 (used for icons/hover)
  text: "#f8fafc",
  border: "rgba(255, 255, 255, 0.08)",
  shadow: "rgba(0, 0, 0, 0.5)",
};

/**
 * Logo SVG Component
 */
const LOGO_SVG = `<img src="${chrome.runtime.getURL("icons/icon128.png")}" width="45" height="45" style="border-radius:6px"/>`;

function injectSidebar(): void {
  if (document.getElementById(SIDEBAR_ID)) return;

  // ─── Inject Global Styles ──────────────────────────────────────────
  const styleSheet = document.createElement("style");
  styleSheet.innerText = `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700&display=swap');
    #${SIDEBAR_ID} * { box-sizing: border-box; }
  `;
  document.head.appendChild(styleSheet);

  // ─── Sidebar Container ─────────────────────────────────────────────
  const container = document.createElement("div");
  container.id = SIDEBAR_ID;
  container.style.cssText = `
    position: fixed;
    top: 0;
    right: -${SIDEBAR_WIDTH};
    width: ${SIDEBAR_WIDTH};
    height: 100vh;
    z-index: 2147483647;
    background: ${THEME.bg};
    box-shadow: -20px 0 60px ${THEME.shadow};
    display: flex;
    flex-direction: column;
    transition: right 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    font-family: 'Plus Jakarta Sans', sans-serif;
    border-left: 1px solid ${THEME.border};
  `;
  document.body.appendChild(container);

  // ─── Dark Minimalist Toggle ────────────────────────────────────────
  const toggle = document.createElement("button");
  toggle.id = SIDEBAR_TOGGLE_ID;
  toggle.innerHTML = LOGO_SVG;

  toggle.style.cssText = `
    position: fixed;
    bottom: 30px;
    right: 30px;
    z-index: 2147483646;
    background: transparent;
    border: none;
    width: 28px;
    height: 28px;
    border-radius: 0;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    box-shadow: none;
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  `;

  // Interaction Logic
  toggle.onmouseenter = () => {
    toggle.style.transform = "translateY(-2px)";
    toggle.style.filter = "drop-shadow(0 0 8px rgba(16, 185, 129, 0.5))";
  };
  toggle.onmouseleave = () => {
    toggle.style.transform = "translateY(0)";
    toggle.style.filter = "none";
  };

  document.body.appendChild(toggle);

  // ─── React Mount ───────────────────────────────────────────────────
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <Sidebar onClose={() => hideSidebar(container, toggle)} />
    </React.StrictMode>,
  );

  toggle.addEventListener("click", () => {
    const isVisible = container.style.right === "0px";
    isVisible ? hideSidebar(container, toggle) : showSidebar(container, toggle);
  });
}

function showSidebar(container: HTMLElement, toggle: HTMLElement): void {
  container.style.right = "0px";
  toggle.style.right = "404px";
  toggle.style.opacity = "0.6";
}

function hideSidebar(container: HTMLElement, toggle: HTMLElement): void {
  container.style.right = `-${SIDEBAR_WIDTH}`;
  toggle.style.right = "30px";
  toggle.style.opacity = "1";
}

// ─── Gmail Observer ──────────────────────────────────────────────────
function waitForGmail(): void {
  const observer = new MutationObserver(() => {
    const gmailReady = document.querySelector('[role="main"]');
    if (gmailReady) {
      observer.disconnect();
      injectSidebar();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", waitForGmail);
} else {
  waitForGmail();
}

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "TOGGLE_SIDEBAR") {
    const container = document.getElementById(SIDEBAR_ID);
    const toggle = document.getElementById(SIDEBAR_TOGGLE_ID);
    if (!container || !toggle) return;
    const isVisible = container.style.right === "0px";
    isVisible ? hideSidebar(container, toggle) : showSidebar(container, toggle);
  }
});

export {};
