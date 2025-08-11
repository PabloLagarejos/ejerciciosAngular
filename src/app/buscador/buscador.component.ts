import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap, combineLatestWith, startWith } from 'rxjs/operators';
import { environment } from '../app.config';
import { of, combineLatest } from 'rxjs';

@Component({
  selector: 'app-buscador',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <!-- Selector de país -->
    <select [formControl]="paisControl">
      <option value="">Todos los países</option>
      <option *ngFor="let pais of paises" [value]="pais">{{ pais }}</option>
    </select>

    <!-- Campo de búsqueda -->
    <input [formControl]="searchControl" placeholder="Buscar universidad..." />

    <!-- Indicador de carga -->
    <p *ngIf="cargando">Buscando...</p>

    <!-- Mensaje de error -->
    <p *ngIf="error" style="color: red;">Ocurrió un error al buscar universidades.</p>

    <!-- Resultados -->
    <ul>
              <li *ngFor="let uni of universidades">
                <a
                  *ngIf="uni.web_pages?.length"
                  class="uni-link"
                  [href]="uni.web_pages[0]"
                  target="_blank"
                  rel="noopener noreferrer"
                  [attr.aria-label]="'Abrir web de ' + uni.name"
                  title="Visitar sitio oficial"
                >
                  {{ uni.name }}
                  <!-- icono externo (inline SVG) -->
                  <span class="ext-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18">
                      <path d="M14 3h7v7h-2V6.41l-9.29 9.3-1.42-1.42 9.3-9.29H14V3zM5 5h6v2H7v10h10v-4h2v6H5V5z"/>
                    </svg>
                  </span>
                </a>
                <span class="country"> ({{ uni.country }})</span>
              </li>
    </ul>


    <!-- Mensaje si no hay resultados -->
    <p *ngIf="!cargando && !error && universidades.length === 0 && searchControl.value">
      No se encontraron universidades.
    </p>
  `
})
export class BuscadorComponent implements OnInit {
  searchControl = new FormControl('');
  paisControl = new FormControl('');
  universidades: any[] = [];
  cargando = false;
  error = false;

  // Lista básica de países (puedes ampliarla)
  paises: string[] = [
     'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Argentina', 'Armenia', 'Australia',
  'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium',
  'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil',
  'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cambodia', 'Cameroon', 'Canada',
  'Cape Verde', 'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia',
  'Comoros', 'Congo (Brazzaville)', 'Congo (Kinshasa)', 'Costa Rica', 'Croatia',
  'Cuba', 'Cyprus', 'Czech Republic', 'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic',
  'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea', 'Estonia', 'Eswatini',
  'Ethiopia', 'Fiji', 'Finland', 'France', 'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana',
  'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana', 'Haiti', 'Honduras',
  'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Israel', 'Italy',
  'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati', 'Kuwait', 'Kyrgyzstan',
  'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein', 'Lithuania',
  'Luxembourg', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives', 'Mali', 'Malta', 'Mauritania',
  'Mauritius', 'Mexico', 'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique',
  'Myanmar', 'Namibia', 'Nepal', 'Netherlands', 'New Zealand', 'Nicaragua', 'Niger', 'Nigeria',
  'North Korea', 'North Macedonia', 'Norway', 'Oman', 'Pakistan', 'Palau', 'Panama', 'Papua New Guinea',
  'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania', 'Russia', 'Rwanda',
  'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines', 'Samoa',
  'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 'Senegal', 'Serbia', 'Seychelles',
  'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Solomon Islands', 'Somalia', 'South Africa',
  'South Korea', 'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname', 'Sweden', 'Switzerland',
  'Syria', 'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Timor-Leste', 'Togo', 'Tonga',
  'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'Uganda', 'Ukraine',
  'United Arab Emirates', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan', 'Vanuatu',
  'Vatican City', 'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe'
  ];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    combineLatest([
      this.searchControl.valueChanges.pipe(startWith('')),
      this.paisControl.valueChanges.pipe(startWith(''))
    ]).pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => {
        this.cargando = true;
        this.error = false;
      }),
      switchMap(([nombre, pais]) => {
        if (!nombre || nombre.trim() === '') {
          this.cargando = false;
          return of([] as any[]);
        }
        const url = `${environment.universityApiUrl}?name=${encodeURIComponent(nombre)}${pais ? `&country=${encodeURIComponent(pais)}` : ''}`;
        return this.http.get<any[]>(url).pipe(
          catchError((error) => {
            console.error('Error:', error);
            this.error = true;
            return of([] as any[]);
          })
        );
      }),
      tap(() => this.cargando = false)
    ).subscribe(data => {
      this.universidades = data;
    });
  }
}
