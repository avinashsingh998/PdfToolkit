
import { Component } from '@angular/core';
import { PdfService } from '../../services/pdf.service';

@Component({ template: `
  <h2>JPG → PDF</h2>
  <input type="file" accept="image/*" multiple (change)="onFiles($event)" />
  <button (click)="convert()">Convert</button>
`, standalone : true , imports : []})
export class JpgToPdfComponent {
  files: File[] = [];
  constructor(private pdf: PdfService) {}

  onFiles(e: any) { this.files = Array.from(e.target.files); }

  async convert() {
    const blob = await this.pdf.imagesToPdf(this.files);
    this.pdf.saveBlob(blob, 'images.pdf');
  }
}