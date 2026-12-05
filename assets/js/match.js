const matchForm = document.querySelector('#match-form');
const matchButton = document.querySelector('#match-submit');
const matchNotice = document.querySelector('#match-notice');
const matchResults = document.querySelector('#match-results');

matchForm?.addEventListener('submit', async event => {
  event.preventDefault();
  matchNotice.className = 'hidden';
  matchResults.classList.add('hidden');
  matchButton.disabled = true;
  matchButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Finding matches…';
  try {
    const data = await api('/api/ai-match', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profile: document.querySelector('#profile').value }) });
    if (!data.matches.length) {
      matchResults.innerHTML = '<div class="empty-state"><h3>No matching roles found yet</h3><p>Try adding a few more skills or browse all open roles.</p></div>';
    } else {
      matchResults.innerHTML = `<div class="results-head"><div><span class="eyebrow">AI suggestions</span><h2>Roles to explore</h2></div><span class="pill">${data.matches.length} matches</span></div><div class="listings">${data.matches.map(item => `<article class="match-card"><div class="match-score">${item.score}%<small>fit</small></div><div><h3>${escapeHtml(item.job.title)}</h3><p class="match-company">${escapeHtml(item.job.company)} · ${escapeHtml(item.job.location)}</p><p>${escapeHtml(item.reason)}</p><a class="link-blue" href="/pages/jobs.html?title=${encodeURIComponent(item.job.title)}">Explore this role <i class="fa-solid fa-arrow-right"></i></a></div></article>`).join('')}</div>`;
    }
    matchResults.classList.remove('hidden');
  } catch (error) {
    matchNotice.textContent = error.message;
    matchNotice.className = 'notice error';
  } finally {
    matchButton.disabled = false;
    matchButton.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Find my matches';
  }
});
