const hero = document.querySelector('#trailer');
const film = hero.querySelector('video');
const invite = hero.querySelector('.invite');
const sound = hero.querySelector('.sound');
const play = hero.querySelector('.play');
const progress = hero.querySelector('.progress');
const resume = document.querySelector('#resume');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let visible = false, paused = reduced, complete = false, opening = true;
let dissolve;
function update() {
  invite.hidden = !opening || film.currentTime >= 6 || complete;
  sound.hidden = !invite.hidden || complete;
  sound.textContent = film.muted ? 'Unmute' : 'Mute';
  play.textContent = complete ? 'Replay' : film.paused ? 'Play' : 'Pause';
  progress.style.transform = 'scaleX(' + (film.currentTime / film.duration || 0) + ')';
}
function start() {
  paused = false;
  film.play().catch(() => update());
}
function visibility() {
  const rect = hero.getBoundingClientRect();
  const next = rect.bottom > 0 && rect.top < innerHeight && !document.hidden;
  if (next === visible) return;
  visible = next;
  if (!visible) {
    if (film.currentTime > 0) opening = false;
    film.muted = true;
    film.pause();
  } else if (!paused && !complete) start();
  update();
}
function cancelDissolve() {
  clearTimeout(dissolve);
  hero.classList.remove('fade');
}
invite.onclick = () => {
  opening = false;
  film.currentTime = 0;
  film.muted = false;
  start();
  update();
};
sound.onclick = () => { film.muted = !film.muted; update(); };
play.onclick = () => {
  cancelDissolve();
  if (complete) { complete = false; film.currentTime = 0; }
  if (film.paused) start();
  else { paused = true; film.pause(); }
};
for (const e of ['timeupdate','play','pause','volumechange']) film.addEventListener(e,update);
film.onended = () => {
  complete = true;
  opening = false;
  film.muted = true;
  update();
  if (!visible || hero.getBoundingClientRect().top < -5) return;
  hero.classList.add('fade');
  dissolve = setTimeout(() => {
    resume.scrollIntoView();
    resume.focus({preventScroll:true});
    cancelDissolve();
  }, reduced ? 0 : 560);
};
window.addEventListener('scroll', () => {cancelDissolve(); visibility();}, {passive:true});
window.addEventListener('resize', visibility);
document.addEventListener('visibilitychange',visibility);
film.onerror = () => { invite.hidden = sound.hidden = play.hidden = true; };
film.muted = true;
visibility();
update();
function fitFrame() {
  if (!film.videoWidth) return;
  const crop = (hero.clientWidth / hero.clientHeight) / (film.videoWidth / film.videoHeight);
  film.classList.toggle('rotated', crop < .79 || crop > 1.6);
}
film.addEventListener('loadedmetadata',fitFrame);
window.addEventListener('resize',fitFrame);
fitFrame();
