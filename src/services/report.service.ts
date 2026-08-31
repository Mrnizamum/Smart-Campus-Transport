import { AttendanceRepository, AttendanceFilterOptions } from '../repositories/attendance.repository';
import { ComplaintRepository } from '../repositories/complaint.repository';
import { DriverAttendanceRepository } from '../repositories/driverAttendance.repository';
import { StudentRepository } from '../repositories/student.repository';
import { DriverRepository } from '../repositories/driver.repository';
import { BusRepository } from '../repositories/bus.repository';
import { RouteRepository } from '../repositories/route.repository';
import { TripRepository } from '../repositories/trip.repository';
import { BreakdownRepository } from '../repositories/breakdown.repository';

export class ReportService {
  private attendanceRepo = new AttendanceRepository();
  private complaintRepo = new ComplaintRepository();
  private driverAttendanceRepo = new DriverAttendanceRepository();
  private studentRepo = new StudentRepository();
  private driverRepo = new DriverRepository();
  private busRepo = new BusRepository();
  private routeRepo = new RouteRepository();
  private tripRepo = new TripRepository();
  private breakdownRepo = new BreakdownRepository();

  public async getAttendanceReport(filters: AttendanceFilterOptions) {
    const records = await this.attendanceRepo.queryAttendance(filters);

    const totalRecords = records.length;
    const boarded = records.filter((r) => r.status === 'BOARDED').length;
    const rejected = records.filter((r) => r.status === 'REJECTED').length;

    // Bus-wise distribution
    const busBreakdown: Record<string, number> = {};
    const sessionBreakdown: Record<string, number> = { MORNING: 0, EVENING: 0 };

    for (const r of records) {
      busBreakdown[r.busId] = (busBreakdown[r.busId] || 0) + 1;
      if (r.session) {
        sessionBreakdown[r.session] = (sessionBreakdown[r.session] || 0) + 1;
      }
    }

    return {
      summary: {
        totalRecords,
        boarded,
        rejected,
        sessionBreakdown,
        busBreakdown,
      },
      filters,
      records,
    };
  }

  public async getComplaintsReport(filters?: { busId?: string; category?: string; status?: string }) {
    const allComplaints = await this.complaintRepo.listAll();
    const filtered = allComplaints.filter((c) => {
      if (filters?.busId && c.busId !== filters.busId) return false;
      if (filters?.category && c.category !== filters.category) return false;
      if (filters?.status && c.status !== filters.status) return false;
      return true;
    });

    const categoryBreakdown: Record<string, number> = {};
    const busBreakdown: Record<string, number> = {};
    const statusBreakdown: Record<string, number> = {
      PENDING: 0,
      IN_PROGRESS: 0,
      RESOLVED: 0,
    };

    for (const c of filtered) {
      categoryBreakdown[c.category] = (categoryBreakdown[c.category] || 0) + 1;
      busBreakdown[c.busId] = (busBreakdown[c.busId] || 0) + 1;
      statusBreakdown[c.status] = (statusBreakdown[c.status] || 0) + 1;
    }

    return {
      summary: {
        totalComplaints: filtered.length,
        pending: statusBreakdown.PENDING || 0,
        inProgress: statusBreakdown.IN_PROGRESS || 0,
        resolved: statusBreakdown.RESOLVED || 0,
        categoryBreakdown, // Formatted for M4 pie charts
        busBreakdown,      // Formatted for M4 pie charts
        statusBreakdown,
      },
      complaints: filtered,
    };
  }

  public async getDriverAttendanceReport(filters?: { date?: string; driverId?: string; session?: string }) {
    const all = await this.driverAttendanceRepo.listAll();
    const filtered = all.filter((item) => {
      if (filters?.date && item.date !== filters.date) return false;
      if (filters?.driverId && item.driverId !== filters.driverId) return false;
      if (filters?.session && item.session !== filters.session) return false;
      return true;
    });

    const totalRecords = filtered.length;
    const present = filtered.filter((r) => r.status === 'PRESENT').length;
    const absent = filtered.filter((r) => r.status === 'ABSENT').length;

    const driverBreakdown: Record<string, { present: number; absent: number }> = {};
    for (const r of filtered) {
      if (!driverBreakdown[r.driverId]) {
        driverBreakdown[r.driverId] = { present: 0, absent: 0 };
      }
      if (r.status === 'PRESENT') driverBreakdown[r.driverId].present += 1;
      else driverBreakdown[r.driverId].absent += 1;
    }

    return {
      summary: {
        totalRecords,
        present,
        absent,
        attendanceRatePercentage: totalRecords > 0 ? Math.round((present / totalRecords) * 100) : 0,
        driverBreakdown,
      },
      records: filtered,
    };
  }

  public async getSystemSummary() {
    const [
      students,
      drivers,
      buses,
      routes,
      trips,
      attendance,
      breakdowns,
      complaints,
      driverAttendance,
    ] = await Promise.all([
      this.studentRepo.listAll(),
      this.driverRepo.listAll(),
      this.busRepo.listAll(),
      this.routeRepo.listAll(),
      this.tripRepo.listAll(),
      this.attendanceRepo.listAll(),
      this.breakdownRepo.listAll(),
      this.complaintRepo.listAll(),
      this.driverAttendanceRepo.listAll(),
    ]);

    return {
      overview: {
        totalStudents: students.length,
        activeStudents: students.filter((s) => s.active).length,
        totalDrivers: drivers.length,
        activeDrivers: drivers.filter((d) => d.active).length,
        totalBuses: buses.length,
        runningBuses: buses.filter((b) => b.status === 'RUNNING').length,
        breakdownBuses: buses.filter((b) => b.status === 'BREAKDOWN').length,
        availableBuses: buses.filter((b) => b.status === 'AVAILABLE').length,
        totalRoutes: routes.length,
        totalTrips: trips.length,
        activeTrips: trips.filter((t) => t.status === 'ACTIVE').length,
        completedTrips: trips.filter((t) => t.status === 'COMPLETED').length,
        totalAttendanceBoarded: attendance.filter((a) => a.status === 'BOARDED').length,
        reportedBreakdowns: breakdowns.filter((b) => b.status === 'REPORTED').length,
        totalComplaints: complaints.length,
        pendingComplaints: complaints.filter((c) => c.status === 'PENDING').length,
        driverAttendanceRecords: driverAttendance.length,
      },
      timestamp: new Date().toISOString(),
    };
  }
}
