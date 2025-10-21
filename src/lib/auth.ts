import { SignJWT, jwtVerify, type JWTPayload } from "jose";

const secretValue = process.env.JWT_SECRET;

if (!secretValue) {
  throw new Error("Missing JWT_SECRET in environment variables");
}

const secret = new TextEncoder().encode(secretValue);
const TOKEN_TTL = "1d";

interface TokenPayload extends JWTPayload {
  sub: string;
  email: string;
  role: "admin";
}

export const signAuthToken = async (email: string) =>
  new SignJWT({
    sub: "admin",
    email,
    role: "admin",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(secret);

export const verifyAuthToken = async (token: string) =>
  (await jwtVerify<TokenPayload>(token, secret, { algorithms: ["HS256"] })).payload;
