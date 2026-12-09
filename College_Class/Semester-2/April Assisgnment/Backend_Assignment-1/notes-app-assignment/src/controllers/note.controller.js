// const Note = require('../models/note.model');

// //Q-1
// const createNote = async (req, res) => {
//     try {
//         const { title, content, category, isPinned } = req.body;
//         const note = new Note({ title, content, category, isPinned });
//         await note.save();
//         res.status(201).json({success: true, message: 'Note created successfully', data: note });
//     } catch (err) {
//         res.status(500).json({success: false, message: 'Error creating note', data: err });
//     }
// };


// //Q-2
// const createBulkNotes = async(req,res) =>{
//     try{
//         const {notes} = req.body;
//         const bulkNotes = notes.map(note => new Note(note));
//         await Note.insertMany(bulkNotes);
//         res.status(201).json({success: true, message: `${notes.length} notes created successfully`, data: bulkNotes });
//     }
//     catch(err){
//         res.status(500).json({success: false, message: 'Error creating notes', data: err });
//     }
// }

// //Q-3
// const getAllNotes = async (req, res) => {
//     try {
//         const notes = await Note.find();
//         res.status(200).json({success: true, message: 'Notes fetched successfully', data: notes });
//     } 
//     catch (err) {
//         res.status(500).json({success: false, message: 'Error retrieving notes', data: err });
//     }
// };


// //Q-4
// const getNotesById = async(req,res) =>{
//     try{
//         const {id} = req.params;
//         const note = await Note.findById(id);
//         res.status(200).json({success: true, message: 'Note fetched successfully', data: note });
//     }
//     catch(err){
//         res.status(500).json({success: false, message: 'Error retrieving note', data: err });
//     }
// }


// //Q-5
// const replaceNote = async(req,res) =>{
//     try{
//         const {title, content, category, isPinned} = req.body;
//         const {id} = req.params;
//         const note = await Note.findByIdAndUpdate(id, {title, content, category, isPinned}, {new: true});
//         res.status(200).json({success: true, message: "Note replaced successfully", data: note});
//     }catch(err){
//         res.status(500).json({success: false, message: "Error replacing note", data: err});
//     }
// }


// //Q-6
// const updateSpecificFields = async(req,res) =>{
//     try{
//         const {id} = req.params;
//         const updateData = req.body;
//         const note = await Note.findByIdAndUpdate(id, updateData, {new: true, runValidators: true});
//         res.status(200).json({success: true, message: "Note updated successfully", data: note});
//     }catch(err){
//         res.status(500).json({success: false, message: "Error updating note", data: err});
//     }
// }


// //Q-7
// const deleteNote = async(req,res) =>{
//     try{
//         const {id} = req.params;
//         const note = await Note.findByIdAndDelete(id);
//         res.status(200).json({success: true, message: "Note deleted successfully", data: null});
//     }catch(err){
//         res.status(500).json({success: false, message: "Error deleting note", data: err});
//     }
// }


// //Q-8
// const deleteBulkNotes = async(req,res) =>{
//     try{
//         const {ids} = req.body;
//         const bulkNotes = await Note.deleteMany({_id: {$in: ids}});
//         res.status(200).json({success: true, message: `${bulkNotes.deletedCount} notes deleted successfully`, data: null});
//     }catch(err){
//         res.status(500).json({success: false, message: "Error deleting notes", data: err});
//     }
// }

// module.exports = { createNote, createBulkNotes, getAllNotes, getNotesById, replaceNote, updateSpecificFields, deleteNote,deleteBulkNotes  };



const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

// MongoDB Connection
mongoose
  .connect("mongodb://127.0.0.1:27017/notesdb")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// Schema
const noteSchema = new mongoose.Schema({
  title: String,
  content: String,
  category: String,
  isPinned: Boolean,
});

const Note = mongoose.model("Note", noteSchema);

// Q-1 Create Note
app.post("/notes", async (req, res) => {
  try {
    const note = new Note(req.body);
    await note.save();
   
    res.status(201).json({
      success: true,
      message: "Note created successfully",
      data: note,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error creating note",
      data: err,
    });
  }
});

// Q-2 Create Bulk Notes
app.post("/notes/bulk", async (req, res) => {
  try {
    const { notes } = req.body;

    const bulkNotes = await Note.insertMany(notes);

    res.status(201).json({
      success: true,
      message: `${notes.length} notes created successfully`,
      data: bulkNotes,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error creating notes",
      data: err,
    });
  }
});

// Q-3 Get All Notes
app.get("/notes", async (req, res) => {
  try {
    const notes = await Note.find();

    res.status(200).json({
      success: true,
      message: "Notes fetched successfully",
      data: notes,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error retrieving notes",
      data: err,
    });
  }
});

// Q-4 Get Note By ID
app.get("/notes/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Note fetched successfully",
      data: note,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error retrieving note",
      data: err,
    });
  }
});

// Q-5 Replace Note (PUT)
app.put("/notes/:id", async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Note replaced successfully",
      data: note,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error replacing note",
      data: err,
    });
  }
});

// Q-6 Update Specific Fields (PATCH)
app.patch("/notes/:id", async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Note updated successfully",
      data: note,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error updating note",
      data: err,
    });
  }
});

// Q-7 Delete Note
app.delete("/notes/:id", async (req, res) => {
  try {
    await Note.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Note deleted successfully",
      data: null,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error deleting note",
      data: err,
    });
  }
});

// Q-8 Delete Bulk Notes
app.delete("/notes", async (req, res) => {
  try {
    const { ids } = req.body;

    const result = await Note.deleteMany({
      _id: { $in: ids },
    });

    res.status(200).json({
      success: true,
      message: `${result.deletedCount} notes deleted successfully`,
      data: null,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error deleting notes",
      data: err,
    });
  }
});

// Server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});