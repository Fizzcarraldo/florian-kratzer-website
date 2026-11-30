const panel = document.querySelector('.material-review');
const status = document.getElementById('texture-status');
const choices = [...panel.querySelectorAll('button')];
const scan = new Image();
const scanUrl = new URL('assets/paper002-960.jpg', document.currentScript.src);
let mode = document.body.dataset.intensity;
let loaded = false;

function render() {
  document.body.dataset.intensity = mode;
  document.body.classList.toggle('photo-ready', loaded && mode !== 'local');
  for (const choice of choices) choice.setAttribute('aria-pressed', String(choice.id === mode));
  status.textContent = mode === 'local' ? 'Prozeduraler Vergleich aktiv'
    : loaded ? 'Lokale Papierfotografie aktiv · drei abgestufte Oberflächen'
    : 'Lokale prozedurale Struktur aktiv';
}

for (const choice of choices) {
  choice.addEventListener('click', () => {
    mode = choice.id;
    render();
  });
}
scan.addEventListener('load', () => {
  loaded = true;
  document.body.style.setProperty('--scan', `url("${scanUrl.href}")`);
  render();
});
panel.hidden = false;
render();
scan.src = scanUrl.href;
