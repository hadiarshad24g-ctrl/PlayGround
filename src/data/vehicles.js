// Modular vehicle catalogue. Add new entries here and a matching model builder in vehicleModels.js.
export const VEHICLE_SPECS = {
  shaheen_gt: {
    name: 'Shaheen GT-R', brand: 'Shaheen Motors', tag: 'Hybrid Supercar', price: 0, starter: true, kind: 'car', type: 'Sports',
    topSpeed: 325, accel: 11.5, brake: 28, reverse: 7, steer: 2.35, grip: 1.0, mass: 1480, color: '#0d4b38', interior: '#1b1613',
    desc: 'Pakistan’s first hybrid hypercar. 620 hp, active aero and a soundtrack that wakes up Mall Road.', stats: { speed: 96, accel: 94, handling: 88, brakes: 92 },
  },
  revo: {
    name: 'Revo Signature', brand: 'Toyota-style SUV', tag: 'Luxury SUV', price: 1850000, kind: 'car', type: 'SUV',
    topSpeed: 205, accel: 6.2, brake: 19, reverse: 6, steer: 1.72, grip: 0.92, mass: 2250, color: '#d9d7d0',
    desc: 'Commanding 4x4 for Margalla weekends and Lahore winters. Room for the whole khandaan.', stats: { speed: 68, accel: 70, handling: 62, brakes: 74 },
  },
  cultus: {
    name: 'Cultus VXL', brand: 'Pak Suzuki-style', tag: 'City Hatchback', price: 420000, kind: 'car', type: 'Hatchback',
    topSpeed: 175, accel: 5.2, brake: 17, reverse: 5, steer: 2.0, grip: 0.95, mass: 980, color: '#aeb7bf',
    desc: 'The people’s champion. Light, frugal and small enough to thread through Anarkali in rush hour.', stats: { speed: 58, accel: 55, handling: 78, brakes: 68 },
  },
  alto_taxi: {
    name: 'Alto Taxi', brand: 'Lahore Yellow Cab', tag: 'City Taxi', price: 280000, kind: 'car', type: 'Taxi',
    topSpeed: 155, accel: 4.5, brake: 15, reverse: 4.5, steer: 2.05, grip: 0.95, mass: 900, color: '#e9b21c', roofSign: true,
    desc: 'Meter down, Lahore ahead. A beloved yellow runabout with a rooftop TAXI light.', stats: { speed: 50, accel: 48, handling: 76, brakes: 64 },
  },
  police: {
    name: 'Punjab Police Interceptor', brand: 'Punjab Police', tag: 'Emergency', price: 2400000, kind: 'car', type: 'Police',
    topSpeed: 240, accel: 8.2, brake: 24, reverse: 6, steer: 2.2, grip: 1.0, mass: 1600, color: '#eceef1', police: true,
    desc: 'White and blue Punjab Police cruiser with a 240 km/h interceptor tune and roof light bar.', stats: { speed: 82, accel: 84, handling: 82, brakes: 88 },
  },
  bike70: {
    name: 'CD 70 Dream', brand: 'Atlas Honda-style', tag: 'Motorbike', price: 85000, kind: 'bike', type: 'Motorbike',
    topSpeed: 112, accel: 6.0, brake: 16, reverse: 1.5, steer: 2.7, grip: 0.9, mass: 190, color: '#b41f1b',
    desc: 'The pride of every Pakistani street. Weaves through traffic and sips petrol like chai.', stats: { speed: 42, accel: 58, handling: 96, brakes: 60 },
  },
  rickshaw: {
    name: 'Loader Rickshaw', brand: 'Sohrab-style', tag: 'Three-wheeler', price: 150000, kind: 'rickshaw', type: 'Rickshaw',
    topSpeed: 72, accel: 4.2, brake: 13, reverse: 3.5, steer: 2.6, grip: 0.88, mass: 420, color: '#1f6b45',
    desc: 'Two-stroke thunder, floral tinwork and a horn everyone recognizes. The soul of Lahore.', stats: { speed: 28, accel: 40, handling: 86, brakes: 52 },
  },
  hilux: {
    name: 'Hilux Trail', brand: '4x4 Pickup', tag: 'Pickup Truck', price: 2350000, kind: 'car', type: 'Pickup',
    topSpeed: 172, accel: 6.0, brake: 18, reverse: 5.5, steer: 1.62, grip: 0.88, mass: 2100, color: '#34424d',
    desc: 'Built for the Karakoram. A rugged double-cab pickup with a load bed for anything you find.', stats: { speed: 60, accel: 66, handling: 58, brakes: 70 },
  },
  bus: {
    name: 'Daewoo Express', brand: 'Intercity Coach', tag: 'Bus', price: 3200000, kind: 'bus', type: 'Bus',
    topSpeed: 125, accel: 3.2, brake: 14, reverse: 3.2, steer: 1.15, grip: 0.9, mass: 11500, color: '#e8e9e6',
    desc: 'Lahore to Islamabad in air-conditioned comfort. Mind the turning circle.', stats: { speed: 46, accel: 26, handling: 30, brakes: 48 },
  },
  truck: {
    name: 'Jingle Truck', brand: 'Bedford-style', tag: 'Truck', price: 1650000, kind: 'truck', type: 'Truck',
    topSpeed: 92, accel: 3.0, brake: 12, reverse: 3.0, steer: 1.15, grip: 0.88, mass: 8500, color: '#1f6f5c',
    desc: 'A rolling masterpiece of Pakistani truck art — bells, peacock motifs and a crown on top.', stats: { speed: 30, accel: 24, handling: 34, brakes: 46 },
  },
  boat: {
    name: 'Ravi Runner', brand: 'Speedboat', tag: 'Speedboat', price: 0, starter: true, kind: 'boat', type: 'Boat', water: true,
    topSpeed: 95, accel: 7.0, brake: 10, reverse: 4, steer: 1.5, grip: 0.7, mass: 900, color: '#f2f0e8',
    desc: 'A nimble 6-seat runabout for Ravi sunsets and Karachi sea spray. Yours from day one.', stats: { speed: 62, accel: 82, handling: 78, brakes: 70 },
  },
  yacht: {
    name: 'Clifton Yacht', brand: 'Arabian Sea Yachts', tag: 'Luxury Yacht', price: 4500000, kind: 'yacht', type: 'Yacht', water: true,
    topSpeed: 78, accel: 4.0, brake: 7, reverse: 3, steer: 0.95, grip: 0.7, mass: 14000, color: '#f5f2ea',
    desc: 'Sun decks, teak rails and twin diesels. Host your own Karachi Marina after-party.', stats: { speed: 44, accel: 42, handling: 34, brakes: 42 },
  },
  heli: {
    name: 'Shaheen Helicopter', brand: 'Utility Rotorcraft', tag: 'Helicopter', price: 6500000, kind: 'heli', type: 'Helicopter', air: true,
    topSpeed: 255, accel: 8.0, brake: 12, reverse: 5, steer: 1.6, grip: 1, mass: 2400, color: '#153a2f',
    desc: 'See Lahore’s minarets from above. Twin-turbine utility helicopter with skids.', stats: { speed: 72, accel: 66, handling: 74, brakes: 60 },
  },
  plane: {
    name: 'Skyliner 500', brand: 'Private Jet', tag: 'Private Jet', price: 9000000, kind: 'plane', type: 'Private Jet', air: true,
    topSpeed: 620, accel: 9.0, brake: 10, reverse: 4, steer: 1.05, grip: 1, mass: 8200, color: '#f3f1ec',
    desc: 'A sleek light jet for hopping Lahore to Karachi in under an hour. Champagne optional.', stats: { speed: 98, accel: 78, handling: 64, brakes: 58 },
  },
};

export const VEHICLE_ORDER = ['shaheen_gt', 'revo', 'cultus', 'alto_taxi', 'bike70', 'rickshaw', 'hilux', 'police', 'bus', 'truck', 'boat', 'yacht', 'heli', 'plane'];

export const TRAFFIC_POOL = [
  { id: 'cultus', color: '#c9ced2' }, { id: 'cultus', color: '#8b1d1d' }, { id: 'revo', color: '#2a2c2f' }, { id: 'revo', color: '#e4e1d8' },
  { id: 'alto_taxi', color: '#e9b21c' }, { id: 'rickshaw', color: '#1f6b45' }, { id: 'rickshaw', color: '#c28a1a' }, { id: 'hilux', color: '#7a2b20' },
  { id: 'bus', color: '#e9e8e2' }, { id: 'truck', color: '#1f6f5c' }, { id: 'bike70', color: '#9c1a16' }, { id: 'cultus', color: '#2d4d7a' },
];
