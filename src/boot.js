// Runs before anything is drawn, so a dark page never flashes white: the saved choice, else the system's.
let theme;
try { theme = localStorage.getItem('pacer-theme'); } catch { /* storage is blocked */ }
document.documentElement.dataset.theme = theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
