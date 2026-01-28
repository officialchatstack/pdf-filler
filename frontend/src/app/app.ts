import { Component } from '@angular/core';
import { HeaderComponent } from './components/header/header.component';
import { PdfFormComponent } from './components/pdf-form/pdf-form.component';

@Component({
  selector: 'app-root',
  imports: [HeaderComponent, PdfFormComponent],
  template: `
    <app-header></app-header>
    <app-pdf-form></app-pdf-form>
  `,
  styleUrl: './app.css'
})
export class App {
}
