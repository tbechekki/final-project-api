import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  getAllFolders,
  getFolderById,
  createFolder,
  updateFolder,
  deleteFolder,
} from "../controllers/foldersController.js";

const router = Router();

router.get("/", authenticate, getAllFolders);
router.get("/:id", authenticate, getFolderById);
router.post("/", authenticate, createFolder);
router.put("/:id", authenticate, updateFolder);
router.delete("/:id", authenticate, deleteFolder);

export default router;
