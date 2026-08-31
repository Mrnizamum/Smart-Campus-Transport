import { QRUtils } from '../src/utils/qr';
import { AppError } from '../src/utils/errors';
import { ERROR_CODES } from '../src/config/constants';

describe('Rotating QR Code Cryptographic & Expiry System', () => {
  const studentId = 'STU001';

  test('Generates a valid signed QR payload for a student', () => {
    const qrData = QRUtils.generateQRPayload(studentId);
    expect(qrData.studentId).toBe(studentId);
    expect(qrData.signature).toBeDefined();
    expect(qrData.nonce).toBeDefined();
    expect(qrData.qrCodeString).toBeDefined();
  });

  test('Successfully verifies an authentic generated QR code string', () => {
    const qrData = QRUtils.generateQRPayload(studentId);
    const verified = QRUtils.verifyQRPayload(qrData.qrCodeString);
    expect(verified.studentId).toBe(studentId);
    expect(verified.nonce).toBe(qrData.nonce);
  });

  test('Rejects a tampered QR payload signature', () => {
    const qrData = QRUtils.generateQRPayload(studentId);
    const tamperedPayload = {
      ...qrData,
      studentId: 'STU002', // Changed student identity without updated signature
    };

    expect(() => QRUtils.verifyQRPayload(tamperedPayload)).toThrow(AppError);
    try {
      QRUtils.verifyQRPayload(tamperedPayload);
    } catch (err: any) {
      expect(err.errorCode).toBe(ERROR_CODES.INVALID_QR);
    }
  });

  test('Rejects an expired QR code timestamp', () => {
    const expiredTimestamp = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
    const crypto = require('crypto');
    const nonce = 'deadbeef';
    const dataToSign = `${studentId}:${expiredTimestamp}:${nonce}`;
    const signature = crypto
      .createHmac('sha256', process.env.QR_SECRET_KEY || 'test-secret-key-smart-campus-transport-2026')
      .update(dataToSign)
      .digest('hex');

    const expiredPayload = {
      studentId,
      timestamp: expiredTimestamp,
      nonce,
      signature,
    };

    expect(() => QRUtils.verifyQRPayload(expiredPayload)).toThrow(AppError);
    try {
      QRUtils.verifyQRPayload(expiredPayload);
    } catch (err: any) {
      expect(err.errorCode).toBe(ERROR_CODES.QR_EXPIRED);
    }
  });

  test('Rejects malformed QR payload strings', () => {
    const malformed = Buffer.from(JSON.stringify({ invalid: true })).toString('base64');
    expect(() => QRUtils.verifyQRPayload(malformed)).toThrow(AppError);
  });
});
