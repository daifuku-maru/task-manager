import { formatTime, parseTime } from '../utils.js';

export function renderStatusInput(task, onChange) {
  const wrap = document.createElement('div');
  wrap.className = 'status-input';

  if (task.statusType === 'checkbox') {
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!task.checked;
    cb.addEventListener('change', () => onChange({ checked: cb.checked }));
    wrap.appendChild(cb);

  } else if (task.statusType === 'percentage') {
    const container = document.createElement('div');
    container.className = 'status-percentage';

    const range = document.createElement('input');
    range.type = 'range';
    range.min = '0';
    range.max = '100';
    range.value = task.percentage ?? 0;

    const label = document.createElement('span');
    label.textContent = `${range.value}%`;

    range.addEventListener('input', () => {
      label.textContent = `${range.value}%`;
      onChange({ percentage: Number(range.value) });
    });

    container.appendChild(range);
    container.appendChild(label);
    wrap.appendChild(container);

  } else if (task.statusType === 'time') {
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'hh:mm';
    input.pattern = '\\d{1,2}:\\d{2}';
    input.className = 'time-input';
    input.value = formatTime(task.timeMinutes ?? 0);

    input.addEventListener('change', () => {
      onChange({ timeMinutes: parseTime(input.value) });
    });

    wrap.appendChild(input);
  }

  return wrap;
}

export function renderStatusDisplay(task) {
  if (task.statusType === 'checkbox') {
    const icon = task.checked ? '✓' : '○';
    const el = document.createElement('span');
    el.className = `status-badge ${task.checked ? 'done' : ''}`;
    el.textContent = icon;
    return el;
  }
  if (task.statusType === 'percentage') {
    const el = document.createElement('div');
    el.className = 'progress-bar-wrap';
    el.innerHTML = `
      <div class="progress-bar">
        <div class="progress-fill" style="width:${task.percentage ?? 0}%"></div>
      </div>
      <span>${task.percentage ?? 0}%</span>
    `;
    return el;
  }
  if (task.statusType === 'time') {
    const el = document.createElement('span');
    el.className = 'status-badge time';
    el.textContent = formatTime(task.timeMinutes ?? 0);
    return el;
  }
  return document.createElement('span');
}
