const fields = [
  { id: 'article', initial: 'A-104', expected: 'A-104' },
  { id: 'quantity', initial: '18', expected: 20 },
  { id: 'date', initial: '12.03.', expected: '12.03.' },
].map((field) => ({
  ...field,
  input: document.getElementById(field.id),
  status: document.getElementById(field.id + '-status'),
}));
const summary = document.getElementById('summary');
const reset = document.getElementById('reset');

function validDate(value) {
  const parts = /^(\d{2})\.(\d{2})\.$/.exec(value);
  if (!parts) return false;
  const [, day, month] = parts.map(Number);
  // The example has no year. February 29 is therefore a possible date.
  return month >= 1 && month <= 12 && day >= 1 && day <= new Date(2024, month, 0).getDate();
}

function compare() {
  let different = 0;
  let invalid = 0;
  for (const { id, input, status, expected } of fields) {
    const value = input.value.trim();
    const valid = value !== '' && input.validity.valid && (id !== 'date' || validDate(value));
    const matches = valid && (id === 'quantity' ? input.valueAsNumber : value) === expected;
    input.setAttribute('aria-invalid', String(!valid));
    status.textContent = !valid ? 'Eingabe prüfen' : matches ? 'Stimmt' : 'Abweichung';
    status.className = matches ? 'good' : 'bad';
    if (!valid) invalid++;
    else if (!matches) different++;
  }
  const messages = [];
  if (invalid) messages.push(invalid === 1 ? 'Bitte eine ungültige Eingabe korrigieren.' : `Bitte ${invalid} ungültige Eingaben korrigieren.`);
  if (different) messages.push(different === 1 ? 'Eine Abweichung zur Prüfung.' : `${different} Abweichungen zur Prüfung.`);
  summary.textContent = messages.join(' ') || 'Alle drei Felder stimmen überein.';
  summary.className = messages.length ? 'bad' : 'good';
}

for (const { input } of fields) {
  input.disabled = false;
  input.addEventListener('input', compare);
}
reset.hidden = false;
reset.addEventListener('click', () => {
  for (const { input, initial } of fields) input.value = initial;
  compare();
});
compare();
