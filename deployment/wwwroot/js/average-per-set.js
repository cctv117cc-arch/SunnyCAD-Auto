'use strict';

const DEFAULT_ROW_COUNT = 8;
const MAX_ROW_COUNT = 1000;
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];
const sizeLabels = [...SIZES];
const markerRows = document.getElementById('marker-rows');
const rowCountInput = document.getElementById('number-of-unit');
const calculationStatus = document.getElementById('calculation-status');
const savedMarkerRows = [];
const savedRatioRows = [];
const savedRoundupRows = [];
const markerExamples = [
    { yard: '5', inch: '4', p32: '6', ratio: '5', layer: '4' },
    { yard: '4', inch: '5', p32: '0', ratio: '4', layer: '1' },
    ...Array.from({ length: DEFAULT_ROW_COUNT - 2 }, () => ({ yard: '0', inch: '0', p32: '0', ratio: '0', layer: '1' }))
];
const ratioExamples = [
    { XS: '1', S: '2', M: '3', L: '3', XL: '2', XXL: '1', '3XL': '0', '4XL': '0', layer: '1' },
    { XS: '0', S: '0', M: '1', L: '1', XL: '0', XXL: '0', '3XL': '0', '4XL': '0', layer: '3' },
    { XS: '0', S: '1', M: '0', L: '0', XL: '1', XXL: '0', '3XL': '0', '4XL': '0', layer: '2' },
    { XS: '1', S: '0', M: '0', L: '0', XL: '0', XXL: '1', '3XL': '0', '4XL': '0', layer: '1' }
];
const roundupExamples = [
    { yard: '0', inch: '26', p32: '0', repeat: '2' },
    { yard: '0', inch: '35', p32: '0', repeat: '2' },
    { yard: '0', inch: '28', p32: '0', repeat: '2' },
    ...Array.from({ length: DEFAULT_ROW_COUNT - 3 }, () => ({ yard: '0', inch: '0', p32: '0', repeat: '2' }))
];
let activeSheet = 'average';

/** Round numeric results to the four decimal places specified by the design. */
function roundResult(value) {
    return Number(value.toFixed(4));
}

/** Round a result to four decimals and hide unnecessary trailing zeroes. */
function formatResult(value) {
    if (value === null || !Number.isFinite(value)) {
        return '—';
    }
    const roundedValue = Number(value.toFixed(4));
    return String(roundedValue === 0 ? 0 : roundedValue);
}

/** Format Sheet 2 values as integers without adding decimal zeroes. */
function formatInteger(value) {
    return Number.isInteger(value) ? String(value) : '—';
}

/** Create a labeled number input from a field definition. */
function createNumberInput({ id, label, value = '', min = 0, step = 'any', required = false, field, placeholder = String(value) }) {
    const input = document.createElement('input');
    input.type = 'number';
    input.id = id;
    input.min = min;
    input.step = step;
    input.required = required;
    input.value = value;
    input.placeholder = placeholder;
    input.dataset.field = field;
    input.setAttribute('aria-label', label);
    return input;
}

/** Read a number input, substituting its calculation default while it is blank. */
function readNumberInput(input) {
    if (input.value === '') {
        return input.dataset.field === 'layer' ? 1 : 0;
    }
    return input.valueAsNumber;
}

/** Treat an empty field as its documented calculation default. */
function isNumberInputValid(input, value) {
    return input.value === '' || (input.validity.valid && Number.isFinite(value));
}

/** Display numeric inputs in their shortest equivalent form after editing. */
function normalizeInputDisplay(event) {
    const input = event.target;
    if (input instanceof HTMLInputElement && input.type === 'number' && input.value !== '' && input.validity.valid) {
        input.value = String(input.valueAsNumber);
    }
}

/** Create one editable table cell. */
function createInputCell(input) {
    const cell = document.createElement('td');
    cell.append(input);
    return cell;
}

/** Add an output cell and return its output element. */
function createOutputCell(row, key) {
    const cell = document.createElement('td');
    const output = document.createElement('output');
    output.dataset.result = key;
    cell.append(output);
    row.append(cell);
}

/** Build one marker row and restore values while resizing the table. */
function createMarkerRow(index) {
    const row = document.createElement('tr');
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = index + 1;
    row.append(heading);
    const fields = [
        { key: 'yard', label: 'Yard', value: 0, min: 0, step: 'any' },
        { key: 'inch', label: 'Inch', value: 0, min: 0, step: 'any' },
        { key: 'p32', label: 'P32', value: 0, min: 0, step: 'any' },
        { key: 'ratio', label: 'Ratio (set)', value: 0, min: 0, step: '1' },
        { key: 'layer', label: 'Number of Layer', value: 1, min: 1, step: '1' }
    ];
    fields.forEach((field) => {
        const input = createNumberInput({ ...field, id: `marker-${field.key}-${index + 1}`, label: `${field.label}, row ${index + 1}`, value: savedMarkerRows[index]?.[field.key] ?? '', field: field.key, placeholder: String(field.value) });
        row.append(createInputCell(input));
    });
    ['marker', 'perSet', 'layered'].forEach((key) => createOutputCell(row, key));
    return row;
}

/** Calculate and render all visible marker results and weighted totals. */
function refreshAverage() {
    let totalSet = 0;
    let totalYard = 0;
    let hasInvalidInput = false;
    let hasMissingRatio = false;
    Array.from(markerRows.rows).forEach((row, index) => {
        const values = {};
        let valid = true;
        const saved = {};
        row.querySelectorAll('input').forEach((input) => {
            const numberValue = readNumberInput(input);
            const fieldValid = isNumberInputValid(input, numberValue);
            input.setAttribute('aria-invalid', String(!fieldValid));
            values[input.dataset.field] = numberValue;
            saved[input.dataset.field] = input.value;
            valid = valid && fieldValid;
        });
        savedMarkerRows[index] = saved;
        const marker = valid ? values.yard + (values.inch + values.p32 / 32) / 36 : null;
        const result = valid ? {
            marker: roundResult(marker),
            perSet: values.ratio > 0 ? roundResult(marker / values.ratio) : (marker === 0 ? 0 : null),
            layered: roundResult(marker * values.layer),
            sets: values.ratio * values.layer
        } : { marker: null, perSet: null, layered: null, sets: null };
        row.querySelectorAll('output').forEach((output) => {
            output.value = formatResult(result[output.dataset.result]);
        });
        hasInvalidInput = hasInvalidInput || !valid;
        hasMissingRatio = hasMissingRatio || (valid && result.perSet === null);
        totalSet += result.sets ?? 0;
        totalYard += result.layered ?? 0;
    });
    const average = totalSet > 0 ? totalYard / totalSet : (totalYard === 0 ? 0 : null);
    document.getElementById('total-set').value = formatResult(hasInvalidInput ? null : totalSet);
    document.getElementById('total-yard').value = formatResult(hasInvalidInput ? null : totalYard);
    document.getElementById('average-per-set').value = formatResult(hasInvalidInput ? null : average);
    if (activeSheet === 'average') {
        calculationStatus.textContent = hasInvalidInput
            ? 'Enter non-negative values. Ratio and number of layers must be whole numbers, with at least one layer.'
            : (hasMissingRatio ? 'A marker has a length but a zero ratio. Enter a ratio greater than 0 to calculate length per set.' : 'Results update automatically as you enter data.');
    }
}

/** Resize marker rows while preserving values and enforcing the documented limit. */
function resizeMarkerRows() {
    const count = rowCountInput.valueAsNumber;
    const valid = rowCountInput.validity.valid && Number.isInteger(count) && count >= 1 && count <= MAX_ROW_COUNT;
    rowCountInput.setAttribute('aria-invalid', String(!valid));
    if (!valid) {
        calculationStatus.textContent = 'Enter a whole number of rows from 1 to 1,000.';
        return;
    }
    markerRows.replaceChildren(...Array.from({ length: count }, (_, index) => createMarkerRow(index)));
    refreshAverage();
}

/** Build the ratio table header with editable labels for the eight size columns. */
function renderRatioHeader() {
    const row = document.createElement('tr');
    const rowHeading = document.createElement('th');
    rowHeading.scope = 'col';
    rowHeading.textContent = 'Row';
    row.append(rowHeading);
    sizeLabels.forEach((label, index) => {
        const cell = document.createElement('th');
        cell.scope = 'col';
        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 12;
        input.value = label;
        input.dataset.sizeIndex = index;
        input.setAttribute('aria-label', `Size name ${index + 1}`);
        cell.append(input);
        row.append(cell);
    });
    ['Layers', 'Total Pieces', 'Total Pieces × Layers'].forEach((label) => {
        const cell = document.createElement('th');
        cell.scope = 'col';
        cell.textContent = label;
        row.append(cell);
    });
    document.getElementById('ratio-head').replaceChildren(row);
}

/** Save an edited size heading and keep each input's accessible label in sync. */
function updateSizeLabel(event) {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.dataset.sizeIndex === undefined) {
        return;
    }
    const index = Number(input.dataset.sizeIndex);
    sizeLabels[index] = input.value.trim() || SIZES[index];
    document.querySelectorAll(`#ratio-rows [data-field="${SIZES[index]}"]`).forEach((sizeInput, rowIndex) => {
        sizeInput.setAttribute('aria-label', `${sizeLabels[index]}, row ${rowIndex + 1}`);
    });
}

/** Build one editable ratio row, including size inputs and output columns. */
function createRatioRow(index) {
    const row = document.createElement('tr');
    const saved = savedRatioRows[index] ?? {};
    const rowHeading = document.createElement('th');
    rowHeading.scope = 'row';
    rowHeading.textContent = index === 0 ? 'Base Ratio' : `Split ${index}`;
    row.append(rowHeading);
    SIZES.forEach((size, sizeIndex) => {
        const input = createNumberInput({ id: `ratio-${index + 1}-${size.toLowerCase()}`, label: `${sizeLabels[sizeIndex]}, row ${index + 1}`, value: saved[size] ?? '', min: 0, step: '1', field: size, placeholder: '0' });
        row.append(createInputCell(input));
    });
    const layer = createNumberInput({ id: `ratio-layer-${index + 1}`, label: `Layers, row ${index + 1}`, value: saved.layer ?? '', min: 1, step: '1', field: 'layer', placeholder: '1' });
    row.append(createInputCell(layer));
    createOutputCell(row, 'pieces');
    createOutputCell(row, 'layered');
    return row;
}

/** Sum size values and row totals, then calculate split amounts against the base row. */
function refreshRatio() {
    const rows = Array.from(document.getElementById('ratio-rows').rows);
    const totals = Object.fromEntries(SIZES.map((size) => [size, 0]));
    let hasInvalid = false;
    rows.forEach((row, index) => {
        const saved = {};
        let pieces = 0;
        let valid = true;
        const layer = readNumberInput(row.querySelector('[data-field="layer"]'));
        row.querySelectorAll('input').forEach((input) => {
            const numberValue = readNumberInput(input);
            const inputValid = isNumberInputValid(input, numberValue);
            input.setAttribute('aria-invalid', String(!inputValid));
            saved[input.dataset.field] = input.value;
            valid = valid && inputValid;
            if (input.dataset.field !== 'layer') {
                pieces += numberValue;
                totals[input.dataset.field] += numberValue * layer;
            }
        });
        savedRatioRows[index] = saved;
        const layered = pieces * layer;
        row.querySelector('[data-result="pieces"]').value = valid ? formatInteger(pieces) : '—';
        row.querySelector('[data-result="layered"]').value = valid ? formatInteger(layered) : '—';
        hasInvalid = hasInvalid || !valid;
    });
    const baseValues = rows[0] ? Object.fromEntries(SIZES.map((size) => [size, readNumberInput(rows[0].querySelector(`[data-field="${size}"]`))])) : {};
    SIZES.forEach((size) => {
        totals[size] -= baseValues[size] ?? 0;
    });
    const foot = document.createElement('tr');
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = 'Split Total';
    foot.append(label);
    SIZES.forEach((size) => {
        const cell = document.createElement('td');
        cell.textContent = hasInvalid ? '—' : formatInteger(totals[size]);
        foot.append(cell);
    });
    foot.append(document.createElement('td'), document.createElement('td'), document.createElement('td'));
    document.getElementById('ratio-foot').replaceChildren(foot);
    if (activeSheet === 'ratio') {
        calculationStatus.textContent = hasInvalid ? 'Enter whole, non-negative size ratios and a whole number of layers of at least 1.' : 'Split totals are calculated excluding the base ratio.';
    }
}

/** Resize ratio rows while preserving entered names and values. */
function resizeRatioRows() {
    const input = document.getElementById('ratio-row-count');
    const count = input.valueAsNumber;
    const valid = input.validity.valid && Number.isInteger(count) && count >= 2 && count <= 100;
    input.setAttribute('aria-invalid', String(!valid));
    if (!valid) {
        calculationStatus.textContent = 'Enter a whole number of ratio rows from 2 to 100.';
        return;
    }
    const body = document.getElementById('ratio-rows');
    body.replaceChildren(...Array.from({ length: count }, (_, index) => createRatioRow(index)));
    refreshRatio();
}

/** Build one roundup row and restore values from the previous table size. */
function createRoundupRow(index) {
    const row = document.createElement('tr');
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = index + 1;
    row.append(heading);
    const saved = savedRoundupRows[index] ?? {};
    [
        { key: 'yard', label: 'Yard', value: 0, step: 'any' },
        { key: 'inch', label: 'Inch', value: 0, step: 'any' },
        { key: 'p32', label: 'P32', value: 0, step: 'any' },
        { key: 'repeat', label: 'Repeat inch', value: savedRoundupRows[index - 1]?.repeat ?? '', step: 'any' }
    ].forEach((field) => {
        const input = createNumberInput({ id: `roundup-${field.key}-${index + 1}`, label: `${field.label}, row ${index + 1}`, value: saved[field.key] ?? (field.key === 'repeat' ? field.value : ''), min: 0, step: field.step, field: field.key, placeholder: '0' });
        row.append(createInputCell(input));
    });
    ['totalInch', 'repeatCount', 'rounded', 'plus'].forEach((key) => createOutputCell(row, key));
    return row;
}

/** Calculate and render roundup values for each row. */
function refreshRoundup() {
    const rows = Array.from(document.getElementById('roundup-rows').rows);
    let hasInvalid = false;
    rows.forEach((row, index) => {
        const values = {};
        const saved = {};
        let valid = true;
        row.querySelectorAll('input').forEach((input) => {
            const numberValue = readNumberInput(input);
            const inputValid = isNumberInputValid(input, numberValue);
            input.setAttribute('aria-invalid', String(!inputValid));
            values[input.dataset.field] = numberValue;
            saved[input.dataset.field] = input.value;
            valid = valid && inputValid;
        });
        savedRoundupRows[index] = saved;
        const totalInch = values.yard * 36 + values.inch + values.p32 / 32;
        const repeatCount = values.repeat > 0 ? Math.ceil(totalInch / values.repeat) : (totalInch === 0 ? 0 : null);
        const rounded = repeatCount === null ? null : repeatCount * values.repeat;
        const result = { totalInch, repeatCount, rounded, plus: rounded === null ? null : rounded + values.repeat };
        row.querySelectorAll('output').forEach((output) => {
            output.value = formatResult(valid ? result[output.dataset.result] : null);
        });
        hasInvalid = hasInvalid || !valid || repeatCount === null;
    });
    if (activeSheet === 'roundup') {
        calculationStatus.textContent = hasInvalid ? 'Enter a repeat greater than 0 for rows with a length. Values must be non-negative.' : 'Roundup results update automatically as you enter data.';
    }
}

/** Resize roundup rows while keeping prior entries and repeating the prior repeat value. */
function resizeRoundupRows() {
    const input = document.getElementById('roundup-row-count');
    const count = input.valueAsNumber;
    const valid = input.validity.valid && Number.isInteger(count) && count >= 1 && count <= MAX_ROW_COUNT;
    input.setAttribute('aria-invalid', String(!valid));
    if (!valid) {
        calculationStatus.textContent = 'Enter a whole number of roundup rows from 1 to 1,000.';
        return;
    }
    const body = document.getElementById('roundup-rows');
    const previousRows = savedRoundupRows.slice();
    savedRoundupRows.length = count;
    const rows = Array.from({ length: count }, (_, index) => {
        savedRoundupRows[index] = previousRows[index] ?? {};
        const row = createRoundupRow(index);
        const rowValues = {};
        row.querySelectorAll('input').forEach((input) => {
            rowValues[input.dataset.field] = input.value;
        });
        savedRoundupRows[index] = rowValues;
        return row;
    });
    body.replaceChildren(...rows);
    refreshRoundup();
}

/** Move to the next editable input in the current row, then the next table row. */
function moveToNextRowInput(event) {
    if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) {
        return;
    }
    const row = event.target.closest('tr');
    const tableBody = row?.parentElement;
    if (!row || !tableBody) {
        return;
    }
    event.preventDefault();
    const inputs = Array.from(row.querySelectorAll('input'));
    const currentIndex = inputs.indexOf(event.target);
    const nextInput = inputs[currentIndex + 1] ?? (row.parentElement?.tagName === 'THEAD'
        ? row.closest('table')?.tBodies[0]?.rows[0]?.querySelector('input')
        : row.nextElementSibling?.querySelector('input'));
    nextInput?.focus();
}

/** Propagate a repeat edit to all rows below the edited row. */
function syncRoundupRepeat(event) {
    if (!(event.target instanceof HTMLInputElement) || event.target.dataset.field !== 'repeat') {
        return;
    }
    const row = event.target.closest('tr');
    let nextRow = row?.nextElementSibling;
    while (nextRow) {
        const repeatInput = nextRow.querySelector('[data-field="repeat"]');
        if (repeatInput) {
            repeatInput.value = event.target.value;
        }
        nextRow = nextRow.nextElementSibling;
    }
}

/** Switch the visible calculator sheet and update accessible tab state. */
function selectSheet(sheetName, focusTab = false) {
    activeSheet = sheetName;
    document.querySelectorAll('.sheet-tab').forEach((tab) => {
        const selected = tab.dataset.sheet === sheetName;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
        if (selected && focusTab) {
            tab.focus();
        }
    });
    if (sheetName === 'average') {
        refreshAverage();
    } else if (sheetName === 'ratio') {
        refreshRatio();
    } else {
        refreshRoundup();
    }
}

/** Clear all entered values while keeping the current row counts and size names. */
function resetAllSheets() {
    savedMarkerRows.length = 0;
    savedRatioRows.length = 0;
    savedRoundupRows.length = 0;
    rowCountInput.value = DEFAULT_ROW_COUNT;
    document.getElementById('ratio-row-count').value = 4;
    document.getElementById('roundup-row-count').value = DEFAULT_ROW_COUNT;
    sizeLabels.splice(0, sizeLabels.length, ...SIZES);
    renderRatioHeader();
    resizeMarkerRows();
    resizeRatioRows();
    resizeRoundupRows();
}

markerRows.addEventListener('input', refreshAverage);
markerRows.addEventListener('blur', normalizeInputDisplay, true);
markerRows.addEventListener('keydown', moveToNextRowInput);
rowCountInput.addEventListener('input', resizeMarkerRows);
document.getElementById('ratio-row-count').addEventListener('input', resizeRatioRows);
document.getElementById('ratio-head').addEventListener('input', updateSizeLabel);
document.getElementById('ratio-rows').addEventListener('input', refreshRatio);
document.getElementById('ratio-rows').addEventListener('blur', normalizeInputDisplay, true);
document.getElementById('ratio-rows').addEventListener('keydown', moveToNextRowInput);
document.getElementById('ratio-head').addEventListener('keydown', moveToNextRowInput);
document.getElementById('roundup-row-count').addEventListener('input', resizeRoundupRows);
document.getElementById('roundup-rows').addEventListener('input', (event) => {
    syncRoundupRepeat(event);
    refreshRoundup();
});
document.getElementById('roundup-rows').addEventListener('blur', normalizeInputDisplay, true);
document.getElementById('roundup-rows').addEventListener('keydown', moveToNextRowInput);
document.querySelectorAll('.sheet-tab').forEach((tab) => {
    tab.addEventListener('click', () => selectSheet(tab.dataset.sheet));
    tab.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            const tabs = Array.from(document.querySelectorAll('.sheet-tab'));
            const index = tabs.indexOf(tab);
            const nextIndex = (index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
            selectSheet(tabs[nextIndex].dataset.sheet, true);
        }
    });
});
document.getElementById('reset-calculation').addEventListener('click', resetAllSheets);
renderRatioHeader();
savedMarkerRows.push(...markerExamples);
savedRatioRows.push(...ratioExamples);
savedRoundupRows.push(...roundupExamples);
resizeMarkerRows();
resizeRatioRows();
resizeRoundupRows();
selectSheet('average');
