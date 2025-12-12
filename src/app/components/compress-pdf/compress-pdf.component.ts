import { Component } from '@angular/core';
import { PdfService } from '../../services/pdf.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';


@Component({
template: `
<h2>Compress PDF</h2>
<input type="file" accept="application/pdf" (change)="onFile($event)" />
<label>Quality (0.1–1):</label>
<input type="number" [(ngModel)]="quality" />
<button (click)="compress()">Compress</button>
`,
standalone : true,
imports : [CommonModule, FormsModule]
})
export class CompressPdfComponent {
file!: File;
quality = 0.7;


constructor(private pdf: PdfService) {}


onFile(e: any) {
this.file = e.target.files[0];
}


async compress() {
const blob = await this.pdf.compressPdf(this.file, this.quality);
this.pdf.saveBlob(blob, 'compressed.pdf');
}
}
