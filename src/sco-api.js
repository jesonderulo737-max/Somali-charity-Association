export async function scoRequest(action, fields = {}, url = '/api/sco') {
  const response = await fetch(url, {
    method: 'POST', cache: 'no-store', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...fields }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const error = new Error(data.error || data.message || 'request-failed');
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export const authRequest = (path, fields) => scoRequest(undefined, fields, '/api/auth/' + path);
