const authForm = document.querySelector('#auth-form');
if (authForm) {
  const mode = document.querySelector('#auth-mode'), title = document.querySelector('#auth-title'), submit = authForm.querySelector('[type=submit]'), switchText = document.querySelector('#auth-switch-text'), switchButton = document.querySelector('#auth-switch');
  function setMode(register) {
    mode.value = register ? 'register' : 'login'; title.textContent = register ? 'Create your account' : 'Welcome back'; submit.textContent = register ? 'Create account' : 'Sign in';
    document.querySelector('#name-group').classList.toggle('hidden', !register); authForm.elements.name.required = register;
    switchText.textContent = register ? 'Already have an account?' : 'New to JobPortal?'; switchButton.textContent = register ? 'Sign in' : 'Create account';
  }
  switchButton.addEventListener('click', () => setMode(mode.value !== 'register'));
  const params = new URLSearchParams(location.search);
  authForm.addEventListener('submit', async e => {
    e.preventDefault(); if (!authForm.reportValidity()) return;
    const notice = document.querySelector('#auth-notice'); notice.classList.add('hidden'); submit.disabled = true; submit.textContent = 'Please wait…';
    const register = mode.value === 'register';
    try {
      const result = await api(register ? '/api/register' : '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(authForm))) });
      location.href = params.get('next') === 'apply' ? '/pages/apply.html' : params.get('next') === 'admin' && result.user.role === 'admin' ? '/pages/admin.html' : '/';
    }
    catch (err) { notify(notice, err.message); submit.disabled = false; submit.textContent = register ? 'Create account' : 'Sign in'; }
  });
  setMode(false);
}
