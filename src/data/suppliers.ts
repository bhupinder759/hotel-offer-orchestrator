import { SupplierHotel } from '../types';

// Hardcoded mock data. Some names exist in both lists on purpose so the
// comparison actually has something to do.
export const supplierAHotels: SupplierHotel[] = [
  { hotelId: 'a1', name: 'Holtin', price: 6000, city: 'delhi', commissionPct: 10 },
  { hotelId: 'a2', name: 'Radison', price: 5900, city: 'delhi', commissionPct: 13 },
  { hotelId: 'a3', name: 'Taj Palace', price: 12500, city: 'delhi', commissionPct: 8 },
  { hotelId: 'a4', name: 'Lemon Tree', price: 3200, city: 'delhi', commissionPct: 15 },
  { hotelId: 'a5', name: 'Oberoi', price: 14800, city: 'delhi', commissionPct: 9 },
  { hotelId: 'a6', name: 'Trident', price: 8700, city: 'mumbai', commissionPct: 11 },
  { hotelId: 'a7', name: 'Holtin', price: 7100, city: 'mumbai', commissionPct: 10 },
  { hotelId: 'a8', name: 'Novotel', price: 6400, city: 'mumbai', commissionPct: 12 },
];

export const supplierBHotels: SupplierHotel[] = [
  { hotelId: 'b1', name: 'Holtin', price: 5340, city: 'delhi', commissionPct: 20 },
  { hotelId: 'b2', name: 'Radison', price: 6150, city: 'delhi', commissionPct: 18 },
  { hotelId: 'b3', name: 'Taj Palace', price: 11900, city: 'delhi', commissionPct: 7 },
  { hotelId: 'b4', name: 'Hyatt Regency', price: 9800, city: 'delhi', commissionPct: 14 },
  { hotelId: 'b5', name: 'Ibis', price: 2900, city: 'delhi', commissionPct: 16 },
  { hotelId: 'b6', name: 'Trident', price: 8250, city: 'mumbai', commissionPct: 12 },
  { hotelId: 'b7', name: 'Novotel', price: 6900, city: 'mumbai', commissionPct: 10 },
  { hotelId: 'b8', name: 'Marine Plaza', price: 7600, city: 'mumbai', commissionPct: 13 },
];
