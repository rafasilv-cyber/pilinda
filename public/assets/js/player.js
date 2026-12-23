export function initPlayer(el) {
  const audio = el.querySelector('audio');
  const volume = el.querySelector('input');
  const min = el.querySelector('[data-min]');
  const play = () => audio.play().catch(() => {});
  audio.volume = volume.value;
  volume.hidden = audio.volume !== Number(volume.value); // iPhone só aceita os botões físicos
  audio.onplay = () => el.classList.add('playing');
  audio.onpause = () => el.classList.remove('playing');
  volume.oninput = () => { audio.volume = volume.value; };
  el.querySelector('[data-toggle]').onclick = () => (audio.paused ? play() : audio.pause());
  min.onclick = () => min.setAttribute('aria-expanded', !el.classList.toggle('min'));
  if (matchMedia('(max-width: 599px), (max-height: 500px)').matches) min.click();
  return () => { el.hidden = false; play(); };
}
