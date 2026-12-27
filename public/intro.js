// Runs before the first paint: hides the headline until home.js starts the opening.
// Released after 3s in case home.js never runs.
document.documentElement.classList.add('intro');
setTimeout(() => document.documentElement.classList.remove('intro'), 3000);
