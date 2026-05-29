import { Vehicle } from './types';

export const INITIAL_VEHICLES: Vehicle[] = [
  {
    carNum: "GJ01AB1234",
    name: "Rahul Sharma",
    mobile: "9876543210",
    flat: "A-101",
    vehicleType: "4-Wheeler",
    timestamp: 1716969600000 // Fixed past timestamp
  },
  {
    carNum: "GJ01XY5555",
    name: "Rahul Sharma",
    mobile: "9876543210",
    flat: "A-101",
    vehicleType: "2-Wheeler",
    timestamp: 1716969650000
  },
  {
    carNum: "MH02XY9876",
    name: "Priya Patel",
    mobile: "9988776655",
    flat: "B-205",
    vehicleType: "2-Wheeler",
    timestamp: 1716969700000
  },
  {
    carNum: "DL03CC5678",
    name: "Amit Verma",
    mobile: "9812345678",
    flat: "C-302",
    vehicleType: "4-Wheeler",
    timestamp: 1716969800000
  },
  {
    carNum: "HR26DQ1122",
    name: "Gurpreet Singh",
    mobile: "8800112233",
    flat: "D-404",
    vehicleType: "2-Wheeler",
    timestamp: 1716969900000
  }
];
