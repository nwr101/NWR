import {gsap} from 'gsap';
import {frame, scenes} from './scenes';

export function animate(camera: HTMLElement, loaded: boolean[]) {
  const layers = Array.from(camera.children) as HTMLElement[];
  layers.forEach(frame);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const last = loaded.lastIndexOf(true);
  if (last < 0) throw new Error('Aucune illustration disponible');

  const start = 1.06;
  const room = scenes[2];
  const end = room.radius / scenes[0].radius;
  // La chambre reste au cadrage plein écran minimal défini en SCSS.
  Object.assign(layers[2].style, {left: '0', top: '0', transform: 'none'});
  const state = {progress: 0};
  function render() {
    // Vitesse perçue continue, même aux raccords.
    const zoom = start * Math.pow(end / start, state.progress);
    layers[0].style.transform = `scale(${zoom})`;
    // Rejoindre le repère de la chambre après le premier raccord.
    const drift = smooth(zoom, 2.45, end);
    const scale = zoom * scenes[0].radius / scenes[1].radius;
    const dx = (room.x / 6 - 50) * drift;
    const dy = (room.y / 3.54 - 50) * drift;
    layers[1].style.transform = `translate(${dx}%, ${dy}%) scale(${scale})`;
    // La couche inférieure reste opaque. Ne révéler que des plans déjà plein écran.
    layers[0].style.opacity = String(1 - smooth(zoom, 2.01, 2.45));
    layers[1].style.opacity = String(1 - smooth(zoom, end * .98, end));
  }

  function smooth(zoom: number, from: number, to: number) {
    const t = gsap.utils.clamp(0, 1, (zoom - from) / (to - from));
    return t * t * (3 - 2 * t);
  }

  const timeline = gsap.timeline({paused: true});
  function settle() {
    timeline.pause();
    layers.forEach((layer, i) => {
      layer.style.display = i === last ? 'block' : 'none';
      layer.style.opacity = '1';
      layer.style.willChange = 'auto';
    });
    if (last < 2) layers[last].style.transform = 'scale(1.2)';
  }
  render();
  camera.style.visibility = 'visible';
  if (motion.matches || loaded.includes(false)) settle();
  else {
    layers.forEach(layer => layer.style.willChange = 'transform, opacity');
    timeline.to(state, {
      progress: 1, duration: 3.5, ease: 'sine.inOut',
      onUpdate: render, onComplete: settle
    }).play();
    motion.addEventListener('change', settle, {once: true});
  }
  return () => {
    motion.removeEventListener('change', settle);
    timeline.kill();
  };
}
