import { Component } from '@angular/core';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-pdf-to-excel',
  standalone: true,
  imports: [],
  template: `
  <h2>PDF → Excel (Best Effort)</h2>
  <input type="file" accept="application/pdf" (change)="onFile($event)" />
  <button (click)="convert()">Convert</button>
` ,
  styleUrl: './pdf-to-excel.component.scss'
})
export class PdfToExcelComponent {
  file!: File;
  onFile(e: any) { this.file = e.target.files[0]; }

  async convert() {
    // basic text extraction using pdfjs
    const pdfjs = (window as any)['pdfjs-dist/build/pdf'];
    const array = await this.file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: array }).promise;
    let lines: string[] = [];

    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const c = await page.getTextContent();
      const text = c.items.map((i: any) => i.str).join(' ');
      lines.push(text);
    }

    // naive row splitting
    const splitLines = lines.map(l => l.split(' '));
    const sheet = XLSX.utils.aoa_to_sheet(splitLines);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, 'Sheet1');
    XLSX.writeFile(wb, 'extracted.xlsx');
  }
}
