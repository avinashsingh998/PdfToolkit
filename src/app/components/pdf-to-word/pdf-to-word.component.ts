import { Component } from '@angular/core';
import { PdfService } from '../../services/pdf.service';
import { Document, Packer, Paragraph } from 'docx';

@Component({ template: `
  <h2>PDF → Word</h2>
  <input type="file" accept="application/pdf" (change)="onFile($event)" />
  <button (click)="convert()">Convert</button>
`, standalone : true })
export class PdfToWordComponent {
  file!: File;
  constructor(private pdf: PdfService) {}

  onFile(e: any) { this.file = e.target.files[0]; }

  async convert() {
    // extract text using pdfjs
    const array = await this.file.arrayBuffer();
    const pdfjs = (window as any)['pdfjs-dist/build/pdf'];
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/.../pdf.worker.min.js';

    const pdf = await pdfjs.getDocument({ data: array }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((it: any) => it.str).join(' ');
      fullText += text + '\n';
    }

    const doc = new Document({
      sections: [{ properties: {}, children: [new Paragraph(fullText)] }]
    });

    const blob = await Packer.toBlob(doc);
    this.pdf.saveBlob(blob, 'converted.docx');
  }
}
