import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { LocationCoordinates, Trip } from '../types';

export class TripRepository {
  private collection = db.collection(COLLECTIONS.TRIPS);

  public async findById(tripId: string): Promise<Trip | null> {
    const doc = await this.collection.doc(tripId).get();
    if (!doc.exists) return null;
    return doc.data() as Trip;
  }

  public async create(trip: Trip): Promise<Trip> {
    await this.collection.doc(trip.tripId).set(trip);
    return trip;
  }

  public async update(tripId: string, data: Partial<Trip>): Promise<void> {
    await this.collection.doc(tripId).update({
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }

  public async updateLocation(tripId: string, location: LocationCoordinates): Promise<void> {
    const now = new Date().toISOString();
    await this.collection.doc(tripId).update({
      currentLocation: location,
      lastLocationUpdate: now,
      updatedAt: now,
    });
  }

  public async findByDriver(driverId: string): Promise<Trip[]> {
    const snapshot = await this.collection.where('driverId', '==', driverId).get();
    return snapshot.docs.map((doc: any) => doc.data() as Trip);
  }

  public async findByBus(busId: string): Promise<Trip[]> {
    const snapshot = await this.collection.where('busId', '==', busId).get();
    return snapshot.docs.map((doc: any) => doc.data() as Trip);
  }

  public async findActiveByDriver(driverId: string): Promise<Trip | null> {
    const snapshot = await this.collection
      .where('driverId', '==', driverId)
      .where('status', '==', 'ACTIVE')
      .get();
    if (snapshot.empty) return null;
    return snapshot.docs[0].data() as Trip;
  }

  public async findActiveByBus(busId: string): Promise<Trip | null> {
    const snapshot = await this.collection
      .where('busId', '==', busId)
      .where('status', '==', 'ACTIVE')
      .get();
    if (snapshot.empty) return null;
    return snapshot.docs[0].data() as Trip;
  }

  public async listAll(): Promise<Trip[]> {
    const snapshot = await this.collection.get();
    return snapshot.docs.map((doc: any) => doc.data() as Trip);
  }
}
