let historyData = [];

async function analyzeNews() {
  const inputEl = document.getElementById("newsInput");
  const verdictEl = document.getElementById("verdict");
  const confidenceEl = document.getElementById("confidence");
  const explanationEl = document.getElementById("explanation");
  const categoryEl = document.getElementById("category");
  const claimsList = document.getElementById("claimsList");
  const sourcesBox = document.getElementById("sourcesBox");
  const loader = document.getElementById("loader");

  const input = inputEl.value.trim();

  if (!input) {
    alert("Please enter some news content to analyze.");
    return;
  }

  verdictEl.textContent = "Analyzing...";
  confidenceEl.textContent = "...";
  explanationEl.textContent = "Please wait while Authentix AI analyzes the content.";
  if (categoryEl) categoryEl.textContent = "...";
  claimsList.innerHTML = "<li>Processing claims...</li>";
  sourcesBox.innerHTML = "<p>Analyzing source and verification method...</p>";
  loader.classList.remove("hidden");

  try {
    const startTime = Date.now();

    const response = await fetch("http://127.0.0.1:8000/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: input })
    });

    const data = await response.json();

    const elapsedTime = Date.now() - startTime;
    const remainingTime = 2000 - elapsedTime;

    if (remainingTime > 0) {
      await new Promise(resolve => setTimeout(resolve, remainingTime));
    }

    loader.classList.add("hidden");

    verdictEl.textContent = data.verdict || "N/A";

    verdictEl.classList.remove("verdict-fake", "verdict-real", "verdict-uncertain");

    if (data.verdict === "Fake") {
      verdictEl.classList.add("verdict-fake");
    } else if (data.verdict === "Real") {
      verdictEl.classList.add("verdict-real");
    } else {
      verdictEl.classList.add("verdict-uncertain");
    }

    if (data.confidence === "N/A") {
      confidenceEl.textContent = "N/A";
    } else {
      confidenceEl.textContent = data.confidence !== undefined ? `${data.confidence}%` : "N/A";
    }

    explanationEl.textContent = data.explanation || "No explanation available.";

    if (categoryEl) {
      categoryEl.textContent = data.category || "General Claim";
    }

    claimsList.innerHTML = "";
    if (data.key_claims && data.key_claims.length > 0) {
      data.key_claims.forEach(claim => {
        const li = document.createElement("li");
        li.textContent = claim;
        claimsList.appendChild(li);
      });
    } else {
      claimsList.innerHTML = "<li>No key claims found.</li>";
    }

    sourcesBox.innerHTML = `
      <div class="source-chip"><strong>Source of Input:</strong> User-provided text</div>
      <div class="source-chip"><strong>Verification Method:</strong> Hybrid model using linguistic rules, claim extraction, evidence matching, and NLP support</div>
      <div class="source-chip"><strong>Note:</strong> Results are based on heuristic and evidence-based analysis.</div>
    `;

    if (data.external_evidence && data.external_evidence.length > 0) {
      sourcesBox.innerHTML += `<div class="source-chip"><strong>Supporting Evidence:</strong></div>`;

      data.external_evidence.forEach(item => {
  const evidenceItem = document.createElement("div");
  evidenceItem.className = "source-chip";
  evidenceItem.textContent = item;
  sourcesBox.appendChild(evidenceItem);
});
    } else {
      sourcesBox.innerHTML += `<div class="source-chip">No external evidence found.</div>`;
    }

    historyData.unshift({
      text: input,
      verdict: data.verdict
    });

    if (historyData.length > 5) {
      historyData.pop();
    }

    const historyList = document.getElementById("historyList");

    if (historyList) {
      historyList.innerHTML = "";

      historyData.forEach(item => {
        const li = document.createElement("li");
        li.textContent = `${item.text} → ${item.verdict}`;
        historyList.appendChild(li);
      });
    }

  } catch (error) {
    console.error(error);

    loader.classList.add("hidden");
    verdictEl.textContent = "Error";
    confidenceEl.textContent = "N/A";
    explanationEl.textContent = "Could not connect to the backend or process the result.";
    if (categoryEl) categoryEl.textContent = "N/A";
    claimsList.innerHTML = "<li>Connection failed.</li>";
    sourcesBox.innerHTML = "<p>No source details available due to error.</p>";
  }
}

function copyReport() {
  const verdict = document.getElementById("verdict").textContent;
  const confidence = document.getElementById("confidence").textContent;
  const explanation = document.getElementById("explanation").textContent;
  const category = document.getElementById("category")?.textContent || "N/A";

  const claims = Array.from(document.querySelectorAll("#claimsList li"))
    .map(li => "- " + li.textContent)
    .join("\n");

  const report = `
Authentix AI - Analysis Report

Verdict: ${verdict}
Confidence: ${confidence}
Category: ${category}

Explanation:
${explanation}

Key Claims:
${claims}
`;

  navigator.clipboard.writeText(report.trim());
  alert("Report copied to clipboard!");
}

function downloadReport() {
  const verdict = document.getElementById("verdict").textContent;
  const confidence = document.getElementById("confidence").textContent;
  const explanation = document.getElementById("explanation").textContent;
  const category = document.getElementById("category")?.textContent || "N/A";

  const claims = Array.from(document.querySelectorAll("#claimsList li"))
    .map(li => "- " + li.textContent)
    .join("\n");

  const report = `
Authentix AI - Analysis Report

Verdict: ${verdict}
Confidence: ${confidence}
Category: ${category}

Explanation:
${explanation}

Key Claims:
${claims}
`;

  const blob = new Blob([report.trim()], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "Authentix_AI_Report.txt";
  a.click();

  URL.revokeObjectURL(url);
}

function toggleTheme() {
  const body = document.body;
  const button = document.querySelector(".theme-toggle");

  body.classList.toggle("light-mode");

  if (body.classList.contains("light-mode")) {
    button.textContent = "☀️";
  } else {
    button.textContent = "🌙";
  }
}

const headingFonts = [
  "Arial, sans-serif",
  "'Arial Rounded MT Bold', sans-serif",
  "Algerian, serif",
  "Calibri, sans-serif",
  "'Times New Roman', serif",
  "'Trebuchet MS', sans-serif",
  "Georgia, serif",
  "'Brush Script MT', cursive"
];

let currentHeadingFont = 0;

setInterval(() => {
  const heading = document.getElementById("mainHeading");
  if (heading) {
    heading.style.fontFamily = headingFonts[currentHeadingFont];
    currentHeadingFont = (currentHeadingFont + 1) % headingFonts.length;
  }
}, 2000);