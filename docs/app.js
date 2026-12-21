"use strict";
const raw = "https://raw.githubusercontent.com/rubin-coder-TM/tesktop-multitool/main/";
const $ = id => document.getElementById(id);
let category = "all";
let stableVersion = "6.2.0";
let setupAsset = {}; // Verified installer release; size fetched from GitHub.
let setupChecked = true;
const setupURL = "https://github.com/rubin-coder-TM/tesktop-multitool/releases/download/installer-6.2.0/Tesktop_Setup_6.2.0.exe";
function syncSetup() {
  const button = $("setup-download");
  const zip = $("stable-download");
  const hero = $("hero-download");
  const note = $("hero-download-note");
  const status = $("setup-status");
  const available = stableVersion === "6.2.0" && setupAsset !== null;
  button.hidden = !available;
  $("setup-checksum").hidden = !available;
  zip.classList.toggle("secondary", available);
  zip.classList.toggle("primary", !available);
  if (available) {
    button.href = setupURL;
    button.textContent = "↓ Скачать установщик EXE" + (Number.isSafeInteger(setupAsset.size) ? " · " + (setupAsset.size / 1000000).toLocaleString("ru", {maximumFractionDigits:2}) + " МБ" : "");
    hero.href = setupURL;
    note.textContent = "Windows · EXE-установщик · основной канал";
    status.textContent = "Один файл, без ручной распаковки. Установщик 6.2.0 без цифровой подписи.";
  } else {
    hero.href = zip.href;
    note.textContent = "Windows · ZIP-архив · основной канал";
    status.textContent = stableVersion !== "6.2.0" ? "Для новой версии доступен ZIP." : setupChecked ? "Установщик EXE пока не подтверждён. Можно скачать ZIP." : "Проверяю доступность установщика EXE…";
  }
}
async function checkSetup() {
  try {
    const response = await fetch("https://api.github.com/repos/rubin-coder-TM/tesktop-multitool/releases/tags/installer-6.2.0", {cache:"no-cache", credentials:"omit"});
    if (response.status === 404) { setupAsset = null; return; }
    if (!response.ok) throw new Error("Installer status unavailable");
    const release = await response.json();
    if (release.draft !== false || release.tag_name !== "installer-6.2.0" || !Array.isArray(release.assets)) throw new Error("Invalid release");
    const asset = release.assets.find(a => a.name === "Tesktop_Setup_6.2.0.exe" && a.state === "uploaded" && a.browser_download_url === setupURL && Number.isSafeInteger(a.size) && a.size > 1000000 && a.size < 50000000);
    if (!asset) { setupAsset = null; return; }
    setupAsset = asset;
  } catch { /* Retain the last verified release when the API is unavailable. */ }
  finally { setupChecked = true; syncSetup(); }
}
checkSetup();
function filterTools() {
  const query = $("tool-search").value.trim().toLocaleLowerCase("ru");
  let visible = 0;
  document.querySelectorAll(".tool").forEach(card => {
    const matches = (category === "all" || card.dataset.category === category) && card.textContent.toLocaleLowerCase("ru").includes(query);
    card.hidden = !matches;
    if (matches) visible++;
  });
  $("no-results").hidden = visible !== 0;
}
document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  category = button.dataset.category;
  document.querySelectorAll(".filter").forEach(item => {
    item.classList.toggle("active", item === button);
    item.setAttribute("aria-pressed", String(item === button));
  });
  filterTools();
}));
$("tool-search").addEventListener("input", filterTools);
function validFeed(data, channel) {
  return data && data.format === (channel === "stable" ? "TesktopUpdateV1" : "TesktopBetaInfoV1")
    && typeof data.version === "string" && /^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(data.version)
    && typeof data.name === "string" && data.name.length > 0 && data.name.length < 120
    && typeof data.package === "string" && /^releases\/Tesktop_multitool_[\w.\-]+\.zip$/.test(data.package)
    && typeof data.sha256 === "string" && /^[a-f0-9]{64}$/i.test(data.sha256)
    && Number.isSafeInteger(data.size) && data.size > 0
    && (channel !== "beta" || (data.channel === "beta" && typeof data.displayVersion === "string" && data.displayVersion.length < 35));
}
function renderFeed(data, channel) {
  if (!validFeed(data, channel)) throw new Error("Invalid manifest");
  const version = channel === "beta" ? data.displayVersion : data.version;
  $(channel + "-version").textContent = version;
  $(channel + "-name").textContent = data.name;
  $(channel + "-hash").textContent = data.sha256;
  const link = $(channel + "-download");
  link.href = raw + data.package;
  link.textContent = "↓ Скачать " + (channel === "beta" ? "Beta" : "ZIP") + " · " + (data.size / 1000000).toLocaleString("ru", {maximumFractionDigits:2}) + " МБ";
  if (channel === "stable") {
    $("hero-release").textContent = version + " · " + data.name;
    stableVersion = version;
    syncSetup();
    $("latest-title").textContent = version + " — " + data.name;
    if (Array.isArray(data.changes)) {
      const changes = data.changes.filter(x => typeof x === "string" && x.length && x.length <= 1000).slice(0, 30);
      if (changes.length) $("latest-changes").replaceChildren(...changes.map(change => {
        const li = document.createElement("li"); li.textContent = change; return li;
      }));
    }
    const detail = document.querySelector(".current .text-link");
    if (version !== "6.2.0") {
      detail.href = raw + "update.json";
      detail.textContent = "Данные текущего обновления ↗";
    }
  }
}
async function loadFeed(file, channel) {
  const response = await fetch(raw + file, {cache:"no-cache", credentials:"omit"});
  if (!response.ok) throw new Error("Feed unavailable");
  renderFeed(await response.json(), channel);
}
Promise.allSettled([loadFeed("update.json","stable"),loadFeed("beta.json","beta")]).then(results => {
  const status = $("feed-status");
  const count = results.filter(r => r.status === "fulfilled").length;
  status.firstChild.textContent = count === 2 ? "Данные обеих версий получены из репозитория. " : count === 1 ? "Один канал обновлён из репозитория, для другого показаны сохранённые данные. " : "Не удалось проверить версии. Показаны сохранённые данные от 21.12.2026. ";
});
document.querySelectorAll("[data-copy]").forEach(button => button.addEventListener("click", async () => {
  const value = $(button.dataset.copy).textContent;
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = "Скопировано";
  } catch {
    const range = document.createRange();
    range.selectNodeContents($(button.dataset.copy));
    const selection = window.getSelection();
    selection.removeAllRanges(); selection.addRange(range);
    button.textContent = "Выделено — нажми Ctrl+C";
  }
}));
