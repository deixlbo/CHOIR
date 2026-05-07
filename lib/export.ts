// Holy Infant Choir System - Export Utilities (PDF, Excel, CSV)

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { AttendanceReport, FinancialReport } from './types';

// ==================== PDF EXPORT ====================

export const generateAttendanceReportPDF = (report: AttendanceReport): jsPDF => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(29, 78, 216); // Royal Blue
  doc.text('Holy Infant Parish Choir', 105, 20, { align: 'center' });
  
  doc.setFontSize(16);
  doc.setTextColor(31, 41, 55); // Dark Gray
  doc.text('Attendance Report', 105, 30, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128);
  doc.text(`Period: ${report.period.start} to ${report.period.end}`, 105, 38, { align: 'center' });
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 105, 44, { align: 'center' });
  
  // Summary
  doc.setFontSize(12);
  doc.setTextColor(31, 41, 55);
  doc.text('Summary', 14, 56);
  
  doc.setFontSize(10);
  doc.text(`Total Events: ${report.totalEvents}`, 14, 64);
  doc.text(`Total Members: ${report.memberStats.length}`, 14, 70);
  
  // Member attendance table
  doc.setFontSize(12);
  doc.text('Member Attendance', 14, 84);
  
  autoTable(doc, {
    startY: 88,
    head: [['Name', 'Voice Part', 'Present', 'Late', 'Absent', 'Excused', 'Rate']],
    body: report.memberStats.map(m => [
      m.name,
      m.voice_part,
      m.present.toString(),
      m.late.toString(),
      m.absent.toString(),
      m.excused.toString(),
      `${m.attendanceRate.toFixed(1)}%`,
    ]),
    headStyles: {
      fillColor: [29, 78, 216],
      textColor: [255, 255, 255],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });
  
  return doc;
};

export const generateFinancialReportPDF = (report: FinancialReport): jsPDF => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(29, 78, 216);
  doc.text('Holy Infant Parish Choir', 105, 20, { align: 'center' });
  
  doc.setFontSize(16);
  doc.setTextColor(31, 41, 55);
  doc.text('Financial Report', 105, 30, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128);
  doc.text(`Period: ${report.period.start} to ${report.period.end}`, 105, 38, { align: 'center' });
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 105, 44, { align: 'center' });
  
  // Summary
  doc.setFontSize(12);
  doc.setTextColor(31, 41, 55);
  doc.text('Summary', 14, 56);
  
  doc.setFontSize(10);
  doc.text(`Total Penalties: PHP ${report.totalPenalties.toLocaleString()}`, 14, 64);
  doc.text(`Total Collected: PHP ${report.totalCollected.toLocaleString()}`, 14, 70);
  doc.text(`Total Pending: PHP ${report.totalPending.toLocaleString()}`, 14, 76);
  
  // By member table
  doc.setFontSize(12);
  doc.text('Penalties by Member', 14, 90);
  
  autoTable(doc, {
    startY: 94,
    head: [['Member', 'Penalties', 'Paid', 'Pending']],
    body: report.byMember.map(m => [
      m.name,
      `PHP ${m.penalties.toLocaleString()}`,
      `PHP ${m.paid.toLocaleString()}`,
      `PHP ${m.pending.toLocaleString()}`,
    ]),
    headStyles: {
      fillColor: [29, 78, 216],
      textColor: [255, 255, 255],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });
  
  return doc;
};

export const generateReceiptPDF = (
  receiptNumber: string,
  memberName: string,
  amount: number,
  paymentMethod: string,
  paymentDate: string,
  receivedBy: string,
  notes?: string
): jsPDF => {
  const doc = new jsPDF({
    format: [148, 210], // A5 size
  });
  
  // Header
  doc.setFontSize(16);
  doc.setTextColor(29, 78, 216);
  doc.text('Holy Infant Parish Choir', 74, 20, { align: 'center' });
  
  doc.setFontSize(14);
  doc.setTextColor(31, 41, 55);
  doc.text('OFFICIAL RECEIPT', 74, 30, { align: 'center' });
  
  // Receipt number
  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128);
  doc.text(`Receipt No: ${receiptNumber}`, 74, 40, { align: 'center' });
  
  // Divider
  doc.setDrawColor(229, 231, 235);
  doc.line(14, 45, 134, 45);
  
  // Details
  doc.setFontSize(10);
  doc.setTextColor(31, 41, 55);
  
  const startY = 55;
  const lineHeight = 8;
  
  doc.text('Received from:', 14, startY);
  doc.setFont('helvetica', 'bold');
  doc.text(memberName, 50, startY);
  doc.setFont('helvetica', 'normal');
  
  doc.text('Amount:', 14, startY + lineHeight);
  doc.setFont('helvetica', 'bold');
  doc.text(`PHP ${amount.toLocaleString()}`, 50, startY + lineHeight);
  doc.setFont('helvetica', 'normal');
  
  doc.text('Payment Method:', 14, startY + lineHeight * 2);
  doc.text(paymentMethod, 50, startY + lineHeight * 2);
  
  doc.text('Date:', 14, startY + lineHeight * 3);
  doc.text(paymentDate, 50, startY + lineHeight * 3);
  
  if (notes) {
    doc.text('Notes:', 14, startY + lineHeight * 4);
    doc.text(notes, 50, startY + lineHeight * 4);
  }
  
  // Footer
  doc.text('Received by:', 14, startY + lineHeight * 6);
  doc.line(50, startY + lineHeight * 6 + 10, 120, startY + lineHeight * 6 + 10);
  doc.text(receivedBy, 85, startY + lineHeight * 6 + 16, { align: 'center' });
  
  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
  doc.text('This is a computer-generated receipt.', 74, 195, { align: 'center' });
  
  return doc;
};

// ==================== EXCEL EXPORT ====================

export const generateAttendanceExcel = (report: AttendanceReport): XLSX.WorkBook => {
  const wb = XLSX.utils.book_new();
  
  // Summary sheet
  const summaryData = [
    ['Holy Infant Parish Choir - Attendance Report'],
    [`Period: ${report.period.start} to ${report.period.end}`],
    [`Generated: ${new Date().toLocaleDateString()}`],
    [],
    ['Summary'],
    ['Total Events', report.totalEvents],
    ['Total Members', report.memberStats.length],
  ];
  
  const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');
  
  // Member stats sheet
  const memberHeaders = ['Name', 'Voice Part', 'Present', 'Late', 'Absent', 'Excused', 'Attendance Rate'];
  const memberData = report.memberStats.map(m => [
    m.name,
    m.voice_part,
    m.present,
    m.late,
    m.absent,
    m.excused,
    `${m.attendanceRate.toFixed(1)}%`,
  ]);
  
  const memberWs = XLSX.utils.aoa_to_sheet([memberHeaders, ...memberData]);
  XLSX.utils.book_append_sheet(wb, memberWs, 'Member Attendance');
  
  // Event stats sheet
  const eventHeaders = ['Event', 'Date', 'Present', 'Late', 'Absent', 'Total'];
  const eventData = report.eventStats.map(e => [
    e.title,
    e.date,
    e.present,
    e.late,
    e.absent,
    e.total,
  ]);
  
  const eventWs = XLSX.utils.aoa_to_sheet([eventHeaders, ...eventData]);
  XLSX.utils.book_append_sheet(wb, eventWs, 'Event Attendance');
  
  return wb;
};

export const generateFinancialExcel = (report: FinancialReport): XLSX.WorkBook => {
  const wb = XLSX.utils.book_new();
  
  // Summary sheet
  const summaryData = [
    ['Holy Infant Parish Choir - Financial Report'],
    [`Period: ${report.period.start} to ${report.period.end}`],
    [`Generated: ${new Date().toLocaleDateString()}`],
    [],
    ['Summary'],
    ['Total Penalties', report.totalPenalties],
    ['Total Collected', report.totalCollected],
    ['Total Pending', report.totalPending],
  ];
  
  const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');
  
  // By member sheet
  const memberHeaders = ['Member', 'Total Penalties', 'Paid', 'Pending'];
  const memberData = report.byMember.map(m => [
    m.name,
    m.penalties,
    m.paid,
    m.pending,
  ]);
  
  const memberWs = XLSX.utils.aoa_to_sheet([memberHeaders, ...memberData]);
  XLSX.utils.book_append_sheet(wb, memberWs, 'By Member');
  
  // By type sheet
  const typeHeaders = ['Penalty Type', 'Count', 'Amount'];
  const typeData = report.byType.map(t => [
    t.type,
    t.count,
    t.amount,
  ]);
  
  const typeWs = XLSX.utils.aoa_to_sheet([typeHeaders, ...typeData]);
  XLSX.utils.book_append_sheet(wb, typeWs, 'By Type');
  
  return wb;
};

// ==================== CSV EXPORT ====================

export const generateCSV = (headers: string[], data: (string | number)[][]): string => {
  const csvRows = [
    headers.join(','),
    ...data.map(row => 
      row.map(cell => {
        const cellStr = String(cell);
        // Escape quotes and wrap in quotes if contains comma, quote, or newline
        if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
          return `"${cellStr.replace(/"/g, '""')}"`;
        }
        return cellStr;
      }).join(',')
    ),
  ];
  
  return csvRows.join('\n');
};

export const downloadCSV = (content: string, filename: string): void => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};

export const downloadExcel = (workbook: XLSX.WorkBook, filename: string): void => {
  XLSX.writeFile(workbook, filename);
};

export const downloadPDF = (doc: jsPDF, filename: string): void => {
  doc.save(filename);
};
