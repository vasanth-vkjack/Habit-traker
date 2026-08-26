import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { z } from "zod";
import { User } from "../models/User";
import { RefreshToken } from "../models/RefreshToken";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { signAccessToken, generateRefreshToken, COOKIE_OPTIONS } from "../utils/tokens";

const signupSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

async function issueSession(res: Response, userId: string) {
  const accessToken = signAccessToken(userId);
  const { token: refreshToken, expiresAt } = generateRefreshToken();
  await RefreshToken.create({ userId, token: refreshToken, expiresAt });

  res.cookie("accessToken", accessToken, { ...COOKIE_OPTIONS, maxAge: 15 * 60 * 1000 });
  res.cookie("refreshToken", refreshToken, { ...COOKIE_OPTIONS, maxAge: 30 * 24 * 60 * 60 * 1000 });
}

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = signupSchema.parse(req.body);

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, "An account with that email already exists");

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });

  // TODO: send verification email — structured to slot in without touching the session flow
  await issueSession(res, user.id);
  res.status(201).json({ id: user.id, name: user.name, email: user.email });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(401, "Invalid email or password");

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new ApiError(401, "Invalid email or password");

  await issueSession(res, user.id);
  res.json({ id: user.id, name: user.name, email: user.email });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;
  if (refreshToken) await RefreshToken.deleteOne({ token: refreshToken });

  res.clearCookie("accessToken", COOKIE_OPTIONS);
  res.clearCookie("refreshToken", COOKIE_OPTIONS);
  res.status(204).send();
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const oldToken = req.cookies?.refreshToken;
  if (!oldToken) throw new ApiError(401, "No refresh token");

  const stored = await RefreshToken.findOne({ token: oldToken });
  if (!stored || stored.expiresAt < new Date()) {
    throw new ApiError(401, "Refresh token expired or invalid");
  }

  // rotate: invalidate the old token, issue a new pair
  await RefreshToken.deleteOne({ _id: stored._id });
  await issueSession(res, String(stored.userId));
  res.status(204).send();
});
