import prisma from "../prismaClient.js";

export async function getAllFolders(req, res) {
  try {
    let folders;
    if (req.user.role === "admin") {
      folders = await prisma.folder.findMany({
        include: { user: { select: { id: true, username: true } }, _count: { select: { notes: true } } },
        orderBy: { id: "asc" },
      });
    } else {
      folders = await prisma.folder.findMany({
        where: { user_id: req.user.id },
        include: { _count: { select: { notes: true } } },
        orderBy: { id: "asc" },
      });
    }
    return res.status(200).json(folders);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function getFolderById(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) return res.status(400).json({ error: "Invalid folder ID" });
  try {
    const folder = await prisma.folder.findUnique({
      where: { id },
      include: { notes: true, user: { select: { id: true, username: true } } },
    });
    if (!folder) return res.status(404).json({ error: "Folder not found" });
    if (folder.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    return res.status(200).json(folder);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function createFolder(req, res) {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "name is required" });
  try {
    const existing = await prisma.folder.findUnique({
      where: { name_user_id: { name, user_id: req.user.id } },
    });
    if (existing) return res.status(409).json({ error: "A folder with this name already exists" });

    const folder = await prisma.folder.create({
      data: { name, user_id: req.user.id },
    });
    return res.status(201).json(folder);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateFolder(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) return res.status(400).json({ error: "Invalid folder ID" });
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "name is required" });

  try {
    const folder = await prisma.folder.findUnique({ where: { id } });
    if (!folder) return res.status(404).json({ error: "Folder not found" });
    if (folder.user_id !== req.user.id) return res.status(403).json({ error: "Forbidden" });

    const conflict = await prisma.folder.findUnique({
      where: { name_user_id: { name, user_id: req.user.id } },
    });
    if (conflict && conflict.id !== id) {
      return res.status(409).json({ error: "A folder with this name already exists" });
    }

    const updated = await prisma.folder.update({ where: { id }, data: { name } });
    return res.status(200).json(updated);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function deleteFolder(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) return res.status(400).json({ error: "Invalid folder ID" });
  try {
    const folder = await prisma.folder.findUnique({ where: { id } });
    if (!folder) return res.status(404).json({ error: "Folder not found" });
    if (folder.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    await prisma.folder.delete({ where: { id } });
    return res.status(200).json({ message: "Folder deleted" });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}
