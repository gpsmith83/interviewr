import './style.css';

const appEl = document.querySelector<HTMLDivElement>('#app')!;

appEl.innerHTML = `
  <div style="max-width: 720px; margin: 48px auto; padding: 0 16px;">
    <h1>Interviewr (Desktop)</h1>
    <p>Electron shell scaffold. Angular renderer integration comes next.</p>
    <div class="card" style="margin-top: 24px;">
      <button id="ping" type="button">Ping preload</button>
      <pre id="out" style="margin-top: 12px; white-space: pre-wrap;"></pre>
    </div>
  </div>
`;

const pingBtn = document.querySelector<HTMLButtonElement>('#ping')!;
const out = document.querySelector<HTMLPreElement>('#out')!;

pingBtn.addEventListener('click', async () => {
  try {
    const res = await window.interviewr?.ping?.();
    out.textContent = JSON.stringify(res ?? { ok: false, error: 'no preload api' }, null, 2);
  } catch (e) {
    out.textContent = String(e);
  }
});
