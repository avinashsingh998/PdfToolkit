import { Component } from '@angular/core';
import { PdfService } from '../../services/pdf.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';


@Component({
selector: 'app-split-pdf',
template: `
<h2>Split PDF</h2>
<input type="file" accept="application/pdf" (change)="onFile($event)" />
<input type="text" placeholder="Pages e.g. 1,3,4" [(ngModel)]="pages" />
<button (click)="split()">Split</button>
`,
standalone : true,
imports : [CommonModule, FormsModule]
})
export class SplitPdfComponent {
file!: File;
pages = '';
constructor(private pdf: PdfService) {}


onFile(e: any) {
this.file = e.target.files[0];
}


async split() {
const pageNums = this.pages
.split(',')
.map(p => parseInt(p.trim(), 10) - 1);
const blob = await this.pdf.splitPdf(this.file, pageNums);
this.pdf.saveBlob(blob, 'split.pdf');
}
}