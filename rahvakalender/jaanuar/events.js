// Measure deliberate visitor actions only, including keyboard activation.
document.addEventListener('click', event => {
  const action = event.target.closest('[data-jan]');
  if (action && typeof window.plausible === 'function') {
    window.plausible('rahvakalender-jaanuar / ' + action.dataset.jan);
  }
}, true);
