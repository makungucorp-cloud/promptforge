const starterPrompt = "A friendly habit tracker with a weekly progress view";
const promptField = document.querySelector("#prompt");
const editor = document.querySelector("#code-editor");
const tabs = document.querySelector("#file-tabs");
const preview = document.querySelector("#preview");
const status = document.querySelector("#build-status");
const buildButton = document.querySelector("#build-button");
const fileInfo = document.querySelector("#file-info");

const initialFiles = {
  "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Habit Garden</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <main class="card">
      <span class="label">YOUR WEEK, IN BLOOM</span>
      <h1>Small steps.<br><em>Big growth.</em></h1>
      <p class="description">Build a little momentum, one day at a time.</p>
      <section class="week" aria-label="Weekly progress">
        <div class="day"><span>M</span><b>✓</b></div>
        <div class="day"><span>T</span><b>✓</b></div>
        <div class="day"><span>W</span><b>·</b></div>
        <div class="day"><span>T</span><b>·</b></div>
        <div class="day"><span>F</span><b>·</b></div>
        <div class="day"><span>S</span><b>·</b></div>
        <div class="day"><span>S</span><b>·</b></div>
      </section>
      <button id="check-in" type="button">Check in for today <span>↗</span></button>
      <p id="message" class="message" aria-live="polite">2 of 7 days complete this week</p>
    </main>
    <script src="app.js"></script>
  </body>
</html>`,
  "styles.css": `* { box-sizing: border-box; }
body {
  min-height: 100vh;
  margin: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #e8eddf;
  color: #27342b;
  font-family: Georgia, serif;
}
.card {
  width: min(100%, 440px);
  padding: 42px;
  border: 1px solid #d7dfcc;
  border-radius: 18px;
  background: #fbfcf8;
  box-shadow: 0 24px 70px #35452a18;
}
.label { color: #75896c; font: 700 10px/1.4 Arial, sans-serif; letter-spacing: .16em; }
h1 { margin: 18px 0 10px; font-size: clamp(42px, 10vw, 58px); line-height: .98; letter-spacing: -2px; }
h1 em { color: #73945d; font-weight: 400; }
.description { margin: 0; color: #758071; font: 14px/1.6 Arial, sans-serif; }
.week { display: grid; grid-template-columns: repeat(7, 1fr); gap: 9px; margin: 34px 0 27px; }
.day { display: grid; justify-items: center; gap: 8px; color: #818a7b; font: 11px Arial, sans-serif; }
.day b { width: 37px; height: 37px; display: grid; place-items: center; border: 1px solid #d9e1d1; border-radius: 50%; color: #799369; font-size: 16px; font-weight: 400; }
.day:nth-child(-n+2) b { border-color: #769263; background: #e5efdd; }
button { width: 100%; padding: 14px 16px; display: flex; justify-content: space-between; border: 0; border-radius: 7px; background: #455e3c; color: white; font: 600 12px Arial, sans-serif; cursor: pointer; }
button:hover { background: #344a2d; }
.message { margin: 14px 0 0; color: #8a9283; text-align: center; font: 11px Arial, sans-serif; }
@media (max-width: 420px) { .card { padding: 28px 22px; } .week { gap: 5px; } .day b { width: 32px; height: 32px; } }`,
  "app.js": `const button = document.querySelector("#check-in");
const message = document.querySelector("#message");
let completed = 2;

button.addEventListener("click", () => {
  if (completed < 7) completed += 1;
  message.textContent = completed === 7
    ? "A full week of progress — amazing work!"
    : completed + " of 7 days complete this week";
  button.innerHTML = completed === 7
    ? "You did it! <span>✓</span>"
    : "Checked in for today <span>✓</span>";
});`
};

let files = { ...initialFiles };
let activeFile = "index.html";

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function renderTabs() {
  tabs.replaceChildren();
  Object.keys(files).forEach((name, index) => {
    const tab = document.createElement("button");
    tab.className = "file-tab";
    tab.type = "button";
    tab.id = `file-tab-${index}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", String(name === activeFile));
    tab.setAttribute("aria-controls", "code-editor");
    tab.textContent = name;
    tab.addEventListener("click", () => selectFile(name));
    tabs.append(tab);
  });
}

function selectFile(name) {
  activeFile = name;
  editor.value = files[name];
  fileInfo.textContent = name;
  renderTabs();
  renderPreview();
}

function renderPreview() {
  const page = files["index.html"]
    .replace(/<link\s+rel=["']stylesheet["']\s+href=["']styles\.css["']\s*\/?>/gi, `<style>${files["styles.css"]}</style>`)
    .replace(/<script\s+src=["']app\.js["']\s*><\/script>/gi, `<script>${files["app.js"]}<\/script>`);
  preview.srcdoc = page;
}

function cleanTitle(prompt) {
  const cleaned = prompt.trim().replace(/^(please\s+)?(build|make|create|design)\s+(me\s+)?(a|an|the)?\s*/i, "");
  return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1).replace(/[.!?]+$/, "") : "Your next idea";
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function createProject(prompt) {
  const title = escapeHtml(cleanTitle(prompt));
  const summary = escapeHtml(prompt.trim());
  files = {
    "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <main class="card">
      <span class="label">A STARTER BUILT FROM YOUR IDEA</span>
      <h1>${title}</h1>
      <p class="description">${summary}</p>
      <form id="idea-form">
        <label for="idea-input">Try your new app</label>
        <div class="input-row">
          <input id="idea-input" placeholder="Write something..." autocomplete="off">
          <button type="submit" aria-label="Send">↗</button>
        </div>
      </form>
      <section id="result" class="result" aria-live="polite">Your app is ready for its first interaction.</section>
      <p class="note">A local starter — edit the files to make it yours.</p>
    </main>
    <script src="app.js"></script>
  </body>
</html>`,
    "styles.css": `* { box-sizing: border-box; }
body {
  min-height: 100vh;
  margin: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #e9eee4;
  color: #263328;
  font-family: Arial, sans-serif;
}
.card {
  width: min(100%, 520px);
  padding: clamp(26px, 7vw, 48px);
  border: 1px solid #dbe2d5;
  border-radius: 16px;
  background: #fbfcf9;
  box-shadow: 0 24px 70px #2c432319;
}
.label { color: #788d6d; font: 700 9px/1.4 Arial, sans-serif; letter-spacing: .15em; }
h1 { margin: 17px 0 12px; color: #25362a; font-size: clamp(30px, 7vw, 46px); line-height: 1.08; letter-spacing: -1.7px; }
.description { margin: 0 0 30px; color: #768172; font-size: 13px; line-height: 1.7; }
form label { display: block; margin-bottom: 8px; color: #4d5d4c; font-size: 11px; font-weight: 700; }
.input-row { display: flex; gap: 8px; }
input { min-width: 0; flex: 1; padding: 12px 13px; border: 1px solid #d8dfd3; border-radius: 6px; outline: none; background: #fff; color: #263328; font: 12px Arial, sans-serif; }
input:focus { border-color: #819c70; box-shadow: 0 0 0 3px #819c7020; }
button { width: 44px; border: 0; border-radius: 6px; background: #496343; color: white; font-size: 17px; cursor: pointer; }
button:hover { background: #354d30; }
.result { min-height: 55px; margin-top: 14px; padding: 14px; border: 1px solid #e0e7db; border-radius: 6px; background: #f4f7f0; color: #596957; font-size: 12px; line-height: 1.6; overflow-wrap: anywhere; }
.note { margin: 18px 0 0; color: #92998e; text-align: center; font-size: 10px; }
@media (max-width: 420px) { .card { padding: 27px 22px; } }`,
    "app.js": `const form = document.querySelector("#idea-form");
const input = document.querySelector("#idea-input");
const result = document.querySelector("#result");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = input.value.trim();
  result.textContent = value
    ? "Your app received: " + value
    : "Add a little detail to get started.";
  input.value = "";
  input.focus();
});`
  };
}

editor.addEventListener("input", () => {
  files[activeFile] = editor.value;
  renderPreview();
  setStatus("Edits are reflected in the live preview.");
});

buildButton.addEventListener("click", () => {
  const prompt = promptField.value.trim();
  if (!prompt) {
    setStatus("Add a short description before building.", true);
    promptField.focus();
    return;
  }

  buildButton.disabled = true;
  setStatus("Scaffolding a local starter project...");
  window.setTimeout(() => {
    createProject(prompt);
    activeFile = "index.html";
    selectFile(activeFile);
    buildButton.disabled = false;
    setStatus("Starter ready. This demo uses a local template, not an AI model.");
  }, 450);
});

document.querySelector("#reset-button").addEventListener("click", () => {
  files = { ...initialFiles };
  promptField.value = starterPrompt;
  selectFile("index.html");
  setStatus("Demo reset. Nothing is saved or sent to a server.");
});

document.querySelector("#refresh-button").addEventListener("click", renderPreview);

renderTabs();
selectFile(activeFile);
