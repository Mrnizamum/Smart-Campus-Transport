import { Request, Response, NextFunction } from 'express';
import { QRService } from '../services/qr.service';

const qrService = new QRService();

export async function getCurrentQR(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const qrData = await qrService.generateStudentQR(req.user!.uid);
    res.status(200).json({
      success: true,
      message: 'Rotating QR token generated successfully',
      data: qrData,
    });
  } catch (error) {
    next(error);
  }
}
