(() => {
  const sizeKeys = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];
  let sizeLabels = [...sizeKeys];
  let averageValues = Array.from({ length: 8 }, () => ({}));
  let ratioValues = Array.from({ length: 4 }, () => ({}));
  let activeSheet = 'average';

  const averageBody = document.querySelector('#average-rows');
  const ratioBody = document.querySelector('#ratio-rows');
  const status = document.querySelector('#calculation-status');

  function format(value) {
    if (!Number.isFinite(value)) return '—';
    const rounded = Number(value.toFixed(4));
    return String(Object.is(rounded, -0) ? 0 : rounded);
  }

  function numberInput({ value = '', label, min = 0, step = 'any', placeholder = '0', field }) {
    const input = document.createElement('input');
    input.type = 'number';
    input.min = String(min);
    input.step = String(step);
    input.value = value;
    input.placeholder = placeholder;
    input.name = `${field}-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    input.autocomplete = 'off';
    input.setAttribute('aria-label', label);
    input.dataset.field = field;
    return input;
  }

  function read(input) {
    if (input.value === '') return input.dataset.field === 'layers' ? 1 : 0;
    return input.valueAsNumber;
  }

  function outputCell(row, key) {
    const cell = document.createElement('td');
    const output = document.createElement('output');
    output.dataset.result = key;
    if (row.dataset.kind === 'average') {
      const outputId = { marker: 'maker-length', perSet: 'maker-length-per-set', layered: 'maker-length-x-layers' }[key];
      output.id = `${outputId}-${row.dataset.row}`;
    }
    cell.append(output);
    row.append(cell);
  }

  function renderAverageRows() {
    averageBody.replaceChildren(...averageValues.map((saved, index) => {
      const row = document.createElement('tr');
      row.dataset.kind = 'average';
      row.dataset.row = String(index + 1);
      const heading = document.createElement('th');
      heading.scope = 'row';
      heading.textContent = String(index + 1);
      row.append(heading);
      [
        { field: 'yard', label: 'Yard', placeholder: '0' },
        { field: 'inch', label: 'Inch', placeholder: '0' },
        { field: 'p32', label: 'P32', placeholder: '0' },
        { field: 'ratio', label: 'Ratio (set)', placeholder: '0' },
        { field: 'layers', label: 'Number of Layers', min: 1, step: 1, placeholder: '1' }
      ].forEach((definition) => {
        const input = numberInput({ ...definition, value: saved[definition.field] ?? '', field: definition.field, label: `${definition.label}, row ${index + 1}` });
        input.id = `${definition.field === 'layers' ? 'number-of-layer' : definition.field}-${index + 1}`;
        const cell = document.createElement('td');
        cell.append(input);
        row.append(cell);
      });
      ['marker', 'perSet', 'layered'].forEach((key) => outputCell(row, key));
      return row;
    }));
    refreshAverage();
  }

  function refreshAverage() {
    let totalSets = 0;
    let totalYards = 0;
    let invalid = false;
    let missingRatio = false;
    Array.from(averageBody.rows).forEach((row, index) => {
      const values = {};
      let valid = true;
      const saved = {};
      row.querySelectorAll('input').forEach((input) => {
        const value = read(input);
        const fieldValid = input.value === '' || (input.validity.valid && Number.isFinite(value));
        input.setAttribute('aria-invalid', String(!fieldValid));
        valid &&= fieldValid;
        values[input.dataset.field] = value;
        saved[input.dataset.field] = input.value;
      });
      averageValues[index] = saved;
      const marker = valid ? values.yard + (values.inch + values.p32 / 32) / 36 : NaN;
      const perSet = values.ratio > 0 ? marker / values.ratio : (marker === 0 ? 0 : NaN);
      const layered = marker * values.layers;
      const results = { marker, perSet, layered };
      row.querySelectorAll('output').forEach((output) => { output.value = format(results[output.dataset.result]); });
      totalSets += valid ? values.ratio * values.layers : 0;
      totalYards += valid ? layered : 0;
      invalid ||= !valid;
      missingRatio ||= valid && !Number.isFinite(perSet);
    });
    document.querySelector('#total-set').value = format(invalid ? NaN : totalSets);
    document.querySelector('#total-yard').value = format(invalid ? NaN : totalYards);
    document.querySelector('#total-average').value = format(invalid ? NaN : (totalSets ? totalYards / totalSets : (totalYards ? NaN : 0)));
    if (activeSheet === 'average') status.textContent = invalid ? 'Enter valid non-negative values. Number of Layers must be a whole number of at least 1.' : missingRatio ? 'Enter a ratio greater than 0 to calculate marker length per set.' : '';
  }

  function renderRatioHeader() {
    const row = document.createElement('tr');
    const label = document.createElement('th');
    label.scope = 'col';
    label.textContent = 'Row';
    row.append(label);
    sizeKeys.forEach((key, index) => {
      const cell = document.createElement('th');
      cell.scope = 'col';
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 12;
      input.name = `size-name-${index + 1}`;
      input.autocomplete = 'off';
      input.value = sizeLabels[index];
      input.dataset.sizeIndex = String(index);
      input.setAttribute('aria-label', `Size name ${index + 1}`);
      cell.append(input);
      row.append(cell);
    });
    ['Layers', 'Total Pieces', 'Total Pieces × Layers'].forEach((text) => {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = text;
      row.append(cell);
    });
    document.querySelector('#ratio-head').replaceChildren(row);
  }

  function renderRatioRows() {
    ratioBody.replaceChildren(...ratioValues.map((saved, index) => {
      const row = document.createElement('tr');
      const heading = document.createElement('th');
      heading.scope = 'row';
      heading.textContent = index === 0 ? 'Base Ratio' : `Split ${index}`;
      row.append(heading);
      sizeKeys.forEach((key, sizeIndex) => {
        const input = numberInput({ field: key, value: saved[key] ?? '', label: `${sizeLabels[sizeIndex]}, row ${index + 1}` });
        input.classList.add('size-value');
        input.id = `${key.toLowerCase()}-body-${index + 1}`;
        const cell = document.createElement('td');
        cell.append(input);
        row.append(cell);
      });
      const layers = numberInput({ field: 'layers', value: saved.layers ?? '', label: `Layers, row ${index + 1}`, min: 1, step: 1, placeholder: '1' });
      const layerCell = document.createElement('td');
      layerCell.append(layers);
      row.append(layerCell);
      outputCell(row, 'pieces');
      outputCell(row, 'layered');
      return row;
    }));
    refreshRatio();
  }

  function refreshRatio() {
    const totals = Object.fromEntries(sizeKeys.map((key) => [key, 0]));
    let invalid = false;
    Array.from(ratioBody.rows).forEach((row, index) => {
      const saved = {};
      const values = {};
      let valid = true;
      row.querySelectorAll('input').forEach((input) => {
        const value = read(input);
        const fieldValid = input.value === '' || (input.validity.valid && Number.isFinite(value));
        input.setAttribute('aria-invalid', String(!fieldValid));
        valid &&= fieldValid;
        values[input.dataset.field] = value;
        saved[input.dataset.field] = input.value;
      });
      ratioValues[index] = saved;
      const pieces = sizeKeys.reduce((sum, key) => sum + values[key], 0);
      row.querySelector('[data-result="pieces"]').value = valid ? format(pieces) : '—';
      row.querySelector('[data-result="layered"]').value = valid ? format(pieces * values.layers) : '—';
      sizeKeys.forEach((key) => { totals[key] += valid ? values[key] : 0; });
      invalid ||= !valid;
    });
    const foot = document.createElement('tr');
    const title = document.createElement('th');
    title.scope = 'row';
    title.textContent = 'Split Total';
    foot.append(title);
    sizeKeys.forEach((key) => {
      const cell = document.createElement('td');
      cell.textContent = invalid ? '—' : format(totals[key]);
      foot.append(cell);
    });
    foot.append(document.createElement('td'), document.createElement('td'), document.createElement('td'));
    document.querySelector('#ratio-foot').replaceChildren(foot);
    if (activeSheet === 'ratio') status.textContent = invalid ? 'Enter valid non-negative size values and whole layer counts of at least 1.' : '';
  }

  function selectSheet(name, moveFocus = false, updateUrl = true) {
    activeSheet = name;
    document.querySelectorAll('.sheet-tab').forEach((tab) => {
      const selected = tab.id === `${name}-tab`;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.querySelector(`#${tab.getAttribute('aria-controls')}`).hidden = !selected;
      if (selected && moveFocus) tab.focus();
    });
    if (name === 'average') refreshAverage();
    if (name === 'ratio') refreshRatio();
    if (name === 'roundup') status.textContent = '';
    if (updateUrl && location.hash !== `#${name}`) history.replaceState(null, '', `#${name}`);
  }

  document.querySelectorAll('.sheet-tab').forEach((tab) => {
    tab.addEventListener('click', () => selectSheet(tab.id.replace('-tab', '')));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const tabs = Array.from(document.querySelectorAll('.sheet-tab'));
      const index = tabs.indexOf(tab);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      selectSheet(tabs[next].id.replace('-tab', ''), true);
    });
  });
  window.addEventListener('hashchange', () => {
    const sheet = location.hash.slice(1);
    if (['average', 'ratio', 'roundup'].includes(sheet)) selectSheet(sheet, false, false);
  });

  averageBody.addEventListener('input', refreshAverage);
  ratioBody.addEventListener('input', refreshRatio);
  document.querySelector('#ratio-head').addEventListener('input', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.dataset.sizeIndex === undefined) return;
    const index = Number(input.dataset.sizeIndex);
    sizeLabels[index] = input.value.trim() || sizeKeys[index];
    ratioBody.querySelectorAll(`input[data-field="${sizeKeys[index]}"]`).forEach((field, rowIndex) => {
      field.setAttribute('aria-label', `${sizeLabels[index]}, row ${rowIndex + 1}`);
    });
  });
  document.querySelector('#add-average-btn').addEventListener('click', () => {
    averageValues.push({});
    renderAverageRows();
  });
  document.querySelector('#remove-average-btn').addEventListener('click', () => {
    if (averageValues.length > 1) averageValues.pop();
    renderAverageRows();
  });
  document.querySelector('#add-ratio-btn').addEventListener('click', () => {
    ratioValues.push({});
    renderRatioRows();
  });
  document.querySelector('#remove-ratio-btn').addEventListener('click', () => {
    if (ratioValues.length > 1) ratioValues.pop();
    renderRatioRows();
  });
  document.querySelector('#reset-sample').addEventListener('click', () => {
    if (!window.confirm('Clear all entered values and restore the initial rows?')) return;
    averageValues = Array.from({ length: 8 }, () => ({}));
    ratioValues = Array.from({ length: 4 }, () => ({}));
    sizeLabels = [...sizeKeys];
    renderRatioHeader();
    renderAverageRows();
    renderRatioRows();
    status.textContent = 'Sample values cleared.';
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) return;
    const fields = Array.from(document.querySelectorAll('.sheet-panel:not([hidden]) input'));
    const next = fields[fields.indexOf(event.target) + 1];
    if (next) {
      event.preventDefault();
      next.focus();
    }
  });

  renderRatioHeader();
  renderAverageRows();
  renderRatioRows();
  const requestedSheet = location.hash.slice(1);
  selectSheet(['average', 'ratio', 'roundup'].includes(requestedSheet) ? requestedSheet : 'average');
})();
