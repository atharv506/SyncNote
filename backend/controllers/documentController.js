import Document from "../models/documentModel.js";
import User from "../models/userModel.js";

export const createDocument = async (req, res) => {
    try {
        const { title, content } = req.body;
        const userId = req.user._id;

        if (!title || !content) {
            return res.status(400).json({ message: "Please provide title and content" });
        }

        const newDocument = new Document({
            title,
            content,
            owner: userId,
            collaborators: [],
        });

        await newDocument.save();
        res.status(201).json({ message: "Document created successfully", document: newDocument });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};




export const getUserDocuments = async(req,res)=>{

    try{
        const userId= req.user._id;
        const documents = await Document.find({
            $or: [
                { owner: userId },
                { collaborators: userId }
            ]
        });
        res.status(200).json({ documents });
    }catch(error){
        res.status(500).json({ message: "Server error" });  }

}


export const getUserDocumentById = async(req,res)=>{
    try{
        const userId= req.user._id;
        const documentId= req.params.id;

        const document = await Document.findOne({
            _id: documentId,
            $or: [
                { owner: userId },
                { collaborators: userId }
            ]
        });
        if (!document) {
            return res.status(404).json({ message: "Document not found" });
        }
        res.status(200).json({ document });
    } catch (error) {
        res.status(500).json({ message: "Server error" });      
    }
}

export const inviteCollaborator = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const documentId = req.params.id;
    const { collaboratorEmail, collaboratorUsername } = req.body;

    // 1️⃣ Find document (owner-only)
    const document = await Document.findOne({
      _id: documentId,
      owner: ownerId,
    });

    if (!document) {
      return res.status(403).json({
        message: "Document not found or you are not the owner",
      });
    }

   
    const user = await User.findOne({
      $or: [
        { email: collaboratorEmail },
        { name: collaboratorUsername },
      ],
    });

    if (!user) {
      return res.status(404).json({
        message: "Collaborator user not found",
      });
    }

    // 3️⃣ Prevent duplicate collaborator
    if (document.collaborators.includes(user._id)) {
      return res.status(400).json({
        message: "User is already a collaborator",
      });
    }

    
    document.collaborators.push(user._id);
    await document.save();

  
    res.status(200).json({
      message: "Collaborator invited successfully",
      document,
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};



export const removeCollaborator = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const documentId = req.params.id;
    const { collaboratorId } = req.body;

    if (!collaboratorId) {
      return res.status(400).json({
        message: "collaboratorId is required",
      });
    }

    // Owner-only access
    const document = await Document.findOne({
      _id: documentId,
      owner: ownerId,
    });

    if (!document) {
      return res.status(403).json({
        message: "Document not found or you are not the owner",
      });
    }

    // Check if collaborator exists
    if (!document.collaborators.some(id => id.toString() === collaboratorId.toString())) {
      return res.status(404).json({
        message: "Collaborator not found in this document",
      });
    }

    // Remove collaborator
    document.collaborators = document.collaborators.filter(
      id => id.toString() !== collaboratorId.toString()
    );

    await document.save();

    res.status(200).json({
      message: "Collaborator removed successfully",
      document,
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};



export const updateDocument = async (req, res) => {
    try {
        const userId = req.user._id;
        const documentId = req.params.id;
        const { title, content } = req.body;
        
        const document = await Document.findOne({
            _id: documentId,
            $or:   
            [   
                { owner: userId },
                { collaborators: userId }
            ]   
        });
        if (!document) {
            return res.status(403).json({
                message: "Document not found or you don't have access",
            });
        }
    if (title !== undefined) document.title = title;
    if (content !== undefined) document.content = content;
    await document.save();
     return res.status(200).json({
            message: "Document updated successfully",
            document
        });
    } catch (error) {
         res.status(500).json({ message: "Server error" });
    }
}
export const deleteDocument = async (req, res) => {
  try {
    const userId = req.user._id;
    const documentId = req.params.id;

    const document = await Document.findOne({
      _id: documentId,
      owner: userId
    });

    if (!document) {
      return res.status(403).json({
        message: "Document not found or you are not the owner"
      });
    }

    await Document.findByIdAndDelete(documentId);

    res.status(200).json({
      message: "Document deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};