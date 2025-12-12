import { Component } from '@angular/core';
import { PdfService } from '../../services/pdf.service';
import { CommonModule } from '@angular/common';

@Component({ template: `
  <h2>PDF → JPG</h2>
  <input type="file" accept="application/pdf" (change)="onSelect($event)" />
  <div *ngIf="images.length">
    <div *ngFor="let img of images; let i = index">
      <img [src]="img" style="max-width:300px; display:block; margin-bottom:8px" />
      <a [href]="img" download="page-{{i+1}}.jpg">Download</a>
    </div>
  </div>
`,  standalone : true, imports : [CommonModule] })
export class PdfToJpgComponent {
  images: string[] = [];
  constructor(private pdf: PdfService) {}

  async onSelect(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const blobs = await this.pdf.pdfToImages(file, 'image/jpeg', 2);
    this.images = await Promise.all(blobs.map(b => this.blobToDataURL(b)));
  }

  blobToDataURL(blob: Blob) {
    return new Promise<string>(resolve => {
      const r = new FileReader();
      r.onload = () => resolve(r.result as string);
      r.readAsDataURL(blob);
    });
  }
}