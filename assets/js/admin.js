const adminList = document.querySelector('#admin-job-list');
const adminForm = document.querySelector('#job-form');
const adminNotice = document.querySelector('#admin-notice');
async function loadAdminJobs() {
  try {
    const { jobs } = await api('/api/jobs');
    adminList.innerHTML = jobs.length ? jobs.map(job => `<article class="job-card"><div class="job-top"><div><span class="pill">${escapeHtml(job.category)}</span><h3 class="job-title">${escapeHtml(job.title)}</h3><div class="company-name">${escapeHtml(job.company)} · ${escapeHtml(job.location)}</div></div></div><p class="job-description">${escapeHtml(job.description)}</p><div class="job-bottom"><span class="salary">${money(job.salary_min, job.salary_max, job.salary_currency)}</span><span class="form-actions"><button class="btn btn-outline btn-small" data-edit="${job.id}">Edit</button><button class="btn btn-small" style="background:#a4443d" data-delete="${job.id}">Delete</button></span></div></article>`).join('') : '<div class="empty-state"><i class="fa-solid fa-briefcase"></i><h3>No active listings yet</h3><p>Post your first job to make it discoverable.</p></div>';
  } catch (error) { adminList.innerHTML = `<div class="notice error">${escapeHtml(error.message)}</div>`; }
}
function resetJobForm() {
  adminForm.reset(); adminForm.elements.job_id.value = ''; document.querySelector('#job-form-title').textContent = 'Post a job';
  adminForm.querySelector('[type=submit]').innerHTML = 'Publish job <i class="fa-solid fa-arrow-right"></i>'; document.querySelector('#cancel-edit').classList.add('hidden');
}
document.querySelector('#new-job-button').addEventListener('click', () => { resetJobForm(); document.querySelector('#job-editor').scrollIntoView({ behavior: 'smooth' }); });
document.querySelector('#cancel-edit').addEventListener('click', resetJobForm);
adminList.addEventListener('click', async event => {
  const edit = event.target.closest('[data-edit]'), remove = event.target.closest('[data-delete]');
  if (edit) {
    try {
      const { job } = await api(`/api/jobs/${edit.dataset.edit}`);
      for (const field of ['title','company','location','category','salary_min','salary_max','salary_currency','job_type','experience','description']) adminForm.elements[field].value = job[field] ?? '';
      adminForm.elements.job_id.value = job.id; document.querySelector('#job-form-title').textContent = 'Edit job listing';
      adminForm.querySelector('[type=submit]').textContent = 'Save changes'; document.querySelector('#cancel-edit').classList.remove('hidden');
      document.querySelector('#job-editor').scrollIntoView({ behavior: 'smooth' });
    } catch (error) { notify(adminNotice, error.message); }
  }
  if (remove && confirm('Remove this job listing from Find Jobs?')) {
    try { const result = await api(`/api/jobs/${remove.dataset.delete}`, { method: 'DELETE' }); notify(adminNotice, result.message, 'success'); await loadAdminJobs(); }
    catch (error) { notify(adminNotice, error.message); }
  }
});
adminForm.addEventListener('submit', async event => {
  event.preventDefault(); if (!adminForm.reportValidity()) return;
  const payload = Object.fromEntries(new FormData(adminForm)); const id = payload.job_id; delete payload.job_id;
  const submit = adminForm.querySelector('[type=submit]'); submit.disabled = true;
  try {
    const result = await api(id ? `/api/jobs/${id}` : '/api/jobs', { method: id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    notify(adminNotice, result.message, 'success'); resetJobForm(); await loadAdminJobs();
  } catch (error) { notify('#job-form-notice', error.message); }
  finally { submit.disabled = false; }
});
loadAdminJobs();
