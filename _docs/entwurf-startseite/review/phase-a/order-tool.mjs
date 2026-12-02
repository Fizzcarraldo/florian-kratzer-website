import { compareQuantities } from './compare-order.mjs';

const form = document.getElementById('order-comparison');
const fields = [form.elements.ordered, form.elements.confirmed];
const status = document.getElementById('summary');
const format = new Intl.NumberFormat('de-DE');

function show(state, message, animate = true) {
  const changed = status.textContent !== message;
  status.dataset.state = state;
  status.textContent = message;
  if (animate && changed && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    status.getAnimations().forEach((animation) => animation.cancel());
    status.animate([{ backgroundColor: '#eed9c7' }, { backgroundColor: 'transparent' }], 180);
  }
}

function markField(field, invalid) {
  field.setAttribute('aria-invalid', String(invalid));
  document.getElementById(field.id + '-error').textContent = invalid ? 'Ganze Zahl im angegebenen Bereich eingeben.' : '';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const result = compareQuantities(...fields.map((field) => field.valueAsNumber));
  for (const field of fields) markField(field, result.invalid[field.name]);
  if (result.state === 'invalid') {
    show('invalid', 'Bitte korrigieren Sie die markierten Mengen.');
    fields.find((field) => result.invalid[field.name]).focus();
  } else if (result.state === 'equal') {
    show('equal', 'Die Mengen stimmen überein.');
  } else {
    const direction = result.difference < 0 ? 'weniger' : 'mehr';
    show('different', format.format(Math.abs(result.difference)) + ' Stück ' + direction + ' bestätigt. Abweichung prüfen.');
  }
});

form.addEventListener('input', (event) => {
  if (!fields.includes(event.target)) return;
  markField(event.target, false);
  show('pending', 'Mengen geändert. Prüfung starten.', false);
});

form.addEventListener('reset', () => {
  for (const field of fields) markField(field, false);
  show('different', '2 Stück weniger bestätigt. Abweichung prüfen.', false);
});

form.noValidate = true;
form.querySelector('fieldset').disabled = false;
