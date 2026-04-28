import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  getAllNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
} from "../controllers/notesController.js";

const router = Router();

router.get("/", authenticate, getAllNotes);
router.get("/:id", authenticate, getNoteById);
router.post("/", authenticate, createNote);
router.put("/:id", authenticate, updateNote);
router.delete("/:id", authenticate, deleteNote);

export default router;
