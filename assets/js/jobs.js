const listingHost = document.querySelector('#job-listings');
const searchInput = document.querySelector('#job-search');
let searchTimer;
async function loadJobs() {
  if (!listingHost) return;
  listingHost.innerHTML = '<div class="empty-state"><i class="fa-solid fa-spinner fa-spin"></i><p>Finding opportunities…</p></div>';
  const query = new URLSearchParams({ title: searchInput?.value.trim() || '', location: document.querySelector('#job-location')?.value.trim() || '', category: document.querySelector('#job-category')?.value || '', sort: document.querySelector('#job-sort')?.value || 'newest' });
  try {
    const data = await api(`/api/jobs?${query}`);
    document.querySelector('#job-count').textContent = `${data.count} ${data.count === 1 ? 'opportunity' : 'opportunities'}`;
    listingHost.innerHTML = data.jobs.length ? data.jobs.map(job => jobCard(job)).join('') : '<div class="empty-state"><i class="fa-solid fa-magnifying-glass"></i><h3>No matching jobs yet</h3><p>Try another title, location, or category.</p></div>';
  } catch (err) { listingHost.innerHTML = `<div class="notice error">${escapeHtml(err.message)}</div>`; }
}
document.querySelector('#job-filter-form')?.addEventListener('submit', e => { e.preventDefault(); loadJobs(); });
searchInput?.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadJobs, 250); });
['#job-location', '#job-category', '#job-sort'].forEach(sel => document.querySelector(sel)?.addEventListener('change', loadJobs));
loadJobs();
