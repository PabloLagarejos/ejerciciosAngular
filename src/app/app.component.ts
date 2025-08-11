import { Component } from '@angular/core';
import { BuscadorComponent } from './buscador/buscador.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [BuscadorComponent],
  template: `
    <h1>Buscador de Universidades</h1>
    <app-buscador></app-buscador>
  `
})
export class AppComponent {}

