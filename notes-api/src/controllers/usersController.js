import bcrypt from "bcrypt";
import prisma from "../prismaClient.js";

const safeUser = { id: true, username: true, email: true, role: true, created_at: true, updated_at: true };

export async function getAllUsers(req, res) {
  try {
    const users = await prisma.user.findMany({ select: safeUser, orderBy: { id: "asc" } });
    return res.status(200).json(users);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function getUserById(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) return res.status(400).json({ error: "Invalid user ID" });
  try {
    const user = await prisma.user.findUnique({ where: { id }, select: safeUser });
    if (!user) return res.status(404).json({ error: "User not found" });
    // Owner or admin
    if (req.user.id !== id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    return res.status(200).json(user);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateUser(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) return res.status(400).json({ error: "Invalid user ID" });
  // Owner only
  if (req.user.id !== id) return res.status(403).json({ error: "Forbidden" });

  const { username, email, password } = req.body;
  if (!username && !email && !password) {
    return res.status(400).json({ error: "Provide at least one field to update" });
  }

  try {
    const exists = await prisma.user.findUnique({ where: { id } });
    if (!exists) return res.status(404).json({ error: "User not found" });

    const data = {};
    if (username) data.username = username;
    if (email) data.email = email;
    if (password) data.password_hash = await bcrypt.hash(password, 10);

    // Check uniqueness
    if (username || email) {
      const conflict = await prisma.user.findFirst({
        where: {
          AND: [
            { id: { not: id } },
            { OR: [...(email ? [{ email }] : []), ...(username ? [{ username }] : [])] },
          ],
        },
      });
      if (conflict) return res.status(409).json({ error: "Email or username already in use" });
    }

    const user = await prisma.user.update({ where: { id }, data, select: safeUser });
    return res.status(200).json(user);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function deleteUser(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) return res.status(400).json({ error: "Invalid user ID" });
  // Owner or admin
  if (req.user.id !== id && req.user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }
  try {
    const exists = await prisma.user.findUnique({ where: { id } });
    if (!exists) return res.status(404).json({ error: "User not found" });
    await prisma.user.delete({ where: { id } });
    return res.status(200).json({ message: "User deleted" });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}
