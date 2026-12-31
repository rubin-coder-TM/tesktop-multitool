"use strict";
const raw = "https://raw.githubusercontent.com/rubin-coder-TM/tesktop-multitool/main/";
const $ = id => document.getElementById(id);
let category = "all";
let stableVersion = "6.3.0";
let setupAsset = null, setupChecked = false, setupGeneration = 0;
const releaseBase = "https://github.com/rubin-coder-TM/tesktop-multitool/releases/download/";
const assetURL = version => releaseBase + "installer-" + version + "/Tesktop_Setup_" + version + ".exe";
function syncSetup() {
 const button=$("setup-download"), zip=$("stable-download"), hero=$("hero-download"), note=$("hero-download-note"), status=$("setup-status");
 const available=setupAsset !== null;
 button.hidden=!available; $("setup-checksum").hidden=!available;
 zip.classList.toggle("secondary",available);zip.classList.toggle("primary",!available);
 if(available){button.href=assetURL(stableVersion);button.textContent="↓ Скачать установщик EXE";$("setup-checksum").href=releaseBase+"installer-"+stableVersion+"/Tesktop_Setup_"+stableVersion+".sha256.txt";hero.href=button.href;note.textContent="Windows · EXE-установщик · основной канал";status.textContent="Установщик без цифровой подписи.";}
 else {hero.href=zip.href;note.textContent="Windows · ZIP-архив · основной канал";status.textContent=setupChecked?"EXE пока не подтверждён. Можно скачать ZIP.":"Проверяем доступность EXE. ZIP доступен.";}
}
async function checkSetup(){
 const generation=++setupGeneration, v=stableVersion;
 setupAsset=null;setupChecked=false;syncSetup();
 try{
  const response=await fetch("https://api.github.com/repos/rubin-coder-TM/tesktop-multitool/releases/tags/installer-"+v,{cache:"no-cache",credentials:"omit"});
  if(!response.ok)return;
  const r=await response.json();
  if(generation!==setupGeneration||r.draft!==false||r.tag_name!=="installer-"+v||!Array.isArray(r.assets))return;
  const asset=r.assets.find(a=>a.name==="Tesktop_Setup_"+v+".exe"&&a.state==="uploaded"&&a.browser_download_url===assetURL(v)&&Number.isSafeInteger(a.size)&&a.size>1000000&&a.size<50000000);
  const checksum=r.assets.find(a=>a.name==="Tesktop_Setup_"+v+".sha256.txt"&&a.state==="uploaded");
  if(asset&&checksum)setupAsset=asset;
 }catch{} finally{if(generation===setupGeneration){setupChecked=true;syncSetup();}}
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
    if(stableVersion !== version){stableVersion=version;checkSetup();}else{syncSetup();}
    $("latest-title").textContent = version + " — " + data.name;
    if (Array.isArray(data.changes)) {
      const changes = data.changes.filter(x => typeof x === "string" && x.length && x.length <= 1000).slice(0, 30);
      if (changes.length) $("latest-changes").replaceChildren(...changes.map(change => {
        const li = document.createElement("li"); li.textContent = change; return li;
      }));
    }
    const detail = document.querySelector(".current .text-link");
    detail.href = "https://github.com/rubin-coder-TM/tesktop-multitool/blob/main/RELEASE_"+version+".md";
    detail.textContent = "Подробнее о "+version+" ↗";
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
  status.firstChild.textContent = count === 2 ? "Данные обеих версий получены из репозитория. " : count === 1 ? "Один канал обновлён из репозитория, для другого показаны сохранённые данные. " : "Не удалось проверить версии. Показаны сохранённые данные при публикации сайта. ";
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
