import { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../utils/tokens";
import { ApiError } from "./errorHandler";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.accessToken;
  if (!token) {
    return next(new ApiError(401, "Not authenticated"));
  }
  try {
    const payload = verifyAccessToken(token);
    req.userId = payload.sub;
    next();
  } catch {
    next(new ApiError(401, "Invalid or expired access token"));
  }
}
