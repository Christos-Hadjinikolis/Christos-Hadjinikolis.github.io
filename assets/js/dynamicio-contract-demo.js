(() => {
  const root = document.querySelector('[data-orders-contract]');
  if (!root) return;
  const controls = root.querySelector('.oc-controls');
  const result = root.querySelector('.oc-result');
  const buttons = [...controls.querySelectorAll('button')];
  const defaults = { '1-id': '101', '1-amount': '42.50', '2-id': '102', '2-amount': '19.00', '3-id': '103', '3-amount': '0.00' };
  const scenarios = {
    valid: { message: 'Valid: IDs are present and unique; amounts are present and non-negative.', values: {}, invalid: [], lines: [] },
    duplicate: { message: 'Rejected: order_id 101 appears twice, violating unique=True.', values: { '2-id': '101' }, invalid: ['1-id', '2-id'], lines: ['id'] },
    missing: { message: 'Rejected: a missing order_id violates nullable=False; DynamicIO may fail during casting before validation.', values: { '2-id': 'null' }, invalid: ['2-id'], lines: ['id'] },
    missingAmount: { message: 'Rejected: a missing amount violates nullable=False.', values: { '2-amount': 'null' }, invalid: ['2-amount'], lines: ['amount'] },
    negative: { message: 'Rejected: −5.00 violates ge=0, the non-negative amount rule.', values: { '3-amount': '−5.00' }, invalid: ['3-amount'], lines: ['amount'] }
  };
  function select(name) {
    const scenario = scenarios[name];
    if (!scenario) return;
    root.querySelectorAll('[data-cell]').forEach(cell => {
      const key = cell.dataset.cell;
      cell.textContent = Object.hasOwn(scenario.values, key) ? scenario.values[key] : defaults[key];
      cell.dataset.invalid = String(scenario.invalid.includes(key));
    });
    root.querySelectorAll('[data-schema-line]').forEach(line => { line.dataset.invalid = String(scenario.lines.includes(line.dataset.schemaLine)); });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.scenario === name)));
    result.dataset.state = name === 'valid' ? 'valid' : 'error';
    result.textContent = scenario.message;
  }
  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-scenario]');
    if (button && controls.contains(button)) select(button.dataset.scenario);
  });
  controls.hidden = false;
})();
