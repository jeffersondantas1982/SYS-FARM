import { SignJWT, jwtVerify, JWTPayload } from 'jose';

const SECRET_KEY = process.env.JWT_SECRET || "SYSFARM_SUPER_SECRET_KEY_123_WONT_GUESS";
const encodedSecret = new TextEncoder().encode(SECRET_KEY);

export async function signToken(payload: JWTPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(encodedSecret);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, encodedSecret);
    return payload;
  } catch (err) {
    return null;
  }
}
