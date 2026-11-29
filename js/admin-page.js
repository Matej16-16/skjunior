// ==============================================================
// ŠK JUNIOR - JAVASCRIPT PRE VIZUÁLNU ADMINISTRÁCIU (ADMIN-PAGE.JS)
// ==============================================================

let currentData = getClubData();
let activeTeamKey = "a-tim";

// --------------------------------------------------------------
// AUTENTIFIKÁCIA & PRIHLÁSENIE DO ADMINISTRÁCIE
// Meno: admin | Heslo: admin123
// --------------------------------------------------------------
function checkAdminAuth() {
  const isAuth = sessionStorage.getItem("sk_junior_admin_auth") === "true";
  const loginScreen = document.getElementById("admin-login-screen");
  const adminApp = document.getElementById("admin-app");

  if (isAuth) {
    if (loginScreen) loginScreen.classList.add("hidden");
    if (adminApp) adminApp.classList.remove("hidden");
    return true;
  } else {
    if (loginScreen) loginScreen.classList.remove("hidden");
    if (adminApp) adminApp.classList.add("hidden");
    return false;
  }
}

function handleAdminLogin(event) {
  if (event) event.preventDefault();
  const userInput = document.getElementById("login-username");
  const passInput = document.getElementById("login-password");
  const errorBox = document.getElementById("login-error-msg");

  const user = userInput ? userInput.value.trim() : "";
  const pass = passInput ? passInput.value.trim() : "";

  if (user === "admin" && pass === "admin123") {
    sessionStorage.setItem("sk_junior_admin_auth", "true");
    if (errorBox) errorBox.classList.add("hidden");
    checkAdminAuth();
    initAdminData();
  } else {
    if (errorBox) errorBox.classList.remove("hidden");
    if (passInput) {
      passInput.value = "";
      passInput.focus();
    }
  }
}

function logoutAdmin() {
  sessionStorage.removeItem("sk_junior_admin_auth");
  location.reload();
}

function togglePasswordVisibility() {
  const passInput = document.getElementById("login-password");
  const icon = document.getElementById("password-toggle-icon");
  if (!passInput || !icon) return;

  if (passInput.type === "password") {
    passInput.type = "text";
    icon.classList.remove("fa-eye");
    icon.classList.add("fa-eye-slash");
  } else {
    passInput.type = "password";
    icon.classList.remove("fa-eye-slash");
    icon.classList.add("fa-eye");
  }
}

function initAdminData() {
  initAdminTabs();
  loadClubInfoForm();
  loadAdminTeamData(activeTeamKey);
  loadMatchesCenterForm();
  renderAdminMatchesList();
  renderAdminArticlesList();
  renderAdminGalleryList();
  renderAdminPartnersList();
  renderAdminManagementList();
  renderAdminHistoryList();
  initImageUploaders();
  initAdminArticleEditor();
}

document.addEventListener("DOMContentLoaded", () => {
  if (checkAdminAuth()) {
    initAdminData();
  }
});

// --------------------------------------------------------------
// SPRÁVA NAHRÁVANIA OBRÁZKOV (SÚBORY & NÁHĽADY)
// --------------------------------------------------------------
function setupImageUploader(fileInputId, textInputId, previewBoxId, previewImgId, fileNameId) {
  const fileInput = document.getElementById(fileInputId);
  const textInput = document.getElementById(textInputId);
  const previewBox = document.getElementById(previewBoxId);
  const previewImg = document.getElementById(previewImgId);
  const fileNameSpan = document.getElementById(fileNameId);

  if (!fileInput || !textInput) return;

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Vyberte prosím platný súbor obrázka (PNG, JPG, SVG, WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const dataUrl = loadEvent.target.result;
      textInput.value = dataUrl;
      if (previewImg) previewImg.src = dataUrl;
      if (fileNameSpan) fileNameSpan.textContent = file.name;
      if (previewBox) previewBox.classList.remove("hidden");
      if (textInputId === "art-image") updateArticleImagePreviewFit();
    };
    reader.readAsDataURL(file);
  });

  textInput.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    if (val && (val.startsWith("http://") || val.startsWith("https://") || val.startsWith("data:image/"))) {
      if (previewImg) previewImg.src = val;
      if (fileNameSpan) fileNameSpan.textContent = "URL obrázka";
      if (previewBox) previewBox.classList.remove("hidden");
    } else if (!val) {
      if (previewBox) previewBox.classList.add("hidden");
    }
    if (textInputId === "art-image") updateArticleImagePreviewFit();
  });
}

function clearImageUploader(fileInputId, textInputId, previewBoxId, previewImgId) {
  const fileInput = document.getElementById(fileInputId);
  const textInput = document.getElementById(textInputId);
  const previewBox = document.getElementById(previewBoxId);
  const previewImg = document.getElementById(previewImgId);

  if (fileInput) fileInput.value = "";
  if (textInput) textInput.value = "";
  if (previewImg) previewImg.src = "";
  if (previewBox) previewBox.classList.add("hidden");
}

function clearPartnerLogoInput() {
  clearImageUploader("part-logo-file", "part-logo", "part-logo-preview-box", "part-logo-preview-img");
}

function updateArticleImagePreviewFit() {
  const textInput = document.getElementById("art-image");
  const fitSelect = document.getElementById("art-image-fit");
  const livePreview = document.getElementById("art-image-live-preview");
  const livePreviewBg = document.getElementById("art-image-live-preview-bg");
  const badge = document.getElementById("art-image-fit-badge");

  if (!livePreview) return;

  const imgSrc = (textInput && textInput.value.trim()) ? textInput.value.trim() : "SK_Junior_logo.jpg";
  const fit = fitSelect ? fitSelect.value : "contain";

  livePreview.src = imgSrc;
  if (livePreviewBg) {
    livePreviewBg.style.backgroundImage = `url('${imgSrc}')`;
  }

  livePreview.className = "relative z-10 w-full h-full mx-auto transition-all duration-200";

  if (fit === "contain") {
    livePreview.classList.add("object-contain");
    if (badge) badge.innerText = "Náhľad: Celá fotka bez orezania (Celá tvár)";
  } else if (fit === "top") {
    livePreview.classList.add("object-cover", "object-top");
    if (badge) badge.innerText = "Náhľad: Zamerané na tvár / Vrch fotky";
  } else if (fit === "bottom") {
    livePreview.classList.add("object-cover", "object-bottom");
    if (badge) badge.innerText = "Náhľad: Zamerané na spodok";
  } else {
    livePreview.classList.add("object-cover", "object-center");
    if (badge) badge.innerText = "Náhľad: Stred fotky";
  }
}

function clearArticleImageInput() {
  clearImageUploader("art-image-file", "art-image", "art-image-preview-box", "art-image-preview-img");
  const fitSelect = document.getElementById("art-image-fit");
  if (fitSelect) fitSelect.value = "contain";
  updateArticleImagePreviewFit();
}

function clearGalleryImageInput() {
  clearImageUploader("gal-file", "gal-url", "gal-preview-box", "gal-preview-img");
}

function initImageUploaders() {
  setupImageUploader("part-logo-file", "part-logo", "part-logo-preview-box", "part-logo-preview-img", "part-logo-file-name");
  setupImageUploader("art-image-file", "art-image", "art-image-preview-box", "art-image-preview-img", "art-image-file-name");
  setupImageUploader("gal-file", "gal-url", "gal-preview-box", "gal-preview-img", "gal-file-name");
}

// --------------------------------------------------------------
// 1. PREPÍNANIE ZÁLOŽIEK
// --------------------------------------------------------------
function switchTab(tabId) {
  document.querySelectorAll(".admin-panel").forEach(panel => {
    panel.classList.add("hidden");
  });
  const targetPanel = document.getElementById(`panel-${tabId}`);
  if (targetPanel) {
    targetPanel.classList.remove("hidden");
  }

  document.querySelectorAll("#admin-nav-tabs .nav-tab").forEach(tab => {
    tab.classList.remove("nav-tab-active");
  });
  const targetTab = document.getElementById(`nav-tab-${tabId}`);
  if (targetTab) {
    targetTab.classList.add("nav-tab-active");
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function initAdminTabs() {
  const hash = window.location.hash.replace("#", "");
  if (hash && document.getElementById(`panel-${hash}`)) {
    switchTab(hash);
  }
}

// --------------------------------------------------------------
// 2. KLUBOVÉ ÚDAJE
// --------------------------------------------------------------
function loadClubInfoForm() {
  const ci = currentData.clubInfo || {};
  const addr = ci.address || {};
  const cont = ci.contact || {};
  const bill = ci.billing || {};
  const soc = ci.socials || {};

  document.getElementById("ci-name").value = ci.name || "ŠK Junior";
  document.getElementById("ci-fullname").value = ci.fullName || "ŠK Junior Ivanka pri Nitre";
  document.getElementById("ci-founded").value = ci.founded || 2020;
  document.getElementById("ci-motto").value = ci.motto || "";

  document.getElementById("ci-street").value = addr.street || "";
  document.getElementById("ci-city").value = addr.city || "";
  document.getElementById("ci-stadium").value = addr.stadium || "";

  document.getElementById("ci-phone").value = cont.phone || "";
  document.getElementById("ci-email").value = cont.email || "";
  document.getElementById("ci-facebook").value = soc.facebook || "";
  document.getElementById("ci-instagram").value = soc.instagram || "";

  document.getElementById("ci-ico").value = bill.ico || "";
  document.getElementById("ci-bank").value = bill.bank || "";
  document.getElementById("ci-iban").value = bill.iban || "";
}

function saveClubInfoForm() {
  if (!currentData.clubInfo) currentData.clubInfo = {};
  if (!currentData.clubInfo.address) currentData.clubInfo.address = {};
  if (!currentData.clubInfo.contact) currentData.clubInfo.contact = {};
  if (!currentData.clubInfo.billing) currentData.clubInfo.billing = {};
  if (!currentData.clubInfo.socials) currentData.clubInfo.socials = {};

  currentData.clubInfo.name = document.getElementById("ci-name").value.trim();
  currentData.clubInfo.fullName = document.getElementById("ci-fullname").value.trim();
  currentData.clubInfo.founded = parseInt(document.getElementById("ci-founded").value) || 2020;
  currentData.clubInfo.motto = document.getElementById("ci-motto").value.trim();

  currentData.clubInfo.address.street = document.getElementById("ci-street").value.trim();
  currentData.clubInfo.address.city = document.getElementById("ci-city").value.trim();
  currentData.clubInfo.address.stadium = document.getElementById("ci-stadium").value.trim();

  currentData.clubInfo.contact.phone = document.getElementById("ci-phone").value.trim();
  currentData.clubInfo.contact.email = document.getElementById("ci-email").value.trim();
  currentData.clubInfo.socials.facebook = document.getElementById("ci-facebook").value.trim();
  currentData.clubInfo.socials.instagram = document.getElementById("ci-instagram").value.trim();

  currentData.clubInfo.billing.ico = document.getElementById("ci-ico").value.trim();
  currentData.clubInfo.billing.bank = document.getElementById("ci-bank").value.trim();
  currentData.clubInfo.billing.iban = document.getElementById("ci-iban").value.trim();

  saveClubData(currentData);
  alert("Klubové údaje a kontakty boli úspešne uložené a okamžite sa prejavili na webovej stránke!");
}

// --------------------------------------------------------------
// 3. TÍMY & FUTBALNET PÁROVANIE & SÚPISKY
// --------------------------------------------------------------
function loadAdminTeamData(teamKey) {
  activeTeamKey = teamKey;
  const team = currentData.teams[teamKey];
  if (!team) return;

  const sp = team.sportnetConfig || {};
  document.getElementById("team-sportnet-url").value = sp.teamUrl || "";
  document.getElementById("team-competition-url").value = sp.competitionUrl || "";

  const linkBtn = document.getElementById("team-futbalnet-link-btn");
  if (linkBtn) linkBtn.href = sp.teamUrl || "https://sportnet.sme.sk/futbalnet/k/sk-junior-ivanka-pri-nitre/";

  const infoBadge = document.getElementById("team-info-badge");
  if (infoBadge) {
    infoBadge.innerText = team.badge || team.name;
    infoBadge.classList.remove("hidden");
  }

  renderAdminTeamTablePreview(team);
  renderAdminTeamMatchesPreview(team);
  renderAdminTeamRoster(team);
}

function saveTeamFutbalnetUrls() {
  const team = currentData.teams[activeTeamKey];
  if (!team) return;
  if (!team.sportnetConfig) team.sportnetConfig = {};

  team.sportnetConfig.teamUrl = document.getElementById("team-sportnet-url").value.trim();
  team.sportnetConfig.competitionUrl = document.getElementById("team-competition-url").value.trim();

  saveClubData(currentData);
  alert(`Futbalnet URL pre kategóriu ${team.name} boli úspešne uložené!`);
}

function parseAndSaveTableForCurrentTeam() {
  const rawText = document.getElementById("team-import-table-text").value.trim();
  if (!rawText) {
    alert("Vložte prosím skopírovaný text tabuľky z Futbalnetu.");
    return;
  }

  const parsed = SportnetService.parseSportnetTableText(rawText);
  if (parsed.length > 0) {
    const team = currentData.teams[activeTeamKey];
    team.table = parsed;
    saveClubData(currentData);
    renderAdminTeamTablePreview(team);
    document.getElementById("team-import-table-text").value = "";
    alert(`Úspech! Z Futbalnetu bolo naformátovaných ${parsed.length} tímov v našom klubovom dizajne pre ${team.name}!`);
  } else {
    alert("Nepodarilo sa rozpoznať tabuľku. Skontrolujte či ste skopírovali celý riadok tabuľky s poradím, tímom, skóre a bodmi.");
  }
}

function parseAndSaveMatchesForCurrentTeam() {
  const rawText = document.getElementById("team-import-matches-text").value.trim();
  if (!rawText) {
    alert("Vložte prosím skopírovaný rozpis zápasov zo Sportnetu.");
    return;
  }

  const parsed = SportnetService.parseSportnetMatchesText(rawText);
  if (parsed.length > 0) {
    const team = currentData.teams[activeTeamKey];
    team.matches = parsed;
    saveClubData(currentData);
    renderAdminTeamMatchesPreview(team);
    document.getElementById("team-import-matches-text").value = "";
    alert(`Úspech! Z Futbalnetu bolo naformátovaných ${parsed.length} zápasov pre kategóriu ${team.name}!`);
  } else {
    alert("Nepodarilo sa rozpoznať zápasy. Skontrolujte formát skopírovaného textu.");
  }
}

function renderAdminTeamMatchesPreview(team) {
  const container = document.getElementById("admin-team-matches-list");
  const countSpan = document.getElementById("admin-team-matches-count");
  if (!container) return;

  const matches = team.matches || [];
  if (countSpan) countSpan.innerText = `${matches.length} zápasov`;

  if (matches.length === 0) {
    container.innerHTML = `<div class="text-center py-6 text-slate-400 text-xs">Pre tento tím zatiaľ nie je nahraný rozpis zápasov. Môžete vložiť viacero zápasov cez import zo Sportnetu vyššie, alebo pridať jednotlivý zápas ručne.</div>`;
    return;
  }

  container.innerHTML = matches.map((m, idx) => `
    <div class="bg-white p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-pink-300 transition">
      <div class="flex items-center gap-2">
        <span class="text-[10px] font-bold uppercase bg-[#0F172A] text-pink-400 px-2 py-0.5 rounded">
          ${m.round || 'Zápas'}
        </span>
        <span class="text-xs text-slate-500 font-medium">
          <i class="fa-regular fa-calendar text-pink-500 mr-1"></i> ${m.date || ''} ${m.time ? `o ${m.time}` : ''}
        </span>
      </div>

      <div class="flex items-center gap-2 font-bold text-xs text-slate-800">
        <span class="${(m.homeTeam || '').toLowerCase().includes('junior') ? 'text-pink-600' : ''}">${m.homeTeam}</span>
        <span class="px-2 py-0.5 bg-slate-100 rounded border border-slate-300 font-black text-pink-600">
          ${m.score ? m.score : 'VS'}
        </span>
        <span class="${(m.awayTeam || '').toLowerCase().includes('junior') ? 'text-pink-600' : ''}">${m.awayTeam}</span>
      </div>

      <div class="flex items-center gap-3">
        <span class="text-[11px] text-slate-500 truncate max-w-[150px]" title="${m.venue || ''}">
          <i class="fa-solid fa-location-dot text-pink-500 mr-1"></i> ${m.venue || 'Futbalové ihrisko'}
        </span>
        <button onclick="deleteMatchFromCurrentTeam(${idx})" class="text-slate-400 hover:text-red-600 p-1.5 transition" title="Zmazať zápas">
          <i class="fa-solid fa-trash-can text-xs"></i>
        </button>
      </div>
    </div>
  `).join("");
}

function addMatchToCurrentTeam() {
  const round = document.getElementById("tm-new-round").value.trim() || "Zápas";
  const date = document.getElementById("tm-new-date").value.trim();
  const time = document.getElementById("tm-new-time").value.trim();
  const homeTeam = document.getElementById("tm-new-home").value.trim();
  const awayTeam = document.getElementById("tm-new-away").value.trim();
  const score = document.getElementById("tm-new-score").value.trim();
  const venue = document.getElementById("tm-new-venue").value.trim();

  if (!homeTeam || !awayTeam) {
    alert("Zadajte prosím domáci aj hosťujúci tím.");
    return;
  }

  const team = currentData.teams[activeTeamKey];
  if (!team.matches) team.matches = [];

  const newMatch = {
    id: "m-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
    round,
    date: date || new Date().toLocaleDateString("sk-SK"),
    time: time || "14:00",
    homeTeam,
    awayTeam,
    score: score || "",
    isHome: homeTeam.toLowerCase().includes("junior") || homeTeam.toLowerCase().includes("ivanka"),
    venue: venue || (homeTeam.toLowerCase().includes("junior") ? "Futbalový areál ŠK Junior" : `Ihrisko ${homeTeam}`),
    status: score && score.includes(":") && !score.includes("-:-") ? "finished" : "scheduled"
  };

  team.matches.push(newMatch);
  saveClubData(currentData);
  renderAdminTeamMatchesPreview(team);

  document.getElementById("tm-new-round").value = "";
  document.getElementById("tm-new-date").value = "";
  document.getElementById("tm-new-time").value = "";
  document.getElementById("tm-new-home").value = "";
  document.getElementById("tm-new-away").value = "";
  document.getElementById("tm-new-score").value = "";
  document.getElementById("tm-new-venue").value = "";

  alert(`Zápas ${homeTeam} vs ${awayTeam} bol úspešne pridaný pre kategóriu ${team.name}!`);
}

function deleteMatchFromCurrentTeam(index) {
  const team = currentData.teams[activeTeamKey];
  if (!team || !team.matches || !team.matches[index]) return;

  const m = team.matches[index];
  if (confirm(`Naozaj chcete vymazať zápas ${m.homeTeam} vs ${m.awayTeam}?`)) {
    team.matches.splice(index, 1);
    saveClubData(currentData);
    renderAdminTeamMatchesPreview(team);
  }
}

function renderAdminTeamTablePreview(team) {
  const container = document.getElementById("admin-team-table-preview");
  if (!container) return;

  const table = team.table || [];
  if (table.length === 0) {
    container.innerHTML = `<tr><td class="p-4 text-center text-slate-400">Pre tento tím zatiaľ nie je nahraná tabuľka. Vložte ju vyššie cez import.</td></tr>`;
    return;
  }

  container.innerHTML = `
    <thead>
      <tr class="bg-[#0F172A] text-white">
        <th class="p-2 text-center">#</th>
        <th class="p-2">Klub</th>
        <th class="p-2 text-center">Z</th>
        <th class="p-2 text-center text-green-400">V</th>
        <th class="p-2 text-center text-amber-400">R</th>
        <th class="p-2 text-center text-red-400">P</th>
        <th class="p-2 text-center">Skóre</th>
        <th class="p-2 text-center text-pink-400 font-bold">Body</th>
      </tr>
    </thead>
    <tbody>
      ${table.map(row => `
        <tr class="border-b border-slate-100 ${row.isCurrent ? 'bg-pink-50 font-bold text-pink-900' : ''}">
          <td class="p-2 text-center">${row.pos}.</td>
          <td class="p-2 flex items-center gap-1.5">
            ${row.isCurrent ? '<i class="fa-solid fa-shield text-pink-600 text-[10px]"></i>' : ''}
            <span>${row.team}</span>
          </td>
          <td class="p-2 text-center text-slate-500">${row.p}</td>
          <td class="p-2 text-center text-green-600 font-semibold">${row.w}</td>
          <td class="p-2 text-center text-amber-600">${row.d}</td>
          <td class="p-2 text-center text-red-600">${row.l}</td>
          <td class="p-2 text-center text-slate-600 font-mono">${row.score}</td>
          <td class="p-2 text-center font-black ${row.isCurrent ? 'text-pink-600' : 'text-slate-800'}">${row.pts}</td>
        </tr>
      `).join("")}
    </tbody>
  `;
}

function renderAdminTeamRoster(team) {
  const container = document.getElementById("admin-roster-list");
  const countSpan = document.getElementById("admin-roster-count");
  if (!container) return;

  const roster = team.roster || [];
  if (countSpan) countSpan.innerText = `${roster.length} hráčov`;

  if (roster.length === 0) {
    container.innerHTML = `<div class="col-span-full text-center py-6 text-slate-400">Na súpiske zatiaľ nie sú hráči. Pridajte hráča cez formulár vyššie.</div>`;
    return;
  }

  container.innerHTML = roster.map((player, idx) => `
    <div class="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
      <div class="flex items-center gap-3">
        <span class="w-8 h-8 rounded bg-[#0F172A] text-pink-400 font-bold flex items-center justify-center text-xs">
          #${player.number || '-'}
        </span>
        <div>
          <div class="font-bold text-slate-900 text-xs">${player.name}</div>
          <div class="text-[10px] text-slate-500">${player.pos} ${player.year ? `• Nar. ${player.year}` : ''}</div>
        </div>
      </div>
      <button onclick="deletePlayerFromCurrentTeam(${idx})" class="text-slate-400 hover:text-red-600 p-1.5 transition" title="Zmazať hráča">
        <i class="fa-solid fa-trash-can text-xs"></i>
      </button>
    </div>
  `).join("");
}

function addPlayerToCurrentTeam() {
  const number = parseInt(document.getElementById("new-player-number").value) || null;
  const name = document.getElementById("new-player-name").value.trim();
  const pos = document.getElementById("new-player-pos").value;
  const year = parseInt(document.getElementById("new-player-year").value) || null;

  if (!name) {
    alert("Zadajte prosím meno a priezvisko hráča.");
    return;
  }

  const team = currentData.teams[activeTeamKey];
  if (!team.roster) team.roster = [];

  team.roster.push({ number, name, pos, year });
  saveClubData(currentData);
  renderAdminTeamRoster(team);

  document.getElementById("new-player-number").value = "";
  document.getElementById("new-player-name").value = "";
  document.getElementById("new-player-year").value = "";
}

function deletePlayerFromCurrentTeam(index) {
  const team = currentData.teams[activeTeamKey];
  if (!team || !team.roster) return;

  if (confirm(`Naozaj chcete odstrániť hráča ${team.roster[index].name} zo súpisky?`)) {
    team.roster.splice(index, 1);
    saveClubData(currentData);
    renderAdminTeamRoster(team);
  }
}

// --------------------------------------------------------------
// 4. ZÁPASOVÉ CENTRUM & KALENDÁR
// --------------------------------------------------------------
function loadMatchesCenterForm() {
  const lm = currentData.lastMatch || {};
  document.getElementById("lm-comp").value = lm.competition || "";
  document.getElementById("lm-home-team").value = lm.homeTeam || "";
  document.getElementById("lm-home-score").value = lm.homeScore ?? 0;
  document.getElementById("lm-away-team").value = lm.awayTeam || "";
  document.getElementById("lm-away-score").value = lm.awayScore ?? 0;
  document.getElementById("lm-scorers").value = lm.scorers || "";
  document.getElementById("lm-date").value = lm.dateFormatted || "";

  const nm = currentData.nextMatch || {};
  document.getElementById("nm-comp").value = nm.competition || "";
  document.getElementById("nm-home-team").value = nm.homeTeam || "";
  document.getElementById("nm-away-team").value = nm.awayTeam || "";
  document.getElementById("nm-date").value = nm.dateFormatted || "";
  document.getElementById("nm-time").value = nm.time || "";
  document.getElementById("nm-venue").value = nm.venue || "";
}

function saveLastMatchData() {
  if (!currentData.lastMatch) currentData.lastMatch = {};
  currentData.lastMatch.competition = document.getElementById("lm-comp").value.trim();
  currentData.lastMatch.homeTeam = document.getElementById("lm-home-team").value.trim();
  currentData.lastMatch.homeScore = parseInt(document.getElementById("lm-home-score").value) || 0;
  currentData.lastMatch.awayTeam = document.getElementById("lm-away-team").value.trim();
  currentData.lastMatch.awayScore = parseInt(document.getElementById("lm-away-score").value) || 0;
  currentData.lastMatch.scorers = document.getElementById("lm-scorers").value.trim();
  currentData.lastMatch.dateFormatted = document.getElementById("lm-date").value.trim();

  saveClubData(currentData);
  alert("Výsledok posledného zápasu bol úspešne uložený!");
}

function saveNextMatchData() {
  if (!currentData.nextMatch) currentData.nextMatch = {};
  currentData.nextMatch.competition = document.getElementById("nm-comp").value.trim();
  currentData.nextMatch.homeTeam = document.getElementById("nm-home-team").value.trim();
  currentData.nextMatch.awayTeam = document.getElementById("nm-away-team").value.trim();
  currentData.nextMatch.dateFormatted = document.getElementById("nm-date").value.trim();
  currentData.nextMatch.time = document.getElementById("nm-time").value.trim();
  currentData.nextMatch.venue = document.getElementById("nm-venue").value.trim();

  saveClubData(currentData);
  alert("Upútavka najbližšieho zápasu bola úspešne uložená!");
}

function renderAdminMatchesList() {
  const container = document.getElementById("admin-matches-list");
  if (!container) return;

  const matches = currentData.upcomingMatches || [];
  if (matches.length === 0) {
    container.innerHTML = `<div class="text-center py-6 text-slate-400">Žiadne naplánované zápasy v týždennom kalendári.</div>`;
    return;
  }

  container.innerHTML = matches.map((m, idx) => `
    <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <span class="text-[10px] font-bold uppercase bg-pink-100 text-pink-600 px-2 py-0.5 rounded">${m.competition}</span>
          <span class="text-xs font-semibold text-slate-500">${m.teamName}</span>
          <span class="text-xs font-bold text-slate-700">• ${m.date} o ${m.time}</span>
        </div>
        <div class="text-sm font-bold text-slate-900">${m.homeTeam} VS ${m.awayTeam}</div>
        <div class="text-xs text-slate-500"><i class="fa-solid fa-location-dot text-pink-500 mr-1"></i> ${m.venue}</div>
      </div>
      <button onclick="deleteMatchFromAdmin(${idx})" class="text-slate-400 hover:text-red-600 p-2" title="Odstrániť zápas">
        <i class="fa-solid fa-trash-can text-sm"></i>
      </button>
    </div>
  `).join("");
}

function deleteMatchFromAdmin(index) {
  if (confirm("Naozaj chcete zmazať tento zápas z kalendára?")) {
    currentData.upcomingMatches.splice(index, 1);
    saveClubData(currentData);
    renderAdminMatchesList();
  }
}

// --------------------------------------------------------------
// 5. AKTUALITY & ČLÁNKY
// --------------------------------------------------------------
// --------------------------------------------------------------
// 5. SPRÁVA AKTUALÍT A ČLÁNKOV (S FORMÁTOVANÍM TEXTU)
// --------------------------------------------------------------
let currentArticleEditorMode = "visual";

function initAdminArticleEditor() {
  const editor = document.getElementById("art-content-editor");
  const textarea = document.getElementById("art-content");
  if (editor) {
    editor.addEventListener("input", syncArticleEditorToTextarea);
    editor.addEventListener("blur", syncArticleEditorToTextarea);
  }
  if (textarea) {
    textarea.addEventListener("input", syncTextareaToArticleEditor);
  }
}

function switchArticleEditorMode(mode) {
  currentArticleEditorMode = mode;
  const editor = document.getElementById("art-content-editor");
  const textarea = document.getElementById("art-content");
  const toolbar = document.getElementById("art-editor-toolbar");
  const btnVisual = document.getElementById("btn-mode-visual");
  const btnHtml = document.getElementById("btn-mode-html");

  if (!editor || !textarea) return;

  if (mode === "visual") {
    editor.innerHTML = textarea.value;
    editor.classList.remove("hidden");
    textarea.classList.add("hidden");
    if (toolbar) toolbar.classList.remove("opacity-50", "pointer-events-none");
    if (btnVisual) btnVisual.className = "text-[11px] font-bold px-2.5 py-1 rounded bg-slate-900 text-white shadow-sm transition";
    if (btnHtml) btnHtml.className = "text-[11px] font-bold px-2.5 py-1 rounded bg-transparent text-slate-600 hover:text-slate-900 transition";
  } else {
    textarea.value = editor.innerHTML;
    editor.classList.add("hidden");
    textarea.classList.remove("hidden");
    if (toolbar) toolbar.classList.add("opacity-50", "pointer-events-none");
    if (btnVisual) btnVisual.className = "text-[11px] font-bold px-2.5 py-1 rounded bg-transparent text-slate-600 hover:text-slate-900 transition";
    if (btnHtml) btnHtml.className = "text-[11px] font-bold px-2.5 py-1 rounded bg-slate-900 text-white shadow-sm transition";
  }
}

function syncArticleEditorToTextarea() {
  const editor = document.getElementById("art-content-editor");
  const textarea = document.getElementById("art-content");
  if (editor && textarea) {
    textarea.value = editor.innerHTML;
  }
}

function syncTextareaToArticleEditor() {
  const editor = document.getElementById("art-content-editor");
  const textarea = document.getElementById("art-content");
  if (editor && textarea) {
    editor.innerHTML = textarea.value;
  }
}

function formatDoc(cmd, val = null) {
  const editor = document.getElementById("art-content-editor");
  if (!editor) return;
  if (currentArticleEditorMode !== "visual") switchArticleEditorMode("visual");
  editor.focus();
  document.execCommand(cmd, false, val);
  syncArticleEditorToTextarea();
}

function formatFontSize(size) {
  const editor = document.getElementById("art-content-editor");
  if (!editor) return;
  if (currentArticleEditorMode !== "visual") switchArticleEditorMode("visual");
  editor.focus();

  const selection = window.getSelection();
  if (!selection.rangeCount || selection.isCollapsed) {
    alert("Najprv označte myšou text v článku, ktorému chcete zmeniť veľkosť písma.");
    return;
  }

  const range = selection.getRangeAt(0);
  const selectedContent = range.extractContents();
  const span = document.createElement("span");

  if (size === "large") {
    span.style.fontSize = "1.25rem";
    span.style.fontWeight = "600";
    span.style.color = "#0F172A";
    span.className = "text-large";
  } else if (size === "small") {
    span.style.fontSize = "0.85rem";
    span.style.color = "#64748B";
    span.className = "text-small";
  }

  span.appendChild(selectedContent);
  range.insertNode(span);
  syncArticleEditorToTextarea();
}

function formatClubColor() {
  const editor = document.getElementById("art-content-editor");
  if (!editor) return;
  if (currentArticleEditorMode !== "visual") switchArticleEditorMode("visual");
  editor.focus();
  document.execCommand("foreColor", false, "#FF3388");
  syncArticleEditorToTextarea();
}

function insertHighlightBox() {
  const editor = document.getElementById("art-content-editor");
  if (!editor) return;
  if (currentArticleEditorMode !== "visual") switchArticleEditorMode("visual");
  editor.focus();

  const selection = window.getSelection();
  let text = "Sem napíšte dôležitý oznam, pokyn alebo citáciu...";
  if (selection.rangeCount && !selection.isCollapsed) {
    text = selection.toString();
  }

  const boxHtml = `<blockquote class="highlight-box" style="border-left: 4px solid #FF3388; background-color: #FFF5F9; padding: 12px 16px; margin: 12px 0; border-radius: 0 8px 8px 0; color: #1E293B; font-size: 0.95rem;"><strong>Dôležitý oznam:</strong> ${text}</blockquote><p><br></p>`;
  document.execCommand("insertHTML", false, boxHtml);
  syncArticleEditorToTextarea();
}

function insertArticleLink() {
  const editor = document.getElementById("art-content-editor");
  if (!editor) return;
  if (currentArticleEditorMode !== "visual") switchArticleEditorMode("visual");
  editor.focus();
  const url = prompt("Zadajte URL adresu webového odkazu (napr. https://sportnet.sme.sk):", "https://");
  if (url && url.trim() !== "" && url !== "https://") {
    document.execCommand("createLink", false, url.trim());
    syncArticleEditorToTextarea();
  }
}

function renderAdminArticlesList() {
  const container = document.getElementById("admin-articles-list");
  if (!container) return;

  const articles = currentData.articles || [];
  if (articles.length === 0) {
    container.innerHTML = `<div class="text-center py-8 text-slate-400">Zatiaľ nie sú publikované žiadne články.</div>`;
    return;
  }

  container.innerHTML = articles.map((art, idx) => `
    <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-4">
      <div class="flex items-center gap-4 min-w-0">
        <img src="${art.image}" alt="${art.title}" class="w-16 h-12 object-cover rounded shrink-0 bg-slate-900" onerror="this.onerror=null; this.src='SK_Junior_logo.jpg'">
        <div class="min-w-0">
          <div class="flex items-center gap-2 mb-0.5">
            <span class="text-[10px] font-bold uppercase text-pink-600">${art.category}</span>
            <span class="text-xs text-slate-400">• ${art.date}</span>
          </div>
          <h4 class="font-bold text-sm text-slate-900 truncate">${art.title}</h4>
        </div>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <a href="clanok.html?id=${encodeURIComponent(art.id)}" target="_blank" class="text-slate-400 hover:text-emerald-600 p-2 rounded-lg hover:bg-emerald-50 transition" title="Zobraziť článok a získať odkaz na sociálne siete">
          <i class="fa-solid fa-arrow-up-right-from-square text-sm"></i>
        </a>
        <button onclick="editArticleFromAdmin(${idx})" class="text-slate-400 hover:text-pink-600 p-2 rounded-lg hover:bg-pink-50 transition" title="Upraviť článok">
          <i class="fa-solid fa-pen-to-square text-sm"></i>
        </button>
        <button onclick="deleteArticleFromAdmin(${idx})" class="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition" title="Zmazať článok">
          <i class="fa-solid fa-trash-can text-sm"></i>
        </button>
      </div>
    </div>
  `).join("");
}

function editArticleFromAdmin(idx) {
  const art = currentData.articles[idx];
  if (!art) return;

  document.getElementById("art-edit-id").value = art.id || `art-${idx}`;
  document.getElementById("art-title").value = art.title || "";
  document.getElementById("art-category").value = art.category || "A-tím";
  document.getElementById("art-author").value = art.author || "";
  document.getElementById("art-image").value = art.image || "";
  document.getElementById("art-excerpt").value = art.excerpt || art.summary || "";

  let content = art.content || "";
  if (content && !content.includes("<p>") && !content.includes("<div>")) {
    content = `<p>${content.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>")}</p>`;
  }

  const editor = document.getElementById("art-content-editor");
  const textarea = document.getElementById("art-content");
  if (editor) editor.innerHTML = content;
  if (textarea) textarea.value = content;

  if (art.image) {
    const previewBox = document.getElementById("art-image-preview-box");
    const previewImg = document.getElementById("art-image-preview-img");
    const fileName = document.getElementById("art-image-file-name");
    if (previewBox && previewImg) {
      previewImg.src = art.image;
      if (fileName) fileName.innerText = "Aktuálna fotka článku";
      previewBox.classList.remove("hidden");
    }
  }

  const fitSelect = document.getElementById("art-image-fit");
  if (fitSelect) {
    fitSelect.value = art.imageFit || "contain";
  }
  updateArticleImagePreviewFit();

  const formTitle = document.getElementById("art-form-title");
  if (formTitle) formTitle.innerText = "Upraviť článok: " + art.title;
  const badge = document.getElementById("art-form-badge");
  if (badge) badge.classList.remove("hidden");
  const btnText = document.getElementById("btn-publish-art-text");
  if (btnText) btnText.innerText = "Uložiť zmeny v článku";
  const btnIcon = document.getElementById("btn-publish-art-icon");
  if (btnIcon) btnIcon.className = "fa-solid fa-floppy-disk";
  const cancelBtn = document.getElementById("btn-cancel-edit-art");
  if (cancelBtn) cancelBtn.classList.remove("hidden");

  document.getElementById("art-form-title")?.scrollIntoView({ behavior: "smooth" });
}

function cancelArticleEdit() {
  document.getElementById("art-edit-id").value = "";
  document.getElementById("art-title").value = "";
  document.getElementById("art-author").value = "";
  document.getElementById("art-image").value = "";
  document.getElementById("art-excerpt").value = "";

  const editor = document.getElementById("art-content-editor");
  const textarea = document.getElementById("art-content");
  if (editor) editor.innerHTML = "";
  if (textarea) textarea.value = "";

  const formTitle = document.getElementById("art-form-title");
  if (formTitle) formTitle.innerText = "Napísať a publikovať nový článok";
  const badge = document.getElementById("art-form-badge");
  if (badge) badge.classList.add("hidden");
  const btnText = document.getElementById("btn-publish-art-text");
  if (btnText) btnText.innerText = "Publikovať článok na web";
  const btnIcon = document.getElementById("btn-publish-art-icon");
  if (btnIcon) btnIcon.className = "fa-solid fa-plus";
  const cancelBtn = document.getElementById("btn-cancel-edit-art");
  if (cancelBtn) cancelBtn.classList.add("hidden");

  clearArticleImageInput();
}

function publishArticleFromAdmin() {
  const editId = document.getElementById("art-edit-id").value;
  const title = document.getElementById("art-title").value.trim();
  const category = document.getElementById("art-category").value;
  const author = document.getElementById("art-author").value.trim() || "Redakcia ŠK Junior";
  const image = document.getElementById("art-image").value.trim() || "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800";
  const excerpt = document.getElementById("art-excerpt").value.trim();
  const imageFit = document.getElementById("art-image-fit") ? document.getElementById("art-image-fit").value : "contain";

  const editor = document.getElementById("art-content-editor");
  const textarea = document.getElementById("art-content");
  let content = "";
  if (currentArticleEditorMode === "visual" && editor) {
    content = editor.innerHTML.trim();
  } else if (textarea) {
    content = textarea.value.trim();
  }

  const textCheck = content.replace(/<[^>]*>/g, "").trim();
  if (!title || !excerpt || !textCheck) {
    alert("Vyplňte prosím názov, úvod (perex) a obsah článku.");
    return;
  }

  if (!content.includes("<p>") && !content.includes("<div>") && !content.includes("<h2>") && !content.includes("<h3>")) {
    content = `<p>${content.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>")}</p>`;
  }

  if (!currentData.articles) currentData.articles = [];

  if (editId) {
    const existingIdx = currentData.articles.findIndex(a => a.id === editId || `art-${currentData.articles.indexOf(a)}` === editId);
    if (existingIdx !== -1) {
      currentData.articles[existingIdx] = {
        ...currentData.articles[existingIdx],
        title,
        category,
        author,
        image,
        imageFit: imageFit || "contain",
        excerpt,
        content
      };
      alert("Zmeny v článku boli úspešne uložené!\n\nTip: Pre trvalé nasadenie na GitHub stiahnite aktualizovaný súbor data.js v hornej lište administrácie.");
    } else {
      currentData.articles.unshift({
        id: "art-" + Date.now(),
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9]/g, "-"),
        category,
        date: new Date().toISOString().split("T")[0],
        author,
        image,
        imageFit: imageFit || "contain",
        excerpt,
        content
      });
      alert("Článok bol úspešne publikovaný na webe!\n\nTip: Pre trvalé nasadenie na GitHub stiahnite aktualizovaný súbor data.js v hornej lište administrácie.");
    }
  } else {
    const newArticle = {
      id: "art-" + Date.now(),
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]/g, "-"),
      category,
      date: new Date().toISOString().split("T")[0],
      author,
      image,
      imageFit: imageFit || "contain",
      excerpt,
      content
    };
    currentData.articles.unshift(newArticle);
    alert("Článok bol úspešne publikovaný a je okamžite viditeľný na webe!\n\nTip: Pre trvalé nasadenie na GitHub stiahnite aktualizovaný súbor data.js v hornej lište administrácie.");
  }

  saveClubData(currentData);
  renderAdminArticlesList();
  cancelArticleEdit();
}

function deleteArticleFromAdmin(index) {
  if (confirm("Naozaj chcete zmazať tento článok?")) {
    currentData.articles.splice(index, 1);
    saveClubData(currentData);
    renderAdminArticlesList();
  }
}

// --------------------------------------------------------------
// 6. FOTOGALÉRIA & ALBUMY
// --------------------------------------------------------------
function renderAdminGalleryList() {
  const container = document.getElementById("admin-gallery-list");
  if (!container) return;

  const gallery = currentData.gallery || [];
  container.innerHTML = gallery.map((item, idx) => {
    const photosList = Array.isArray(item.photos) && item.photos.length > 0
      ? item.photos
      : [item.url || item.image || 'SK_Junior_logo.jpg'];
    const coverSrc = item.image || photosList[0] || 'SK_Junior_logo.jpg';
    const photoCount = photosList.length;

    return `
      <div class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm relative group">
        <div class="relative h-36 bg-slate-900">
          <img src="${coverSrc}" alt="${item.title}" class="w-full h-full object-cover" onerror="this.onerror=null; this.src='SK_Junior_logo.jpg'">
          <span class="absolute top-2 left-2 bg-[#0F172A]/85 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow flex items-center gap-1">
            <i class="fa-solid fa-images text-pink-400"></i> ${photoCount} ${photoCount === 1 ? 'fotka' : (photoCount < 5 ? 'fotky' : 'fotiek')}
          </span>
        </div>
        <div class="p-3">
          <div class="flex items-center justify-between text-[10px] mb-0.5">
            <span class="font-bold text-pink-600 uppercase">${item.category || 'Klub'}</span>
            <span class="text-slate-400 font-semibold">${item.date || ''}</span>
          </div>
          <h5 class="font-bold text-xs text-slate-800 truncate" title="${item.title}">${item.title}</h5>
        </div>
        <button onclick="deletePhotoFromAdmin(${idx})" class="absolute top-2 right-2 bg-black/70 hover:bg-red-600 text-white w-7 h-7 rounded-full flex items-center justify-center transition" title="Zmazať album / fotku">
          <i class="fa-solid fa-trash-can text-xs"></i>
        </button>
      </div>
    `;
  }).join("");
}

function addPhotoFromAdmin() {
  const title = document.getElementById("gal-title").value.trim();
  const category = document.getElementById("gal-category").value;
  const coverUrl = document.getElementById("gal-url").value.trim();
  const date = document.getElementById("gal-date").value.trim() || new Date().toLocaleDateString('sk-SK');
  const desc = (document.getElementById("gal-desc") ? document.getElementById("gal-desc").value.trim() : "");
  const multipleUrlsText = (document.getElementById("gal-photos-urls") ? document.getElementById("gal-photos-urls").value.trim() : "");

  if (!title) {
    alert("Zadajte prosím názov momentu alebo akcie.");
    return;
  }

  // Zhromaždíme všetky fotky
  let photos = [];
  if (coverUrl) {
    photos.push(coverUrl);
  }

  if (multipleUrlsText) {
    const lines = multipleUrlsText.split("\n").map(l => l.trim()).filter(l => l.length > 0);
    lines.forEach(l => {
      if (!photos.includes(l)) photos.push(l);
    });
  }

  if (photos.length === 0) {
    alert("Vyberte prosím aspoň titulnú fotografiu alebo vložte URL adresu fotografie.");
    return;
  }

  if (!currentData.gallery) currentData.gallery = [];
  currentData.gallery.unshift({
    id: "alb-" + Date.now(),
    title,
    category,
    date,
    description: desc,
    image: photos[0],
    url: photos[0],
    photos: photos
  });

  saveClubData(currentData);
  renderAdminGalleryList();

  document.getElementById("gal-title").value = "";
  if (document.getElementById("gal-desc")) document.getElementById("gal-desc").value = "";
  if (document.getElementById("gal-photos-urls")) document.getElementById("gal-photos-urls").value = "";
  clearGalleryImageInput();

  alert(`Úspech! Album / moment s ${photos.length} fotografiami bol úspešne pridaný!`);
}

function deletePhotoFromAdmin(index) {
  if (confirm("Naozaj chcete odstrániť túto položku z fotogalérie?")) {
    currentData.gallery.splice(index, 1);
    saveClubData(currentData);
    renderAdminGalleryList();
  }
}

// --------------------------------------------------------------
// 7. SPONZORI & PARTNERI
// --------------------------------------------------------------
function renderAdminPartnersList() {
  const container = document.getElementById("admin-partners-list");
  if (!container) return;

  const partners = currentData.about?.partners || [];
  if (partners.length === 0) {
    container.innerHTML = `<div class="col-span-full text-center py-6 text-slate-400">Zatiaľ nie sú pridaní žiadni partneri. Pridajte partnera cez formulár vyššie.</div>`;
    return;
  }

  container.innerHTML = partners.map((p, idx) => `
    <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
      <div class="flex items-center justify-between pb-2 border-b border-slate-100">
        <span class="text-xs font-bold text-pink-600 uppercase flex items-center gap-1.5">
          <i class="fa-solid fa-handshake"></i> Partner #${idx + 1}
        </span>
        <button onclick="deletePartnerFromAdmin(${idx})" class="text-slate-400 hover:text-red-600 p-1 transition text-xs font-semibold" title="Odstrániť partnera">
          <i class="fa-solid fa-trash-can mr-1"></i> Zmazať
        </button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Názov partnera</label>
          <input type="text" value="${p.name || ''}" oninput="updatePartnerItem(${idx}, 'name', this.value)" class="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs font-bold">
        </div>
        <div>
          <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Kategória / Tier</label>
          <input type="text" value="${p.tier || 'Partner'}" oninput="updatePartnerItem(${idx}, 'tier', this.value)" class="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs">
        </div>
      </div>
      <div>
        <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Popis / Web URL</label>
        <input type="text" value="${p.desc || p.url || ''}" oninput="updatePartnerItem(${idx}, 'desc', this.value)" class="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs" placeholder="Popis partnerstva alebo web...">
      </div>
    </div>
  `).join("");
}

function updatePartnerItem(index, field, value) {
  if (currentData.about?.partners?.[index]) {
    currentData.about.partners[index][field] = value.trim();
    saveClubData(currentData);
  }
}

function saveAllPartnersChanges() {
  saveClubData(currentData);
  alert("Zmeny partnerov a sponzorov boli úspešne uložené!\n\nTip: Ak chcete, aby sa zmeny trvalo zobrazili všetkým návštevníkom na GitHube, stiahnite aktualizovaný súbor data.js v hornej lište administrácie a nahrajte ho na GitHub.");
}

function addPartnerFromAdmin() {
  const name = document.getElementById("part-name").value.trim();
  const tier = document.getElementById("part-tier").value;
  const logo = document.getElementById("part-logo").value.trim() || "SK_Junior_logo.jpg";
  const desc = document.getElementById("part-desc").value.trim();

  if (!name) {
    alert("Zadajte prosím názov partnera.");
    return;
  }

  if (!currentData.about) currentData.about = {};
  if (!currentData.about.partners) currentData.about.partners = [];

  currentData.about.partners.push({ tier, name, logo, desc });
  saveClubData(currentData);
  renderAdminPartnersList();

  document.getElementById("part-name").value = "";
  document.getElementById("part-desc").value = "";
  clearPartnerLogoInput();
  alert("Nový partner bol úspešne pridaný!");
}

function deletePartnerFromAdmin(index) {
  if (confirm("Naozaj chcete zmazať tohto partnera?")) {
    currentData.about.partners.splice(index, 1);
    saveClubData(currentData);
    renderAdminPartnersList();
  }
}

// --------------------------------------------------------------
// 8. MANAŽMENT & HISTÓRIA
// --------------------------------------------------------------
function renderAdminManagementList() {
  const container = document.getElementById("admin-management-list");
  if (!container) return;

  const mgmt = currentData.about?.management || [];
  if (mgmt.length === 0) {
    container.innerHTML = `<div class="text-center py-6 text-slate-400">Zatiaľ nie sú zadaní žiadni členovia vedenia. Pridajte člena cez formulár vyššie.</div>`;
    return;
  }

  container.innerHTML = mgmt.map((m, idx) => `
    <div class="p-4 bg-slate-50 rounded-xl border border-slate-200 relative group space-y-3">
      <div class="flex items-center justify-between pb-2 border-b border-slate-200">
        <span class="text-xs font-bold text-pink-600 uppercase flex items-center gap-1.5">
          <i class="fa-solid fa-user-tie"></i> Funkcionár #${idx + 1}
        </span>
        <button onclick="deleteMgmtMemberFromAdmin(${idx})" class="text-slate-400 hover:text-red-600 p-1 transition" title="Odstrániť člena">
          <i class="fa-solid fa-trash-can text-sm"></i> Zmazať
        </button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label class="block text-[10px] font-bold text-slate-500 mb-1">Meno a priezvisko</label>
          <input type="text" value="${m.name || ''}" oninput="updateMgmtMember(${idx}, 'name', this.value)" onchange="updateMgmtMember(${idx}, 'name', this.value)" class="w-full bg-white border border-slate-300 rounded p-1.5 text-xs font-bold">
        </div>
        <div>
          <label class="block text-[10px] font-bold text-slate-500 mb-1">Rola / Funkcia</label>
          <input type="text" value="${m.role || ''}" oninput="updateMgmtMember(${idx}, 'role', this.value)" onchange="updateMgmtMember(${idx}, 'role', this.value)" class="w-full bg-white border border-slate-300 rounded p-1.5 text-xs font-semibold">
        </div>
        <div>
          <label class="block text-[10px] font-bold text-slate-500 mb-1">Telefón</label>
          <input type="text" value="${m.phone || ''}" oninput="updateMgmtMember(${idx}, 'phone', this.value)" onchange="updateMgmtMember(${idx}, 'phone', this.value)" class="w-full bg-white border border-slate-300 rounded p-1.5 text-xs">
        </div>
        <div>
          <label class="block text-[10px] font-bold text-slate-500 mb-1">Email</label>
          <input type="email" value="${m.email || ''}" oninput="updateMgmtMember(${idx}, 'email', this.value)" onchange="updateMgmtMember(${idx}, 'email', this.value)" class="w-full bg-white border border-slate-300 rounded p-1.5 text-xs">
        </div>
      </div>
      <div>
        <label class="block text-[10px] font-bold text-slate-500 mb-1">Pôsobnosť / Bio</label>
        <input type="text" value="${m.bio || ''}" oninput="updateMgmtMember(${idx}, 'bio', this.value)" onchange="updateMgmtMember(${idx}, 'bio', this.value)" class="w-full bg-white border border-slate-300 rounded p-1.5 text-xs" placeholder="Popis pôsobnosti...">
      </div>
    </div>
  `).join("");
}

function updateMgmtMember(index, field, value) {
  if (currentData.about?.management?.[index]) {
    currentData.about.management[index][field] = value.trim();
    saveClubData(currentData);
  }
}

function saveAllManagementChanges() {
  saveClubData(currentData);
  alert("Všetky zmeny vo vedení klubu boli úspešne uložené!\n\nTip: Ak chcete, aby sa zmeny trvalo zobrazili všetkým návštevníkom na GitHube, stiahnite aktualizovaný súbor data.js v hornej lište administrácie a nahrajte ho na GitHub.");
}

function addMgmtMemberFromAdmin() {
  const name = document.getElementById("mgmt-new-name").value.trim();
  const role = document.getElementById("mgmt-new-role").value.trim();
  const phone = document.getElementById("mgmt-new-phone").value.trim();
  const email = document.getElementById("mgmt-new-email").value.trim();
  const bio = document.getElementById("mgmt-new-bio").value.trim();

  if (!name || !role) {
    alert("Vyplňte prosím meno a rolu člena vedenia.");
    return;
  }

  if (!currentData.about) currentData.about = {};
  if (!currentData.about.management) currentData.about.management = [];

  currentData.about.management.push({ name, role, phone, email, bio });
  saveClubData(currentData);
  renderAdminManagementList();

  document.getElementById("mgmt-new-name").value = "";
  document.getElementById("mgmt-new-role").value = "";
  document.getElementById("mgmt-new-phone").value = "";
  document.getElementById("mgmt-new-email").value = "";
  document.getElementById("mgmt-new-bio").value = "";
  alert(`Nový člen vedenia (${name}) bol úspešne pridaný!`);
}

function deleteMgmtMemberFromAdmin(index) {
  const member = currentData.about?.management?.[index];
  const name = member ? member.name : "tohto člena";
  if (confirm(`Naozaj chcete odstrániť ${name} z vedenia klubu?`)) {
    currentData.about.management.splice(index, 1);
    saveClubData(currentData);
    renderAdminManagementList();
  }
}

function renderAdminHistoryList() {
  const container = document.getElementById("admin-history-list");
  if (!container) return;

  const history = currentData.about?.historyTimeline || [];
  if (history.length === 0) {
    container.innerHTML = `<div class="text-center py-6 text-slate-400">Zatiaľ nie sú zaznamenané žiadne míľniky histórie. Pridajte míľnik cez formulár vyššie.</div>`;
    return;
  }

  container.innerHTML = history.map((item, idx) => `
    <div class="p-4 bg-slate-50 rounded-xl border border-slate-200 relative group space-y-2">
      <div class="flex items-center justify-between pb-2 border-b border-slate-200">
        <span class="text-xs font-bold text-pink-600 uppercase flex items-center gap-1.5">
          <i class="fa-solid fa-flag"></i> Míľnik #${idx + 1}
        </span>
        <button onclick="deleteHistoryItemFromAdmin(${idx})" class="text-slate-400 hover:text-red-600 p-1 transition" title="Odstrániť míľnik">
          <i class="fa-solid fa-trash-can text-sm"></i> Zmazať
        </button>
      </div>
      <div class="flex flex-col sm:flex-row items-start gap-3">
        <div class="w-full sm:w-28 shrink-0">
          <label class="block text-[10px] font-bold text-slate-500 mb-1">Rok</label>
          <input type="text" value="${item.year}" onchange="updateHistoryItem(${idx}, 'year', this.value)" class="w-full bg-white border border-slate-300 rounded p-1.5 text-xs font-bold text-center">
        </div>
        <div class="w-full flex-grow">
          <label class="block text-[10px] font-bold text-slate-500 mb-1">Názov udalosti</label>
          <input type="text" value="${item.title}" onchange="updateHistoryItem(${idx}, 'title', this.value)" class="w-full bg-white border border-slate-300 rounded p-1.5 text-xs font-bold">
        </div>
      </div>
      <div>
        <label class="block text-[10px] font-bold text-slate-500 mb-1">Podrobný popis míľnika</label>
        <textarea onchange="updateHistoryItem(${idx}, 'text', this.value)" class="w-full bg-white border border-slate-300 rounded p-1.5 text-xs" rows="2">${item.text}</textarea>
      </div>
    </div>
  `).join("");
}

function addHistoryItemFromAdmin() {
  const year = document.getElementById("hist-new-year").value.trim();
  const title = document.getElementById("hist-new-title").value.trim();
  const text = document.getElementById("hist-new-text").value.trim();

  if (!year || !title || !text) {
    alert("Vyplňte prosím rok, názov a popis míľnika.");
    return;
  }

  if (!currentData.about) currentData.about = {};
  if (!currentData.about.historyTimeline) currentData.about.historyTimeline = [];

  currentData.about.historyTimeline.push({ year, title, text });
  saveClubData(currentData);
  renderAdminHistoryList();

  document.getElementById("hist-new-year").value = "";
  document.getElementById("hist-new-title").value = "";
  document.getElementById("hist-new-text").value = "";
  alert(`Nový míľnik z roku ${year} bol úspešne pridaný!`);
}

function deleteHistoryItemFromAdmin(index) {
  const item = currentData.about?.historyTimeline?.[index];
  const year = item ? item.year : "tento míľnik";
  if (confirm(`Naozaj chcete odstrániť míľnik z roku ${year}?`)) {
    currentData.about.historyTimeline.splice(index, 1);
    saveClubData(currentData);
    renderAdminHistoryList();
  }
}

function updateHistoryItem(index, field, value) {
  if (currentData.about?.historyTimeline?.[index]) {
    currentData.about.historyTimeline[index][field] = value.trim();
    saveClubData(currentData);
  }
}

// --------------------------------------------------------------
// 9. EXPORT & ZÁLOHOVANIE DATA.JS
// --------------------------------------------------------------
function generateDataJsContent() {
  return `// ==============================================================
// ŠK JUNIOR IVANKA PRI NITRE - DÁTOVÁ ŠTRUKTÚRA KLUBU
// Tento súbor bol automaticky vygenerovaný z Administrácie.
// ==============================================================

const CLUB_DATA = ${JSON.stringify(currentData, null, 2)};

// Pomocné funkcie pre prácu s dátami a localStorage
function getClubData() {
  const stored = localStorage.getItem("sk_junior_club_data");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed) {
        const merged = { ...CLUB_DATA, ...parsed };
        if (CLUB_DATA.teams) {
          merged.teams = merged.teams || {};
          for (const key in CLUB_DATA.teams) {
            if (!merged.teams[key]) {
              merged.teams[key] = CLUB_DATA.teams[key];
            } else {
              merged.teams[key].table = CLUB_DATA.teams[key].table;
              merged.teams[key].matches = CLUB_DATA.teams[key].matches;
              merged.teams[key].lastMatch = CLUB_DATA.teams[key].lastMatch;
              merged.teams[key].nextMatch = CLUB_DATA.teams[key].nextMatch;
              if (parsed.teams && parsed.teams[key]) {
                if (parsed.teams[key].roster && parsed.teams[key].roster.length > 0) merged.teams[key].roster = parsed.teams[key].roster;
                if (parsed.teams[key].staff && parsed.teams[key].staff.length > 0) merged.teams[key].staff = parsed.teams[key].staff;
              }
            }
          }
        }
        if (CLUB_DATA.lastMatch) merged.lastMatch = CLUB_DATA.lastMatch;
        if (CLUB_DATA.nextMatch) merged.nextMatch = CLUB_DATA.nextMatch;
        if (CLUB_DATA.upcomingMatches) merged.upcomingMatches = CLUB_DATA.upcomingMatches;
        if (parsed.about?.management?.length > 0) { merged.about = merged.about || {}; merged.about.management = parsed.about.management; }
        if (parsed.about?.historyTimeline?.length > 0) { merged.about = merged.about || {}; merged.about.historyTimeline = parsed.about.historyTimeline; }
        if (parsed.about?.partners?.length > 0) { merged.about = merged.about || {}; merged.about.partners = parsed.about.partners; }
        if (parsed.sponsors?.length > 0) merged.sponsors = parsed.sponsors;
        if (parsed.articles?.length > 0) merged.articles = parsed.articles;
        if (parsed.gallery?.length > 0) merged.gallery = parsed.gallery;
        return merged;
      }
    } catch (e) {
      console.warn("Chyba:", e);
    }
  }
  return CLUB_DATA;
}

function saveClubData(data) {
  data.dataVersion = (data.dataVersion || 80) + 1;
  data.lastSyncTimestamp = Date.now();
  localStorage.setItem("sk_junior_club_data", JSON.stringify(data));
  try {
    const payload = {
      clubInfo: data.clubInfo,
      management: data.about?.management || [],
      historyTimeline: data.about?.historyTimeline || [],
      partners: data.about?.partners || [],
      sponsors: data.sponsors || [],
      articles: data.articles || [],
      gallery: data.gallery || []
    };
    fetch("api/save_club_content.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).catch(function() {});
  } catch (e) {}
}

function forceSyncWithDataJs() {
  const current = getClubData();
  localStorage.setItem("sk_junior_club_data", JSON.stringify(current));
  return current;
}
`;
}

function downloadCustomDataJson() {
  const exportData = {
    clubInfo: currentData.clubInfo,
    management: currentData.about?.management || [],
    historyTimeline: currentData.about?.historyTimeline || [],
    partners: currentData.about?.partners || [],
    sponsors: currentData.sponsors || [],
    articles: currentData.articles || [],
    gallery: currentData.gallery || [],
    teams: currentData.teams || {}
  };
  const jsonStr = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "club_custom_data.json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  alert("Súbor club_custom_data.json bol úspešne stiahnutý! Nahraďte ním súbor v hlavnom priečinku projektu. Vďaka tomu týždenná synchronizácia zápasov nikdy neprepíše vaše vedenie klubu ani sponzorov!");
}

function downloadUpdatedDataJs() {
  const content = generateDataJsContent();
  const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "data.js";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  alert("Súbor data.js bol úspešne stiahnutý! Nahrajte ho do priečinka 'js/' na vašom hostingu pre trvalé uloženie.");
}

function copyDataJsCode() {
  const content = generateDataJsContent();
  navigator.clipboard.writeText(content).then(() => {
    alert("Kompletný kód bol skopírovaný do schránky! Môžete ho vložiť do súboru js/data.js.");
  });
}

function resetToInitialData() {
  if (confirm("Naozaj chcete zosúladiť pamäť prehliadača s aktuálnym súborom js/data.js? Všetky staré alebo neaktuálne záznamy v pamäti sa prepíšu dátami zo súboru data.js.")) {
    localStorage.removeItem("sk_junior_club_data");
    if (typeof forceSyncWithDataJs === "function") {
      forceSyncWithDataJs();
    }
    alert("Pamäť prehliadača bola úspešne zosúladená so súborom data.js!");
    window.location.reload();
  }
}
