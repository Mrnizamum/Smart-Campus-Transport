import crypto from 'crypto';
import { env } from '../config/env';
import { AppError } from './errors';
import { ERROR_CODES } from '../config/constants';
import { QRPayload } from '../types';

export class QRUtils {
  /**
   * Generates a cryptographically signed rotating QR payload for a student.
   */
  public static generateQRPayload(studentId: string): QRPayload & { qrCodeString: string; expiresAt: string } {
    const intervalSeconds = env.QR_ROTATION_INTERVAL_SECONDS;
    const nowSeconds = Math.floor(Date.now() / 1000);
    
    // Normalize timestamp to the start of the current rotation window
    const currentWindowTimestamp = Math.floor(nowSeconds / intervalSeconds) * intervalSeconds;
    const expiresAtSeconds = currentWindowTimestamp + intervalSeconds;
    
    const nonce = crypto.randomBytes(8).toString('hex');
    const dataToSign = `${studentId}:${currentWindowTimestamp}:${nonce}`;
    
    const signature = crypto
      .createHmac('sha256', env.QR_SECRET_KEY)
      .update(dataToSign)
      .digest('hex');

    const payload: QRPayload = {
      studentId,
      timestamp: currentWindowTimestamp,
      nonce,
      signature,
    };

    const qrCodeString = Buffer.from(JSON.stringify(payload)).toString('base64');
    const expiresAt = new Date(expiresAtSeconds * 1000).toISOString();

    return {
      ...payload,
      qrCodeString,
      expiresAt,
    };
  }

  /**
   * Verifies and decodes a QR code payload (base64 string or payload object).
   * Validates signature, rotation window, and clock skew.
   */
  public static verifyQRPayload(qrData: string | QRPayload): QRPayload {
    let payload: QRPayload;

    if (typeof qrData === 'string') {
      try {
        const decodedStr = Buffer.from(qrData, 'base64').toString('utf-8');
        payload = JSON.parse(decodedStr);
      } catch (err) {
        throw new AppError('Invalid QR code format', 400, ERROR_CODES.INVALID_QR);
      }
    } else {
      payload = qrData;
    }

    const { studentId, timestamp, nonce, signature } = payload;

    if (!studentId || !timestamp || !nonce || !signature) {
      throw new AppError('Malformed QR payload fields missing', 400, ERROR_CODES.INVALID_QR);
    }

    // Verify HMAC signature
    const dataToSign = `${studentId}:${timestamp}:${nonce}`;
    const expectedSignature = crypto
      .createHmac('sha256', env.QR_SECRET_KEY)
      .update(dataToSign)
      .digest('hex');

    const sigBuffer = Buffer.from(signature, 'hex');
    const expectedBuffer = Buffer.from(expectedSignature, 'hex');

    if (sigBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(sigBuffer, expectedBuffer)) {
      throw new AppError('Tampered or invalid QR signature', 400, ERROR_CODES.INVALID_QR);
    }

    // Verify rotation validity window and expiry
    const nowSeconds = Math.floor(Date.now() / 1000);
    const validityWindow = env.QR_VALIDITY_WINDOW_SECONDS;
    const intervalSeconds = env.QR_ROTATION_INTERVAL_SECONDS;

    // Reject if timestamp is in the future beyond 60s clock skew
    if (timestamp > nowSeconds + 60) {
      throw new AppError('QR timestamp is invalid (future time)', 400, ERROR_CODES.INVALID_QR);
    }

    // Reject if timestamp is older than current rotation window + grace period
    if (nowSeconds > timestamp + intervalSeconds + 60) {
      throw new AppError('QR code has expired. Please refresh QR code', 400, ERROR_CODES.QR_EXPIRED);
    }

    return payload;
  }
}
