const api = async (url, options = {}) => {
  let response;
  try { response = await fetch(url, { credentials: 'same-origin', ...options }); }
  catch (_error) { throw new Error('Cannot reach JobPortal right now. Make sure Flask is running, then try again.'); }
  const data = await response.json().catch(() => ({ success: false, error: 'Unexpected server response.' }));
  if (!response.ok || data.success === false) throw new Error(data.error || 'Request failed.');
  return data;
};
const money = (min, max, currency = 'INR') => {
  if (min == null && max == null) return 'Salary not listed';
  const fmt = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });
  const symbol = currency === 'INR' ? '₹' : `${currency} `;
  if (min == null) return `${symbol}${fmt.format(Number(max))}+ / year`;
  if (max == null) return `${symbol}${fmt.format(Number(min))}+ / year`;
  return `${symbol}${fmt.format(Number(min))} – ${symbol}${fmt.format(Number(max))} / year`;
};
const jobCard = (job, compact = false) => `<article class="job-card">
  <div class="job-top"><div class="company-logo">${job.company.split(/\s+/).map(w => w[0]).slice(0,2).join('').toUpperCase()}</div><span class="pill">${escapeHtml(job.category || 'Opportunity')}</span></div>
  <h3 class="job-title">${escapeHtml(job.title)}</h3><div class="company-name">${escapeHtml(job.company)}</div>
  <div class="job-meta"><span><i class="fa-solid fa-location-dot"></i>${escapeHtml(job.location)}</span><span><i class="fa-regular fa-clock"></i>${escapeHtml(job.job_type)}</span></div>
  <p class="job-description">${escapeHtml(job.description)}</p>
  <div class="job-bottom"><span class="salary">${money(job.salary_min, job.salary_max, job.salary_currency)}</span><a class="btn btn-small" href="/pages/apply.html?job_id=${encodeURIComponent(job.id)}">${compact ? 'Apply' : 'Apply now'}</a></div>
</article>`;
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }
function notify(target, message, type = 'error') {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  el.className = `notice ${type}`; el.textContent = message; el.classList.remove('hidden');
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function initNav() {
  const toggle = document.querySelector('.menu-toggle'), links = document.querySelector('.nav-links');
  toggle?.addEventListener('click', () => { const open = links.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); });
  document.querySelectorAll('[data-logout]').forEach(el => el.addEventListener('click', async e => { e.preventDefault(); try { await api('/api/logout', { method: 'POST' }); location.href = '/'; } catch (err) { notify('#global-notice', err.message); } }));
  fetch('/api/me', { credentials: 'same-origin' }).then(r => r.json()).then(({ user }) => {
    if (!user) return;
    document.querySelectorAll('.nav-right').forEach(host => {
      if (host.querySelector('[data-logout]')) return;
      host.innerHTML = `${user.role === 'admin' ? '<a class="btn btn-outline btn-small" href="/pages/admin.html">Dashboard</a>' : ''}<span class="company-name">Hi, ${escapeHtml(user.name)}</span><button class="btn btn-small" data-logout>Sign out</button>`;
      host.querySelector('[data-logout]').addEventListener('click', async () => { await api('/api/logout', { method: 'POST' }); location.href = '/'; });
    });
  }).catch(() => {});
}
async function loadFeaturedJobs() {
  const host = document.querySelector('#featured-jobs'); if (!host) return;
  try { const { jobs } = await api('/api/jobs?sort=newest'); host.innerHTML = jobs.slice(0, 3).map(j => jobCard(j, true)).join('') || '<p>No jobs are available yet.</p>'; }
  catch (_e) { host.innerHTML = '<p>Job listings are temporarily unavailable. Please try again shortly.</p>'; }
}
initNav(); loadFeaturedJobs();
