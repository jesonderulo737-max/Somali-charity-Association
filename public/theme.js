try {
  const preference = localStorage.getItem('sco-theme-v1');
  document.documentElement.dataset.theme = preference === 'dark' || preference === 'light'
    ? preference
    : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
} catch {
  document.documentElement.dataset.theme = 'light';
}
