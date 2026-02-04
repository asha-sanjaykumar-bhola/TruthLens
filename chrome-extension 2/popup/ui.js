import { API_URL, FRONTEND_URL } from './util.js';

const root = document.getElementById('root');

function createHeader() {
  const el = document.createElement('div');
  el.className = 'header';

  const h = document.createElement('h1');
  h.textContent = 'TruthLens Quick Check';
  el.appendChild(h);

  const openBtn = document.createElement('button');
  openBtn.className = 'btn';
  openBtn.style.marginLeft = 'auto';
  openBtn.textContent = 'Open Full App';
  openBtn.onclick = () => {
    window.open(FRONTEND_URL, '_blank', 'noopener');
  };

  el.appendChild(openBtn);
  return el;
}

function createInputArea(initialText) {
  const wrapper = document.createElement('div');
  wrapper.className = 'glow-card';

  const textarea = document.createElement('textarea');
  textarea.rows = 4;
  textarea.style.width = '100%';
  textarea.value = initialText || '';

  wrapper.appendChild(textarea);

  const controls = document.createElement('div');
  controls.className = 'controls';

  const analyzeBtn = document.createElement('button');
  analyzeBtn.className = 'btn';
  analyzeBtn.textContent = 'Analyze';

  controls.appendChild(analyzeBtn);
  wrapper.appendChild(controls);

  return { wrapper, textarea, analyzeBtn };
}

function createResultArea() {
  const wrapper = document.createElement('div');
  wrapper.className = 'glow-card';
  wrapper.style.marginTop = '12px';

  const score = document.createElement('div');
  score.className = 'result-score';
  score.textContent = '-';

  const sentiment = document.createElement('div');
  sentiment.className = 'small';
  sentiment.style.marginTop = '6px';

  const shortReport = document.createElement('div');
  shortReport.className = 'small';
  shortReport.style.marginTop = '8px';
  shortReport.style.maxHeight = '60vh';
  shortReport.style.overflowY = 'auto';

  wrapper.appendChild(score);
  wrapper.appendChild(sentiment);
  wrapper.appendChild(shortReport);

  return { wrapper, score, sentiment, shortReport };
}

export function renderUI(initialText) {
  root.innerHTML = '';
  root.appendChild(createHeader());

  const { wrapper: inputWrap, textarea, analyzeBtn } =
    createInputArea(initialText);
  root.appendChild(inputWrap);

  const { wrapper: resultWrap, score, sentiment, shortReport } =
    createResultArea();
  root.appendChild(resultWrap);

  analyzeBtn.addEventListener('click', async () => {
    const value = textarea.value.trim();
    if (!value) {
      alert('Please provide text or URL to analyze');
      return;
    }

    score.textContent = '...';
    sentiment.textContent = '';
    shortReport.textContent = 'Analyzing...';

    try {
      const isUrl = /^https?:\/\//i.test(value);

      const payload = isUrl
        ? { url: value }
        : { text: value };

      const resp = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!resp.ok) {
        const text = await resp.text();
        throw new Error(text || 'Request failed');
      }

      const json = await resp.json();

      if (json?.error) {
        throw new Error(json.error);
      }

      const metrics = json?.metrics || {};

      score.textContent = String(metrics?.trust_score ?? '-');
      sentiment.textContent =
        `${metrics?.sentiment ?? 'Unknown'} | AI: ${metrics?.ai_confidence ?? 0}%`;

      const report =
        json?.report_english ||
        json?.report_original ||
        '';

      const excerpt = report
        .split('\n')
        .filter(Boolean)
        .slice(0, 6)
        .join('\n');

      shortReport.textContent =
        excerpt || 'No forensic report available.';
    } catch (e) {
      console.error('Extension Analysis Error:', e);
      score.textContent = '-';
      sentiment.textContent = '';
      shortReport.textContent = 'Failed to analyze.';
    }
  });
}