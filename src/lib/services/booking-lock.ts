import "server-only";
import { ObjectId } from "mongodb";
import type { AuthContext } from "@/lib/auth/context";
import { COLLECTIONS } from "@/lib/db/collections";
import { withMongoTransaction } from "@/lib/db/transactions";
import { BookingConflictError, NotFoundError, ValidationError } from "@/lib/errors";
import { recordAuditLog } from "@/lib/services/audit.service";

export interface CreateBookingInput {
  facilityId: ObjectId;
  title: string;
  purpose: string;
  expectedAttendees: number;
  startTime: Date;
  endTime: Date;
}

export interface BookingRecord {
  _id: ObjectId;
  institutionId: ObjectId;
  facilityId: ObjectId;
  requesterId: ObjectId;
  title: string;
  purpose: string;
  expectedAttendees: number;
  startTime: Date;
  endTime: Date;
  status: "pending" | "approved" | "rejected" | "cancelled" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Atomically creates a facility booking using a MongoDB multi-document ACID transaction
 * and a facility-level document write lock to serialize concurrent overlap checks.
 */
export async function createBookingAtomic(
  ctx: Pick<AuthContext, "institutionId" | "userId" | "dbName">,
  input: CreateBookingInput
): Promise<BookingRecord> {
  if (input.endTime <= input.startTime) {
    throw new ValidationError("Booking endTime must be after startTime.", [
      { field: "endTime", message: "Must be after startTime" },
    ]);
  }

  return withMongoTransaction(async (session, db) => {
    const facilitiesCol = db.collection(COLLECTIONS.FACILITIES);
    const bookingsCol = db.collection<BookingRecord>(COLLECTIONS.BOOKINGS);

    // Acquire exclusive WiredTiger document lock on the target facility
    const facility = await facilitiesCol.findOneAndUpdate(
      {
        _id: input.facilityId,
        institutionId: ctx.institutionId,
        archivedAt: null,
      },
      { $inc: { bookingLockVersion: 1 } },
      { session, returnDocument: "after" }
    );

    if (!facility) {
      throw new NotFoundError("Target facility not found in this institution.");
    }

    const overlap = await bookingsCol.findOne(
      {
        institutionId: ctx.institutionId,
        facilityId: input.facilityId,
        status: { $in: ["pending", "approved"] },
        startTime: { $lt: input.endTime },
        endTime: { $gt: input.startTime },
      },
      { session }
    );

    if (overlap) {
      throw new BookingConflictError();
    }

    const now = new Date();
    const bookingDoc: BookingRecord = {
      _id: new ObjectId(),
      institutionId: ctx.institutionId,
      facilityId: input.facilityId,
      requesterId: ctx.userId,
      title: input.title,
      purpose: input.purpose,
      expectedAttendees: input.expectedAttendees,
      startTime: input.startTime,
      endTime: input.endTime,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };

    await bookingsCol.insertOne(bookingDoc, { session });

    await recordAuditLog(
      ctx,
      {
        action: "booking.created",
        entityType: "booking",
        entityId: bookingDoc._id,
        changes: {
          facilityId: input.facilityId.toHexString(),
          startTime: input.startTime.toISOString(),
          endTime: input.endTime.toISOString(),
        },
      },
      { session, db }
    );

    return bookingDoc;
  }, ctx.dbName);
}
