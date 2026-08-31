import { Request, Response, NextFunction } from 'express';
import { ReportService } from '../services/report.service';

const reportService = new ReportService();

export async function getDashboardOverview(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const summary = await reportService.getSystemSummary();
    res.status(200).json({
      success: true,
      data: summary.overview,
    });
  } catch (error) {
    next(error);
  }
}
