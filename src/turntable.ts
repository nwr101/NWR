import {Component, DestroyRef, ElementRef, afterNextRender, inject, input, signal, viewChild} from '@angular/core';
import {preload} from './preload';

@Component({
  selector: 'nwr-turntable',
  styleUrl: './turntable.scss',
  template: `
    <audio #audio loop preload="auto" src="assets/scenes/03 - Dizzy DROS - Borderline (TPS).mp3"
      (playing)="playing.set(true)" (pause)="playing.set(false)"
      (waiting)="playing.set(false)" (error)="playing.set(false)"></audio>
    <button type="button" [class.ready]="ready()" [disabled]="!ready()"
      [class.playing]="playing()" (click)="toggle()"
      [attr.aria-label]="playing() ? 'Mettre la musique en pause' : 'Lire la musique'">
      <img class="base" src="assets/scenes/CD1.png" alt="" draggable="false">
      <img class="record" src="assets/scenes/CD2.png" alt="" draggable="false">
      <img class="arm" src="assets/scenes/CD3.png" alt="" draggable="false">
      <img class="control" src="assets/scenes/btn.png" alt="" draggable="false">
    </button>
  `
})
export class Turntable {
  readonly camera = input.required<HTMLElement>();
  readonly ready = signal(false);
  readonly playing = signal(false);
  private readonly audio = viewChild.required<ElementRef<HTMLAudioElement>>('audio');
  private readonly gestures = new AbortController();

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const audio = this.audio().nativeElement;
      audio.volume = 0.4;
      const interact = (event: Event) => {
        if (event.composedPath().includes(host)) return;
        if (audio.paused) this.play();
      };
      for (const type of ['click', 'keydown', 'pointerup']) {
        document.addEventListener(type, interact, {signal: this.gestures.signal});
      }
      this.play();

      // Observer la fin de l'intro sans coupler la platine à la durée GSAP.
      const room = this.camera().querySelector<HTMLElement>('nwr-room')!;
      const show = () => {
        if (room.style.display === 'block') {
          observer.disconnect();
          this.ready.set(true);
        }
      };
      const observer = new MutationObserver(show);
      preload(Array.from(host.querySelectorAll('img'))).then(ok => {
        if (destroy.destroyed || !ok.every(Boolean)) return;
        observer.observe(room, {attributes:true, attributeFilter:['style']});
        show();
      });
      destroy.onDestroy(() => {
        observer.disconnect();
        this.gestures.abort();
        audio.pause();
      });
    });
  }

  private play() {
    this.audio().nativeElement.play().then(() => this.gestures.abort()).catch(error => {
      if (!['NotAllowedError', 'AbortError'].includes(error.name)) console.error(error);
    });
  }

  toggle() {
    this.gestures.abort();
    const audio = this.audio().nativeElement;
    if (audio.paused) this.play();
    else audio.pause();
  }
}
