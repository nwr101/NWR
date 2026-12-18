// Repères mesurés sur des aperçus de 600 × 354. Le rayon sert d'unité de zoom.
export const scenes = [
  {src: 'assets/scenes/scene1.png', x: 299, y: 169, radius: 53},
  {src: 'assets/scenes/scene2.png', x: 296, y: 174, radius: 103},
  {src: 'assets/scenes/scene3.png', x: 281, y: 154, radius: 211},
];

export function frame(element: HTMLElement, index: number) {
  const {x, y} = scenes[index];
  element.style.left = (50 - x / 6) + '%';
  element.style.top = (50 - y / 3.54) + '%';
  element.style.transformOrigin = `${x / 6}% ${y / 3.54}%`;
}
