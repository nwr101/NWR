import {Component} from '@angular/core';
import {scenes} from './scenes';

@Component({
  selector: 'nwr-room',
  template: '<img [src]="room.src" alt="Chambre illustrée de NWR" draggable="false">',
})
export class Room {
  readonly room = scenes[2];
}
