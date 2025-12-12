import { Routes } from '@angular/router';
import { MergePdfComponent } from './components/merge-pdf/merge-pdf.component';
import { SplitPdfComponent } from './components/split-pdf/split-pdf.component';
import { CompressPdfComponent } from './components/compress-pdf/compress-pdf.component';
import { PdfToWordComponent } from './components/pdf-to-word/pdf-to-word.component';
import { WordToPdfComponent } from './components/word-to-pdf/word-to-pdf.component';
import { PdfToJpgComponent } from './components/pdf-to-jpg/pdf-to-jpg.component';
import { JpgToPdfComponent } from './components/jpg-to-pdf/jpg-to-pdf.component';
import { PdfToExcelComponent } from './components/pdf-to-excel/pdf-to-excel.component';

export const routes: Routes = [
  { path: 'merge-pdf', component: MergePdfComponent },
  { path: 'split-pdf', component: SplitPdfComponent },
  { path: 'compress-pdf', component: CompressPdfComponent },
  { path: 'pdf-to-word', component: PdfToWordComponent },
  { path: 'word-to-pdf', component: WordToPdfComponent },
  { path: 'pdf-to-jpg', component: PdfToJpgComponent },
  { path: 'jpg-to-pdf', component: JpgToPdfComponent },
  { path: 'pdf-to-excel', component: PdfToExcelComponent },
  { path: '', redirectTo: 'merge-pdf', pathMatch: 'full' }
];
