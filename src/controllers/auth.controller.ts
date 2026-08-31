import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';

const authService = new AuthService();

export async function verifyAuthToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const profile = await authService.getAuthenticatedUserProfile(req.user!.uid);
    res.status(200).json({
      success: true,
      message: 'Token verified successfully',
      data: profile,
    });
  } catch (error) {
    next(error);
  }
}
