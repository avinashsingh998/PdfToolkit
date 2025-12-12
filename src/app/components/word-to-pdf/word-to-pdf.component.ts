
import { Component } from '@angular/core';
import * as mammoth from 'mammoth';
import jsPDF from 'jspdf';

@Component({ template: `
  <h2>Word → PDF</h2>
  <input type="file" accept=".docx" (change)="onFile($event)" />
  <button (click)="convert()">Convert</button>
` })
export class WordToPdfComponent {
  file!: File;

  onFile(e: any) { this.file = e.target.files[0]; }

  async convert() {
    const array = await this.file.arrayBuffer();
    const result = await mammoth.convertToHtml({ arrayBuffer: array });

    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
    pdf.html(result.value, {
      callback: (doc) => doc.save('converted.pdf'),
      margin: [20, 20, 20, 20]
    });
  }
}