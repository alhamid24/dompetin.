import type { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { AuthenticatedRequest } from "../types/authenticated-request";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error(
      "JWT_SECRET harus tersedia dan minimal 32 byte."
    );
  }

  return secret;
}

export function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
)  {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Token autentikasi tidak ditemukan.",
      });
    }

    const token = authHeader.slice(7).trim();

    if (!token || token.split(".").length !== 3) {
      return res.status(401).json({
        success: false,
        message: "Format token tidak valid.",
      });
    }

    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "string" ||
      decoded.id.trim().length === 0
    ) {
      return res.status(401).json({
        success: false,
        message: "Token tidak valid.",
      });
    }

    req.user = {
      id: decoded.id,
    };

    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Token tidak valid atau sudah kedaluwarsa.",
    });
  }
}
