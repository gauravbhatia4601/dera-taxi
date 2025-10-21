import { z } from "zod";

const documentSchema = z.object({
  url: z.string().min(1, "Document URL is required").url("Document URL must be a valid URL"),
  expiresOn: z.string().datetime().optional().or(z.literal("")),
  notes: z.string().optional(),
});

export const vehicleSchema = z.object({
  name: z.string().min(1, "Vehicle name is required"),
  registrationNumber: z.string().min(1, "Registration number is required"),
  seatCount: z.coerce.number().int().min(1, "Seat count must be at least 1"),
  fuelType: z.enum(["petrol", "diesel", "cng", "ev", "hybrid", "other"]).default("petrol"),
  color: z.string().min(1, "Color is required"),
  pricePerKmInr: z.coerce.number().min(0, "Per km price must be positive"),
  insuranceDocument: documentSchema,
  registrationDocument: documentSchema,
  vehicleImageUrl: z.string().url("Vehicle image must be a valid URL").optional().or(z.literal("")),
  status: z.enum(["active", "maintenance", "retired"]).default("active"),
  tags: z.array(z.string()).default([]),
  gpsDeviceId: z.string().optional(),
  lastServiceMileage: z.coerce.number().min(0).optional(),
  lastServicedOn: z.string().datetime().optional().or(z.literal("")),
  insuranceProvider: z.string().optional(),
  notes: z.string().optional(),
});

export const vehicleUpdateSchema = vehicleSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "Provide at least one field to update",
);

export const driverSchema = z.object({
  name: z.string().min(1, "Driver name is required"),
  phone: z.string().min(6, "Phone number is required"),
  email: z.string().email().optional(),
  licenseNumber: z.string().min(1, "Driving license number is required"),
  licenseExpiry: z.string().datetime().optional().or(z.literal("")),
  profilePhotoUrl: z.string().url().optional().or(z.literal("")),
  idProof: documentSchema,
  address: z.string().min(1, "Address is required"),
  status: z.enum(["active", "inactive", "suspended"]).default("active"),
  assignedVehicleIds: z.array(z.string().min(1)).default([]),
  onboarding: z
    .object({
      backgroundCheckCleared: z.boolean().default(false),
      trainingComplete: z.boolean().default(false),
      contractSignedOn: z.string().datetime().optional().or(z.literal("")),
    })
    .default({ backgroundCheckCleared: false, trainingComplete: false }),
  notes: z.string().optional(),
});

export const driverUpdateSchema = driverSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "Provide at least one field to update",
);

export const routeSchema = z.object({
  name: z.string().min(1, "Route name is required"),
  origin: z.string().min(1, "Origin is required"),
  destination: z.string().min(1, "Destination is required"),
  distanceKm: z.coerce.number().min(0, "Distance must be positive"),
  estimatedDurationMinutes: z.coerce.number().min(0).optional(),
  tollChargesInr: z.coerce.number().min(0).optional(),
  pricingModifier: z.number().optional(),
  notes: z.string().optional(),
  status: z.enum(["active", "inactive"]).default("active"),
});

export const routeUpdateSchema = routeSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "Provide at least one field to update",
);

export const bookingStatusEnum = z.enum([
  "pending",
  "confirmed",
  "en_route",
  "completed",
  "cancelled",
  "no_show",
]);

export const customerSchema = z.object({
  name: z.string().min(1, "Customer name is required"),
  phone: z.string().min(6, "Customer phone is required"),
  email: z.string().email().optional(),
  company: z.string().optional(),
  notes: z.string().optional(),
});

export const bookingSchema = z.object({
  driverId: z.string().min(1, "Driver is required"),
  vehicleId: z.string().min(1, "Vehicle is required"),
  routeId: z.string().min(1, "Route is required"),
  customer: customerSchema,
  passengerCount: z.coerce.number().int().min(1, "Passenger count must be at least 1"),
  scheduledFor: z.string().datetime("scheduledFor must be an ISO date-time"),
  pickupLocation: z.string().optional(),
  dropoffLocation: z.string().optional(),
  status: bookingStatusEnum.default("pending"),
  priceInr: z.coerce.number().min(0, "Price must be positive"),
  adjustmentReason: z.string().optional(),
  paymentStatus: z.enum(["unpaid", "pending", "paid", "refunded"]).default("unpaid"),
  paymentMethod: z.enum(["cash", "upi", "card", "wallet", "invoice"]).optional(),
  invoiceNumber: z.string().optional(),
  specialInstructions: z.string().optional(),
  createdBy: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const bookingUpdateSchema = bookingSchema
  .extend({
    driverId: z.string().min(1).optional(),
    vehicleId: z.string().min(1).optional(),
    routeId: z.string().min(1).optional(),
    customer: customerSchema.optional(),
    scheduledFor: z.string().datetime().optional(),
    priceInr: z.coerce.number().min(0).optional(),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Provide at least one field to update");

export const userSchema = z.object({
  email: z.string().email("Email must be valid"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1, "Name is required"),
  role: z.enum(["admin", "operator", "viewer"]).default("admin"),
  status: z.enum(["active", "inactive", "suspended"]).default("active"),
});

export const userUpdateSchema = userSchema
  .partial()
  .omit({ password: true })
  .refine((value) => Object.keys(value).length > 0, "Provide at least one field to update");

export const userPasswordUpdateSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

export type VehicleInput = z.infer<typeof vehicleSchema>;
export type DriverInput = z.infer<typeof driverSchema>;
export type RouteInput = z.infer<typeof routeSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
export type BookingStatus = z.infer<typeof bookingStatusEnum>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type UserInput = z.infer<typeof userSchema>;
