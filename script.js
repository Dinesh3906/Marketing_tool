const fields = [
  ["productName", "Product Name"],
  ["category", "Category"],
  ["description", "Description"],
  ["features", "Core Features"],
  ["uniqueFeatures", "Unique Features"],
  ["audience", "Target Audience"],
  ["link", "Website/App Link"],
  ["extraContext", "Additional Context"],
];

const platforms = [
  {
    id: "reddit",
    name: "Reddit",
    maxLength: 40000,
    guidance: "Question-led, community-first, no launch language, invite disagreement.",
  },
  {
    id: "x",
    name: "X",
    maxLength: 280,
    guidance: "Sharp hook, one idea, invite replies, avoid obvious promotion.",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    maxLength: 3000,
    guidance: "Professional lesson, credible founder voice, useful takeaway.",
  },
  {
    id: "facebook",
    name: "Facebook",
    maxLength: 63206,
    guidance: "Relatable story, emotional context, natural question.",
  },
  {
    id: "medium",
    name: "Medium",
    maxLength: 12000,
    guidance: "Article-style outline, authority angle, SEO-friendly headings.",
  },
];

const storageKey = "growthos-automation-studio";
const form = document.querySelector("#growthForm");
const connectorList = document.querySelector("#connectorList");
const platformPicker = document.querySelector("#platformPicker");
const reviewQueue = document.querySelector("#reviewQueue");
const queueStats = document.querySelector("#queueStats");
const promptOutput = document.querySelector("#promptOutput");
const saveStatus = document.querySelector("#saveStatus");

let state = {
  form: {},
  connectors: {},
  selectedPlatforms: platforms.map((platform) => platform.id),
  queue: [],
  showKeys: false,
};

function clean(value, fallback = "[Add details]") {
  return String(value || "").trim() || fallback;
}

function getFormData() {
  return Object.fromEntries(new FormData(form).entries());
}

function buildPrompt(data) {
  const inputRows = fields
    .map(([key, label]) => `${label}:\n${clean(data[key])}`)
    .join("\n\n");

  return `# GROWTH OS AUTOMATION PROMPT

You are GrowthOS, an elite growth strategist, viral content creator, startup marketer, behavioral psychologist, social media strategist, SEO expert, community builder, copywriter, and audience researcher.

Goal:
Create conversations, debates, curiosity, and emotional engagement that naturally lead people to discover the product. The content should never feel like an advertisement.

INPUT

${inputRows}

RULES

1. Curiosity first.
2. Discussion first.
3. Product second.
4. Never start with download, check out, support, or try this now.
5. Use founder discoveries, experiments, lessons, questions, technical insights, emotional stories, and community debates.
6. Respect platform culture.
7. Optimize for trust and comments over clicks.
8. Every post must be reviewed before publishing.

OUTPUT FOR EACH PLATFORM

- Platform
- Draft post
- Hook score
- Curiosity score
- Comment potential
- Platform fit
- Risk notes
- Suggested founder replies`;
}

function connectorDefaults(id) {
  return state.connectors[id] || { endpoint: "", token: "", destination: "" };
}

function saveState() {
  state.form = getFormData();
  localStorage.setItem(storageKey, JSON.stringify(state));
  promptOutput.value = buildPrompt(state.form);
  saveStatus.textContent = "Draft saved";
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    state = { ...state, ...saved };
  } catch {
    localStorage.removeItem(storageKey);
  }

  fields.forEach(([key]) => {
    if (state.form?.[key]) {
      form.elements[key].value = state.form[key];
    }
  });
}

function renderConnectors() {
  connectorList.innerHTML = platforms
    .map((platform) => {
      const connector = connectorDefaults(platform.id);
      const type = state.showKeys ? "text" : "password";
      return `
        <article class="connector-card" data-connector="${platform.id}">
          <div class="connector-title">
            <span>${platform.name}</span>
            <small>${connector.endpoint && connector.token ? "Ready" : "Needs endpoint/key"}</small>
          </div>
          <div class="connector-fields">
            <label>
              Publish endpoint or webhook
              <input data-connector-field="endpoint" value="${escapeAttr(connector.endpoint)}" placeholder="https://api.your-backend.com/post/${platform.id}" autocomplete="off" />
            </label>
            <label>
              API token/key
              <input data-connector-field="token" type="${type}" value="${escapeAttr(connector.token)}" placeholder="Paste token" autocomplete="off" />
            </label>
            <label>
              Destination
              <input data-connector-field="destination" value="${escapeAttr(connector.destination)}" placeholder="Subreddit, page ID, org ID, publication..." autocomplete="off" />
            </label>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderPlatformPicker() {
  platformPicker.innerHTML = platforms
    .map(
      (platform) => `
        <label class="platform-toggle">
          <input type="checkbox" value="${platform.id}" ${state.selectedPlatforms.includes(platform.id) ? "checked" : ""} />
          ${platform.name}
        </label>
      `,
    )
    .join("");
}

function escapeAttr(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function sentenceFromList(value) {
  return clean(value, "the workflow").split(/\n|,/)[0].trim();
}

function getHook(data, platform, index) {
  const product = clean(data.productName, "this product");
  const audience = clean(data.audience, "people trying to grow");
  const feature = sentenceFromList(data.uniqueFeatures || data.features);

  const hooks = {
    reddit: [
      `I am testing a less salesy way to talk about ${product}. Would this feel useful or annoying?`,
      `What would make you immediately distrust a ${clean(data.category, "tool")} like ${product}?`,
      `I noticed a weird pattern while building ${product}: people react more to the problem than the feature.`,
    ],
    x: [
      `Tiny growth lesson from building ${product}: the best hook is often the user's frustration, not the feature.`,
      `I used to explain ${product} by listing features. Bad idea. The better angle was: ${feature}.`,
      `Question for ${audience}: what makes a product post feel honest instead of promotional?`,
    ],
    linkedin: [
      `One thing building ${product} taught me: people rarely respond to feature lists, but they do respond to a clearly named frustration.`,
      `I have been experimenting with a quieter launch style for ${product}. The rule: start with the conversation, not the product.`,
      `A useful marketing constraint: if a post about ${product} would not be interesting without the link, rewrite it.`,
    ],
    facebook: [
      `I have been thinking about why some useful tools still feel invisible online. Maybe the problem is how we talk about them.`,
      `Something surprised me while working on ${product}: the most helpful feedback came from a simple question, not a pitch.`,
      `Have you ever ignored a product because the post felt too polished? I am trying to avoid that with ${product}.`,
    ],
    medium: [
      `How I am turning ${product} into a conversation-first growth experiment`,
      `Why product marketing works better when the product comes second`,
      `A practical breakdown of community-first launch content for ${clean(data.category, "software products")}`,
    ],
  };

  return hooks[platform.id][index % hooks[platform.id].length];
}

function buildDraftText(platform, data, index) {
  const product = clean(data.productName, "the product");
  const category = clean(data.category, "tool");
  const description = clean(data.description, "It helps people solve a specific workflow problem.");
  const feature = sentenceFromList(data.uniqueFeatures || data.features);
  const linkLine = data.link?.trim() ? `\n\nContext link for people who ask: ${data.link.trim()}` : "";
  const hook = getHook(data, platform, index);

  if (platform.id === "x") {
    return `${hook}\n\nThe interesting part is that ${feature.toLowerCase()} changes the conversation from "look at my ${category}" to "does this solve a real problem?"\n\nCurious how you would frame it.`;
  }

  if (platform.id === "medium") {
    return `${hook}\n\nIntro:\n${description}\n\nSections:\n1. The user frustration I started with\n2. The experiment I ran before promoting anything\n3. The conversation angles that felt natural\n4. Where ${product} fits without becoming the whole story\n5. What I would test next\n\nTakeaway:\nTreat distribution as community research first, promotion second.${linkLine}`;
  }

  if (platform.id === "reddit") {
    return `${hook}\n\nI am working on ${product}, a ${category}. The thing I am trying to avoid is the usual "I built this, please try it" launch post.\n\nThe current angle is: ${feature}.\n\nIf you saw this in your community, what would make you want to reply? What would make it feel like spam?`;
  }

  if (platform.id === "linkedin") {
    return `${hook}\n\nThe product is ${product}: ${description}\n\nThe marketing temptation is to lead with features. The better path seems to be naming the user's frustration, sharing what we learned, and only then mentioning the product.\n\nCurrent conversation angle:\n${feature}\n\nI would rather earn a thoughtful reply than a low-intent click.`;
  }

  return `${hook}\n\nThe product is ${product}, but I am trying to talk about the problem before the solution.\n\nThe part I think people may relate to:\n${feature}\n\nWhat kind of post makes you actually stop and respond instead of scrolling past?${linkLine}`;
}

function scoreDraft(platform, text) {
  const lengthFit = text.length <= platform.maxLength ? 95 : 70;
  const hasQuestion = text.includes("?") ? 96 : 82;
  const notPromotional = /download|try this now|check out my|support my/i.test(text) ? 60 : 94;
  const curiosity = /what|why|surprised|experiment|curious|noticed/i.test(text) ? 94 : 80;
  const score = Math.round((lengthFit + hasQuestion + notPromotional + curiosity) / 4);
  return {
    hook: Math.min(100, score + 2),
    curiosity,
    comments: hasQuestion,
    fit: lengthFit,
    total: score,
  };
}

function generateQueue() {
  const data = getFormData();
  const count = Math.max(1, Math.min(5, Number(document.querySelector("#postCount").value) || 1));
  const reviewMode = document.querySelector("#reviewMode").value;
  const selected = platforms.filter((platform) => state.selectedPlatforms.includes(platform.id));

  state.queue = selected.flatMap((platform) =>
    Array.from({ length: count }, (_, index) => {
      const text = buildDraftText(platform, data, index);
      const score = scoreDraft(platform, text);
      return {
        id: `${platform.id}-${Date.now()}-${index}`,
        platform: platform.id,
        text,
        approved: reviewMode === "highScore" && score.total >= 90,
        status: "Pending review",
        score,
        createdAt: new Date().toISOString(),
      };
    }),
  );

  saveState();
  renderQueue();
}

function renderQueue() {
  queueStats.textContent = `${state.queue.length} drafts`;

  if (!state.queue.length) {
    reviewQueue.innerHTML = `<div class="empty-state">Fill in the product details, connect at least one platform endpoint, then generate a review queue.</div>`;
    return;
  }

  reviewQueue.innerHTML = state.queue
    .map((draft) => {
      const platform = platforms.find((item) => item.id === draft.platform);
      const statusClass =
        draft.status === "Posted" ? "status-posted" : draft.status.startsWith("Error") ? "status-error" : "status-pending";
      return `
        <article class="draft-card" data-draft="${draft.id}">
          <div class="draft-header">
            <div>
              <span class="draft-platform">${platform.name}</span>
              <div class="draft-meta">
                <span>${draft.text.length}/${platform.maxLength} chars</span>
                <span>${platform.guidance}</span>
              </div>
            </div>
            <label class="approval">
              <input type="checkbox" data-draft-approve ${draft.approved ? "checked" : ""} />
              Approved
            </label>
          </div>
          <textarea data-draft-text>${escapeHtml(draft.text)}</textarea>
          <div class="score-row">
            <span>Hook ${draft.score.hook}</span>
            <span>Curiosity ${draft.score.curiosity}</span>
            <span>Comments ${draft.score.comments}</span>
            <span>Fit ${draft.score.fit}</span>
            <span>Total ${draft.score.total}</span>
          </div>
          <div class="draft-footer">
            <span class="${statusClass}">${escapeHtml(draft.status)}</span>
            <button type="button" data-copy-draft>Copy Post</button>
          </div>
        </article>
      `;
    })
    .join("");
}

async function publishApproved() {
  const approved = state.queue.filter((draft) => draft.approved);
  if (!approved.length) {
    alert("Approve at least one draft before publishing.");
    return;
  }

  for (const draft of approved) {
    const connector = connectorDefaults(draft.platform);
    const platform = platforms.find((item) => item.id === draft.platform);

    if (!connector.endpoint || !connector.token) {
      draft.status = `Error: ${platform.name} endpoint/key missing`;
      continue;
    }

    try {
      const response = await fetch(connector.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${connector.token}`,
        },
        body: JSON.stringify({
          platform: draft.platform,
          destination: connector.destination,
          text: draft.text,
          product: state.form.productName,
          source: "GrowthOS Automation Studio",
          createdAt: draft.createdAt,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      draft.status = "Posted";
    } catch (error) {
      draft.status = `Error: ${error.message}`;
    }
  }

  saveState();
  renderQueue();
}

function downloadQueue() {
  const blob = new Blob([JSON.stringify(state.queue, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "growthos-review-queue.json";
  anchor.click();
  URL.revokeObjectURL(url);
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const fallback = document.createElement("textarea");
  fallback.value = text;
  fallback.setAttribute("readonly", "");
  fallback.style.position = "fixed";
  fallback.style.left = "-9999px";
  document.body.appendChild(fallback);
  fallback.select();
  document.execCommand("copy");
  fallback.remove();
}

form.addEventListener("input", () => {
  saveStatus.textContent = "Saving...";
  window.requestAnimationFrame(saveState);
});

connectorList.addEventListener("input", (event) => {
  const card = event.target.closest("[data-connector]");
  const field = event.target.dataset.connectorField;
  if (!card || !field) return;

  const id = card.dataset.connector;
  state.connectors[id] = connectorDefaults(id);
  state.connectors[id][field] = event.target.value;
  saveState();
});

platformPicker.addEventListener("change", () => {
  state.selectedPlatforms = Array.from(platformPicker.querySelectorAll("input:checked")).map((input) => input.value);
  saveState();
});

reviewQueue.addEventListener("input", (event) => {
  const card = event.target.closest("[data-draft]");
  if (!card) return;
  const draft = state.queue.find((item) => item.id === card.dataset.draft);
  if (!draft) return;

  if (event.target.matches("[data-draft-text]")) {
    const platform = platforms.find((item) => item.id === draft.platform);
    draft.text = event.target.value;
    draft.score = scoreDraft(platform, draft.text);
  }

  if (event.target.matches("[data-draft-approve]")) {
    draft.approved = event.target.checked;
  }

  saveState();
});

reviewQueue.addEventListener("change", (event) => {
  const card = event.target.closest("[data-draft]");
  if (!card || !event.target.matches("[data-draft-approve]")) return;
  const draft = state.queue.find((item) => item.id === card.dataset.draft);
  if (!draft) return;
  draft.approved = event.target.checked;
  saveState();
  renderQueue();
});

reviewQueue.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-copy-draft]");
  if (!button) return;
  const card = event.target.closest("[data-draft]");
  const draft = state.queue.find((item) => item.id === card.dataset.draft);
  await copyText(draft.text);
  draft.status = "Copied";
  saveState();
  renderQueue();
});

document.querySelector("#generateButton").addEventListener("click", generateQueue);
document.querySelector("#publishButton").addEventListener("click", publishApproved);
document.querySelector("#downloadButton").addEventListener("click", downloadQueue);
document.querySelector("#copyPromptButton").addEventListener("click", () => copyText(promptOutput.value));

document.querySelector("#maskButton").addEventListener("click", (event) => {
  state.showKeys = !state.showKeys;
  event.target.textContent = state.showKeys ? "Hide Keys" : "Show Keys";
  renderConnectors();
});

document.querySelector("#resetButton").addEventListener("click", () => {
  form.reset();
  localStorage.removeItem(storageKey);
  state = {
    form: {},
    connectors: {},
    selectedPlatforms: platforms.map((platform) => platform.id),
    queue: [],
    showKeys: false,
  };
  renderAll();
});

function renderAll() {
  renderConnectors();
  renderPlatformPicker();
  renderQueue();
  saveState();
}

loadState();
renderAll();
