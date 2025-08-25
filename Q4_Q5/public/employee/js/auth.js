const TOKEN_KEY = 'emp_jwt';

  function saveToken(t) { localStorage.setItem(TOKEN_KEY, t); }
  function getToken() { return localStorage.getItem(TOKEN_KEY); }
  function clearToken() { localStorage.removeItem(TOKEN_KEY); }

  async function apiGet(url) {
    const res = await fetch(url, { headers: { 'Authorization': 'Bearer ' + (getToken() || '') }});
    if (res.status === 401) { clearToken(); window.location.href = '/employee/login.html'; return; }
    return res.json();
  }

  async function apiPost(url, body) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + (getToken() || '')
      },
      body: JSON.stringify(body)
    });
    if (res.status === 401) { clearToken(); window.location.href = '/employee/login.html'; return; }
    return res.json();
  }

  function requireAuthOrRedirect() {
    if (!getToken()) window.location.href = '/employee/login.html';
  }