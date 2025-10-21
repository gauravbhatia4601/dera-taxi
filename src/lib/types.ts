import type { ObjectId } from "mongodb";
import type { BookingInput, DriverInput, RouteInput, VehicleInput, UserInput } from "./schemas";

export type VehicleDocument = VehicleInput & {
  createdAt: Date;
  updatedAt: Date;
};

export type DriverDocument = Omit<DriverInput, "assignedVehicleIds"> & {
  assignedVehicleIds: ObjectId[];
  createdAt: Date;
  updatedAt: Date;
};

export type RouteDocument = RouteInput & {
  createdAt: Date;
  updatedAt: Date;
};

export type BookingDocument = Omit<BookingInput, "driverId" | "vehicleId" | "routeId" | "scheduledFor"> & {
  driverId: ObjectId;
  vehicleId: ObjectId;
  routeId: ObjectId;
  scheduledFor: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type UserDocument = Omit<UserInput, "password"> & {
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
};
