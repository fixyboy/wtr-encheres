import { Router, type Request, type Response, type NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../db";
import { env } from "../env";

export const authApi = Router();

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: false, 
  path: "/",
};

function connect(res: Response, userId: number) {
  const token = jwt.sign({ userId }, env.jwtSecret, {
    expiresIn: "1d",
  });

  res.cookie("session", token, {
    ...cookieOptions,
    maxAge: 24 * 60 * 60 * 1000,
  });
}


export async function getSessionUser(cookies = "") {
  const cookie = cookies
    .split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith("session="));

  if (!cookie) return null;

  const token = cookie.slice("session=".length);

  let userId: number;

  try {
    const data = jwt.verify(token, env.jwtSecret, {
      algorithms: ["HS256"],
    });

    if (
      typeof data === "string" ||
      !Number.isSafeInteger(data.userId) ||
      data.userId <= 0
    ) {
      return null;
    }

    userId = data.userId;
  } catch {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, role: true },
  });
}

export async function loadUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.locals.user = await getSessionUser(req.headers.cookie);
    next();
  } catch (error) {
    next(error);
  }
}

authApi.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return res.status(400).json({ error: "Remplissez tous les champs." });
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (
    cleanName.length < 2 ||
    cleanName.length > 50 ||
    cleanEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
  ) {
    return res.status(400).json({ error: "Nom ou e-mail invalide." });
  }

  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      error: "Mot de passe : minimum 8 caractères, maximum 72 octets.",
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        role: "USER",
      },
      select: { id: true, name: true, role: true },
    });

    connect(res, user.id);
    res.status(201).json({ user });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({ error: "E-mail déjà utilisé." });
    }

    throw error;
  }
});

authApi.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Remplissez tous les champs." });
  }

  const account = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });

  if (
    !account ||
    !(await bcrypt.compare(password, account.passwordHash))
  ) {
    return res.status(401).json({
      error: "E-mail ou mot de passe incorrect.",
    });
  }

  connect(res, account.id);

  res.json({
    user: {
      id: account.id,
      name: account.name,
      role: account.role,
    },
  });
});

authApi.get("/me", (_req, res) => {
  if (!res.locals.user) {
    return res.status(401).json({ error: "Non connecté." });
  }

  res.json({ user: res.locals.user });
});

authApi.post("/logout", (_req, res) => {
  res.clearCookie("session", cookieOptions);
  res.status(204).end();
});