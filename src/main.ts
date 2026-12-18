import {Component, DestroyRef, ElementRef, afterNextRender, inject, provideZonelessChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {animate} from './animation';
import {preload} from './preload';
import {Room} from './room';
import {Turntable} from './turntable';
import {Magnifier} from './magnifier';
import {scenes} from './scenes';

@Component({
  selector: 'nwr-intro',
  imports: [Room, Turntable, Magnifier],
  template: `
    <main class="camera" #camera>
      <img [src]="scenes[0].src" alt="" draggable="false">
      <img [src]="scenes[1].src" alt="" draggable="false">
      <nwr-room />
    </main>
    <nwr-turntable #player [camera]="camera" />
    @if (player.ready()) {
      <span class="signature">几<br>山<br>尺</span>
      <nwr-magnifier [camera]="camera" />
    }
  `,
  styles: `
    main > img:first-child { z-index: 2 }
    main > img:nth-child(2) { z-index: 1 }
  `
})
class Intro {
  readonly scenes = scenes;
  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const camera = host.querySelector('main')!;
      preload(Array.from(camera.querySelectorAll('img'))).then(loaded => {
        if (!destroy.destroyed) destroy.onDestroy(animate(camera, loaded));
      });
    });
  }
}

bootstrapApplication(Intro, {providers: [provideZonelessChangeDetection()]});
