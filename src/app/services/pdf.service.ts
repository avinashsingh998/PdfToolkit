import { Injectable } from '@angular/core';
import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import { saveAs } from 'file-saver';

// pdfjs-dist worker setup (adjust path in angular.json as needed)
(pdfjsLib as any).GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.8.162/pdf.worker.min.js';

@Injectable({ providedIn: 'root' })
export class PdfService {
  constructor() {}

  // Merge multiple File/ArrayBuffer objects (PDFs)
  async mergePdfFiles(files: File[]): Promise<Blob> {
    const mergedPdf = await PDFDocument.create();

    for (const file of files) {
      const arr = new Uint8Array(await file.arrayBuffer());
      const donorPdf = await PDFDocument.load(arr);
      const copiedPages = await mergedPdf.copyPages(donorPdf, donorPdf.getPageIndices());
      copiedPages.forEach((p) => mergedPdf.addPage(p));
    }

    const bytes = await mergedPdf.save();
    return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  }

  // Split: extract a set of pages from a pdf into a new PDF
  async splitPdf(file: File, pageIndices: number[]): Promise<Blob> {
    const srcBytes = new Uint8Array(await file.arrayBuffer());
    const src = await PDFDocument.load(srcBytes);
    const pdf = await PDFDocument.create();
    const copied = await pdf.copyPages(src, pageIndices);
    copied.forEach(p => pdf.addPage(p));
    const bytes = await pdf.save();
    return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  }

  // Compress PDF by rendering each page to canvas and re-creating PDF images with quality
  async compressPdf(file: File, quality = 0.7): Promise<Blob> {
    // Warning: lossy; fonts (text) become images -> larger or worse depending on content.
    const array = await file.arrayBuffer();
    const loadingTask = (pdfjsLib as any).getDocument({ data: array });
    const pdf = await loadingTask.promise;
    const newPdf = await PDFDocument.create();

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

      await page.render({ canvasContext: ctx, viewport }).promise;
      const blob: Blob = await new Promise(resolve => canvas.toBlob(resolve as any, 'image/jpeg', quality));
      const imgBytes = new Uint8Array(await (blob as Blob).arrayBuffer());
      const imgPdf = await PDFDocument.create();
      const jpg = await imgPdf.embedJpg(imgBytes);
      const pagePdf = imgPdf.addPage([jpg.width, jpg.height]);
      pagePdf.drawImage(jpg, { x: 0, y: 0, width: jpg.width, height: jpg.height });
      // merge this single-page PDF into newPdf
      const singleBytes = await imgPdf.save();
      const singleDoc = await PDFDocument.load(singleBytes);
      const copied = await newPdf.copyPages(singleDoc, singleDoc.getPageIndices());
      copied.forEach(p => newPdf.addPage(p));
    }

    const out = await newPdf.save();
    return new Blob([new Uint8Array(out)], { type: 'application/pdf' });
  }

  // Render PDF pages to images (PNG/JPEG)
  async pdfToImages(file: File, type: 'image/png'|'image/jpeg' = 'image/jpeg', scale = 2) {
    const array = await file.arrayBuffer();
    const loadingTask = (pdfjsLib as any).getDocument({ data: array });
    const pdf = await loadingTask.promise;
    const results: Blob[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

      await page.render({ canvasContext: ctx, viewport }).promise;
      const blob: Blob = await new Promise(resolve => canvas.toBlob(resolve as any, type));
      results.push(blob);
    }
    return results; // array of Blobs
  }

  // Images -> single PDF
  async imagesToPdf(imageFiles: File[] | Blob[], pageSize?: { width:number; height:number }) {
    const pdfDoc = await PDFDocument.create();
    for (const img of imageFiles) {
      const arr = new Uint8Array(await (img as File).arrayBuffer());
      // detect jpeg vs png by simple heuristic: header
      const isPng = arr[1] === 80; // crude
      const embedded = isPng ? await pdfDoc.embedPng(arr) : await pdfDoc.embedJpg(arr);
      const page = pdfDoc.addPage([embedded.width, embedded.height]);
      page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
    }
    const bytes = await pdfDoc.save();
    return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  }

  // Utility to save
  saveBlob(blob: Blob, filename: string) {
    saveAs(blob, filename);
  }
}