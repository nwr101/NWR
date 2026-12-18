import {Component, ElementRef, HostListener, input, viewChild} from '@angular/core';
import {scenes} from './scenes';

@Component({
  selector: 'nwr-magnifier',
  styleUrl: './magnifier.scss',
  template: `
    <button (click)="toggle($event)" [attr.aria-pressed]="active"
      [attr.aria-label]="active ? 'Ranger la loupe' : 'Grossir la chambre ×3'">
    </button>
    <div class="surface" [hidden]="!active" (pointerdown)="move($event)" (pointermove)="move($event)">
      <div #glass class="glass" aria-hidden="true">
        <div #lens class="lens" [style.background-image]="'url(' + room + ')'"></div>
      </div>
    </div>
  `
})
export class Magnifier {
  readonly camera = input.required<HTMLElement>();
  readonly room = scenes[2].src;
  readonly glass = viewChild.required<ElementRef<HTMLElement>>('glass');
  readonly lens = viewChild.required<ElementRef<HTMLElement>>('lens');
  active = false;

  toggle(event: MouseEvent) {
    event.stopPropagation();
    // Le deuxième clic ne doit pas rouvrir la loupe.
    if (!this.active && event.detail > 1) return;
    this.active = !this.active;
    if (this.active) this.center();
  }

  @HostListener('document:click', ['$event'])
  @HostListener('document:auxclick', ['$event'])
  @HostListener('document:contextmenu', ['$event'])
  dismiss(event: MouseEvent) {
    if (!this.active) return;
    // Sur écran tactile, le doigt positionne la loupe.
    if (event instanceof PointerEvent && event.pointerType === 'touch') return;
    event.preventDefault();
    this.close();
  }

  @HostListener('document:mousedown', ['$event'])
  preventAutoScroll(event: MouseEvent) {
    if (this.active && event.button === 1) event.preventDefault();
  }

  @HostListener('window:keydown.escape')
  close() { this.active = false; }

  @HostListener('window:resize')
  center() {
    if (this.active) this.draw(innerWidth / 2, innerHeight / 2);
  }

  move(event: PointerEvent) {
    this.draw(event.clientX, event.clientY);
  }

  private draw(x: number, y: number) {
    const bounds = this.camera().getBoundingClientRect();
    const diameter = Math.min(270, innerWidth * .53, innerHeight * .48);
    const r = diameter / 2;
    const clamp = (v: number, limit: number) => Math.max(r, Math.min(limit - r, v));
    const glass = this.glass().nativeElement;
    glass.style.width = diameter + 'px';
    glass.style.transform = `translate3d(${clamp(x, innerWidth)-r}px,${clamp(y, innerHeight)-r}px,0)`;
    const lens = this.lens().nativeElement;
    const zoom = 3;
    const w = bounds.width * zoom, h = bounds.height * zoom;
    lens.style.backgroundSize = `${w}px ${h}px`;
    lens.style.backgroundPosition = `${r-clamp((x-bounds.left)*zoom,w)}px ${r-clamp((y-bounds.top)*zoom,h)}px`;
  }
}
