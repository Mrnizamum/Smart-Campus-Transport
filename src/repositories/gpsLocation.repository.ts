import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { GPSLocation } from '../types';

export class GPSLocationRepository {
  private collection = db.collection(COLLECTIONS.GPS_LOCATIONS);

  public async create(location: GPSLocation): Promise<GPSLocation> {
    await this.collection.doc(location.locationId).set(location);
    return location;
  }

  public async findById(locationId: string): Promise<GPSLocation | null> {
    const doc = await this.collection.doc(locationId).get();
    if (!doc.exists) return null;
    return doc.data() as GPSLocation;
  }

  public async findLatestByBus(busId: string): Promise<GPSLocation | null> {
    const snapshot = await this.collection
      .where('busId', '==', busId)
      .get();

    if (snapshot.empty) return null;
    const docs = snapshot.docs.map((d) => d.data() as GPSLocation);
    docs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return docs[0] || null;
  }

  public async findByTrip(tripId: string): Promise<GPSLocation[]> {
    const snapshot = await this.collection
      .where('tripId', '==', tripId)
      .get();

    if (snapshot.empty) return [];
    return snapshot.docs.map((d) => d.data() as GPSLocation);
  }

  public async listAll(): Promise<GPSLocation[]> {
    const snapshot = await this.collection.get();
    if (snapshot.empty) return [];
    return snapshot.docs.map((d) => d.data() as GPSLocation);
  }
}
