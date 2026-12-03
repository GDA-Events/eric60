(() => {
  "use strict";
  const form = document.getElementById("gate");
  const input = document.getElementById("password");
  const toggle = document.getElementById("toggle");
  const submit = document.getElementById("enter");
  const status = document.getElementById("status");
  let busy = false;

  toggle.addEventListener("click", () => {
    const visible = input.type === "password";
    input.type = visible ? "text" : "password";
    toggle.textContent = visible ? "Hide" : "Show";
    toggle.setAttribute("aria-pressed", String(visible));
    toggle.setAttribute("aria-label", visible ? "Hide password" : "Show password");
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    if (!window.isSecureContext || !window.crypto?.subtle) {
      status.textContent = "Please open this invitation using a current browser over HTTPS.";
      return;
    }
    busy = true;
    submit.disabled = true;
    input.removeAttribute("aria-invalid");
    status.textContent = "Opening your presentation…";
    let stage = "download";
    try {
      const response = await fetch("./proposal.bin", { cache: "no-store", credentials: "omit" });
      if (!response.ok) throw new Error("Download failed");
      const payload = new Uint8Array(await response.arrayBuffer());
      if (payload.length < 57 || new TextDecoder().decode(payload.slice(0, 8)) !== "GDAPRF01") throw new Error("Invalid package");
      const rounds = new DataView(payload.buffer).getUint32(8, false);
      if (rounds !== 600000) throw new Error("Invalid package");
      const salt = payload.slice(12, 28);
      const iv = payload.slice(28, 40);
      stage = "password";
      const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(input.value), "PBKDF2", false, ["deriveKey"]);
      const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: rounds, hash: "SHA-256" }, material, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv, tagLength: 128 }, key, payload.slice(40));
      const html = new TextDecoder("utf-8", { fatal: true }).decode(plain);
      if (!/^<!doctype html>/i.test(html)) throw new Error("Invalid document");
      input.value = "";
      document.open();
      document.write(html);
      document.close();
      const style = document.createElement("link");
      style.rel = "stylesheet";
      style.href = "./navigation.css";
      document.head.append(style);
      const navigation = document.createElement("script");
      navigation.src = "./navigation.js";
      document.body.append(navigation);
    } catch (error) {
      if (stage === "password") {
        status.textContent = "That password doesn't match. Please try again.";
        input.setAttribute("aria-invalid", "true");
        input.select();
        input.focus();
      } else {
        status.textContent = "The presentation could not be opened. Please check your connection and try again.";
      }
    } finally {
      busy = false;
      submit.disabled = false;
    }
  });
})();
