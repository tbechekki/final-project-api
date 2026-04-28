import prisma from "../prismaClient.js";

export async function getAllNotes(req, res) {
  try {
    let notes;
    if (req.user.role === "admin") {
      notes = await prisma.note.findMany({
        include: {
          user: { select: { id: true, username: true } },
          folder: { select: { id: true, name: true } },
        },
        orderBy: { id: "asc" },
      });
    } else {
      notes = await prisma.note.findMany({
        where: { user_id: req.user.id },
        include: { folder: { select: { id: true, name: true } } },
        orderBy: { id: "asc" },
      });
    }
    return res.status(200).json(notes);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function getNoteById(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) return res.status(400).json({ error: "Invalid note ID" });
  try {
    const note = await prisma.note.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, username: true } },
        folder: { select: { id: true, name: true } },
      },
    });
    if (!note) return res.status(404).json({ error: "Note not found" });
    if (note.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    return res.status(200).json(note);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function createNote(req, res) {
  const { title, content, folder_id } = req.body;
  if (!title || !folder_id) {
    return res.status(400).json({ error: "title and folder_id are required" });
  }
  const fid = parseInt(folder_id);
  if (isNaN(fid) || fid <= 0) return res.status(400).json({ error: "Invalid folder_id" });

  try {
    const folder = await prisma.folder.findUnique({ where: { id: fid } });
    if (!folder) return res.status(404).json({ error: "Folder not found" });
    if (folder.user_id !== req.user.id) {
      return res.status(403).json({ error: "Forbidden: folder does not belong to you" });
    }

    const note = await prisma.note.create({
      data: { title, content: content || "", user_id: req.user.id, folder_id: fid },
      include: { folder: { select: { id: true, name: true } } },
    });
    return res.status(201).json(note);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateNote(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) return res.status(400).json({ error: "Invalid note ID" });
  const { title, content, folder_id } = req.body;
  if (!title && content === undefined && !folder_id) {
    return res.status(400).json({ error: "Provide at least one field to update" });
  }

  try {
    const note = await prisma.note.findUnique({ where: { id } });
    if (!note) return res.status(404).json({ error: "Note not found" });
    if (note.user_id !== req.user.id) return res.status(403).json({ error: "Forbidden" });

    const data = {};
    if (title) data.title = title;
    if (content !== undefined) data.content = content;
    if (folder_id) {
      const fid = parseInt(folder_id);
      if (isNaN(fid) || fid <= 0) return res.status(400).json({ error: "Invalid folder_id" });
      const folder = await prisma.folder.findUnique({ where: { id: fid } });
      if (!folder) return res.status(404).json({ error: "Folder not found" });
      if (folder.user_id !== req.user.id) return res.status(403).json({ error: "Forbidden: folder not yours" });
      data.folder_id = fid;
    }

    const updated = await prisma.note.update({
      where: { id },
      data,
      include: { folder: { select: { id: true, name: true } } },
    });
    return res.status(200).json(updated);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function deleteNote(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) return res.status(400).json({ error: "Invalid note ID" });
  try {
    const note = await prisma.note.findUnique({ where: { id } });
    if (!note) return res.status(404).json({ error: "Note not found" });
    if (note.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    await prisma.note.delete({ where: { id } });
    return res.status(200).json({ message: "Note deleted" });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}
