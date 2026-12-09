const EmergencyContact = require("../../database/models/EmergencyContact");

// ========================================
// GET ALL CONTACTS
// Retrieves all emergency contacts
// ========================================
const getAllContacts = async () => {
  const contacts = await EmergencyContact.find().sort({ department: 1, name: 1 });
  return contacts;
};

// ========================================
// CREATE CONTACT (Admin)
// Creates a new emergency contact
// ========================================
const createContact = async (data) => {
  const contact = await EmergencyContact.create(data);
  return contact;
};

// ========================================
// DELETE CONTACT (Admin)
// Deletes a contact
// ========================================
const deleteContact = async (id) => {
  const contact = await EmergencyContact.findByIdAndDelete(id);
  if (!contact) {
    throw new Error("Contact not found");
  }
  return true;
};

module.exports = {
  getAllContacts,
  createContact,
  deleteContact,
};
