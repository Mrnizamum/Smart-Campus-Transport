import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { Route } from '../types';

export class RouteRepository {
  private collection = db.collection(COLLECTIONS.ROUTES);

  public async findById(routeId: string): Promise<Route | null> {
    const doc = await this.collection.doc(routeId).get();
    if (!doc.exists) return null;
    return doc.data() as Route;
  }

  public async create(route: Route): Promise<Route> {
    await this.collection.doc(route.routeId).set(route);
    return route;
  }

  public async update(routeId: string, data: Partial<Route>): Promise<void> {
    await this.collection.doc(routeId).update({
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }

  public async listAll(): Promise<Route[]> {
    const snapshot = await this.collection.get();
    return snapshot.docs.map((doc: any) => doc.data() as Route);
  }
}
