import { Request, Response, NextFunction } from 'express';
import { ComplaintService } from '../services/complaint.service';

const complaintService = new ComplaintService();

export async function createComplaint(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { busId, category, description, photoUrl } = req.body;

    const complaint = await complaintService.createComplaint({
      studentUserId: req.user!.uid,
      busId,
      category,
      description,
      photoUrl,
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
}

export async function getComplaints(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { studentId, busId, category, status } = req.query;

    const complaints = await complaintService.getComplaints({
      studentId: studentId ? String(studentId) : undefined,
      busId: busId ? String(busId) : undefined,
      category: category ? String(category) : undefined,
      status: status ? String(status) : undefined,
    });

    res.status(200).json({
      success: true,
      data: complaints,
    });
  } catch (error) {
    next(error);
  }
}

export async function getComplaintById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = String(req.params.id);
    const complaint = await complaintService.getComplaintById(id);

    res.status(200).json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateComplaintStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = String(req.params.id);
    const { status, adminResponse } = req.body;

    const updated = await complaintService.updateComplaintStatus({
      complaintId: id,
      status,
      adminResponse,
    });

    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}
