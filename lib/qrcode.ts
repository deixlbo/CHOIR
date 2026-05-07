// Holy Infant Choir System - QR Code Utilities

import QRCode from 'qrcode';

// Generate QR code as data URL
export const generateQRCodeDataURL = async (data: string, size: number = 256): Promise<string> => {
  try {
    const url = await QRCode.toDataURL(data, {
      width: size,
      margin: 2,
      color: {
        dark: '#1D4ED8', // Royal Blue
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    });
    return url;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
};

// Generate QR code as SVG string
export const generateQRCodeSVG = async (data: string): Promise<string> => {
  try {
    const svg = await QRCode.toString(data, {
      type: 'svg',
      margin: 2,
      color: {
        dark: '#1D4ED8',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    });
    return svg;
  } catch (error) {
    console.error('Error generating QR code SVG:', error);
    throw new Error('Failed to generate QR code');
  }
};

// Parse QR code data for attendance
export interface QRAttendanceData {
  type: 'attendance';
  memberId: string;
  qrCode: string;
  timestamp: number;
}

export const createAttendanceQRData = (memberId: string, qrCode: string): string => {
  const data: QRAttendanceData = {
    type: 'attendance',
    memberId,
    qrCode,
    timestamp: Date.now(),
  };
  return JSON.stringify(data);
};

export const parseAttendanceQRData = (data: string): QRAttendanceData | null => {
  try {
    const parsed = JSON.parse(data);
    if (parsed.type === 'attendance' && parsed.memberId && parsed.qrCode) {
      return parsed as QRAttendanceData;
    }
    return null;
  } catch {
    // Try legacy format (just QR code string)
    if (data.startsWith('HIC-')) {
      return {
        type: 'attendance',
        memberId: '',
        qrCode: data,
        timestamp: Date.now(),
      };
    }
    return null;
  }
};

// Validate QR code format
export const isValidQRCode = (qrCode: string): boolean => {
  // Format: HIC-XXXXXXXX (8 uppercase alphanumeric characters)
  const pattern = /^HIC-[A-Z0-9]{8}$/;
  return pattern.test(qrCode);
};
