const applyForm = document.querySelector('#application-form');
if (applyForm) {
  const params = new URLSearchParams(location.search), jobSelect = applyForm.elements.job_id;
  const nameField = applyForm.elements.name, emailField = applyForm.elements.email;
  fetch('/api/me', { credentials: 'same-origin' }).then(r => r.json()).then(({ user }) => {
    if (!user) { location.href = '/pages/login.html?next=apply'; return; }
    if (nameField && !nameField.value) nameField.value = user.name || '';
    if (emailField && !emailField.value && user.email) emailField.value = user.email;
  }).catch(() => {});
  if (params.has('job_id')) { jobSelect.value = params.get('job_id'); }
  api('/api/jobs').then(({ jobs }) => {
    const selected = jobSelect.value;
    jobSelect.innerHTML = '<option value="">Choose a job</option>' + jobs.map(j => `<option value="${j.id}">${escapeHtml(j.title)} — ${escapeHtml(j.company)}</option>`).join('');
    if (selected || params.has('job_id')) jobSelect.value = selected || params.get('job_id');
  }).catch(() => notify('#apply-notice', 'Could not load current jobs. Please refresh and try again.'));
  applyForm.addEventListener('submit', async e => {
    e.preventDefault();
    const notice = document.querySelector('#apply-notice'); notice.classList.add('hidden');
    if (!applyForm.reportValidity()) return;
    const file = applyForm.elements.resume.files[0];
    if (file && file.size > 5 * 1024 * 1024) return notify(notice, 'Resume must be under 5 MB.');
    const submit = applyForm.querySelector('[type=submit]'); submit.disabled = true; submit.textContent = 'Submitting…';
    try { const result = await api('/api/applications', { method: 'POST', body: new FormData(applyForm) }); notify(notice, result.message, 'success'); applyForm.reset(); }
    catch (err) { notify(notice, err.message); }
    finally { submit.disabled = false; submit.textContent = 'Submit application'; }
  });
}
