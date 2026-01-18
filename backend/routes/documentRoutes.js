import express from "express"
import bcrypt from "bcryptjs"
const router = express.Router()
import protect from "../middleware/authMiddleware.js";
import { createDocument, getUserDocuments, getUserDocumentById,inviteCollaborator,removeCollaborator,updateDocument,deleteDocument} from "../controllers/documentController.js";

router.post('/documents', protect, createDocument);
router.get('/getDocuments', protect, getUserDocuments);
router.get('/documents/:id', protect, getUserDocumentById);
router.put('/:id/invite', protect, inviteCollaborator);
router.put('/:id/remove', protect, removeCollaborator);
router.put('/:id/update', protect, updateDocument);
router.delete('/documents/:id', protect, deleteDocument);       

export default router