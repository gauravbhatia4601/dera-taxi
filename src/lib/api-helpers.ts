import { ObjectId, WithId } from "mongodb";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "HttpError";
  }
}

export const toObjectId = (id: string, resource = "resource"): ObjectId => {
  if (!ObjectId.isValid(id)) {
    throw new HttpError(400, `Invalid ${resource} id`);
  }

  return new ObjectId(id);
};

export const stringifyId = (value: unknown): string | unknown => {
  if (value instanceof ObjectId) {
    return value.toHexString();
  }
  return value;
};

export const stringifyIdArray = (values?: unknown[]): unknown[] | undefined =>
  values?.map((value) => stringifyId(value));

export const serialize = <T extends WithId<Record<string, unknown>>>(doc: T) => {
  const { _id, ...rest } = doc;
  return { id: _id.toHexString(), ...rest };
};

export const ensureBody = async <T>(request: Request): Promise<T> => {
  try {
    return (await request.json()) as T;
  } catch {
    throw new HttpError(400, "Invalid JSON body");
  }
};

export const handle = async <T>(fn: () => Promise<T>): Promise<Response> => {
  try {
    const payload = await fn();
    if (payload instanceof Response) {
      return payload;
    }
    return Response.json(payload);
  } catch (error) {
    if (error instanceof HttpError) {
      return Response.json({ message: error.message }, { status: error.status });
    }

    console.error(error);
    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
};
