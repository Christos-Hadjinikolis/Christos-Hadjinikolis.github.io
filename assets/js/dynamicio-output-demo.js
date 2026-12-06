(() => {
  const root = document.querySelector('[data-output-demo]');
  if (!root) return;
  const controls = root.querySelector('.oo-controls');
  const buttons = [...controls.querySelectorAll('button')];
  const panels = [...root.querySelectorAll('[data-output-panel]')];
  const status = root.querySelector('[data-output-status]');
  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-output]');
    if (!button || !controls.contains(button)) return;
    const selected = button.dataset.output;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    panels.forEach(panel => { panel.hidden = panel.dataset.outputPanel !== selected; });
    status.textContent = selected === 'pass' ? 'Passing run: two outputs matched.' : 'Failing run: one matched, one differed. The failing output is retained for inspection.';
  });
  controls.hidden = false;
})();
