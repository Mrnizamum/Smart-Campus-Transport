import { calculateDistanceMeters, isValidCoordinates } from '../src/utils/distance';

describe('GPS Distance Calculation Utilities', () => {
  test('Calculates distance accurately between two known points', () => {
    // Central Railway Station to Anna Nagar West
    const lat1 = 13.0827;
    const lon1 = 80.2707;
    const lat2 = 13.0878;
    const lon2 = 80.1996;

    const distance = calculateDistanceMeters(lat1, lon1, lat2, lon2);
    // Distance should be approximately 7.7 km (7700 meters)
    expect(distance).toBeGreaterThan(7000);
    expect(distance).toBeLessThan(8500);
  });

  test('Returns 0 meters for identical coordinates', () => {
    const distance = calculateDistanceMeters(13.0827, 80.2707, 13.0827, 80.2707);
    expect(distance).toBe(0);
  });

  test('Validates latitude and longitude boundaries correctly', () => {
    expect(isValidCoordinates(13.0827, 80.2707)).toBe(true);
    expect(isValidCoordinates(-90, 180)).toBe(true);
    expect(isValidCoordinates(91, 80.2707)).toBe(false);
    expect(isValidCoordinates(13.0827, 181)).toBe(false);
    expect(isValidCoordinates(undefined, 80.2707)).toBe(false);
  });
});
