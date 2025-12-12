import { Component } from '@angular/core';
import { PdfService } from '../../services/pdf.service';

@Component({ selector: 'app-merge-pdf', template: `
  <h2>Merge PDFs</h2>
  <input type="file" (change)="onFiles($event)" multiple accept="application/pdf" />
  <button (click)="merge()">Merge</button>
`, standalone : true })
export class MergePdfComponent {
  files: File[] = [];
  constructor(private pdf: PdfService) {}
  onFiles(e: Event) {
    const el = e.target as HTMLInputElement;
    this.files = Array.from(el.files || []);
  }
  async merge() {
    if (!this.files.length) return alert('Select files');
    const blob = await this.pdf.mergePdfFiles(this.files);
    this.pdf.saveBlob(blob, 'merged.pdf');
  }
}