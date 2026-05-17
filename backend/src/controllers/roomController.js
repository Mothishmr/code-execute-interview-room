const Room = require('../models/Room');
const { generateRoomCode } = require('../utils/helpers');

const createRoom = async (req, res) => {
  try {
    let roomCode;
    let exists = true;

    while (exists) {
      roomCode = generateRoomCode();
      exists = await Room.findOne({ roomCode });
    }

    const room = await Room.create({
      roomCode,
      hostId: req.user._id,
      language: req.body.language || 'javascript',
      editorContent: req.body.editorContent || '// Start coding here...\n',
    });

    res.status(201).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRoom = async (req, res) => {
  try {
    const room = await Room.findOne({
      roomCode: req.params.code.toUpperCase(),
      isActive: true,
    }).populate('hostId', 'username');

    if (!room) return res.status(404).json({ message: 'Room not found or expired' });
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const closeRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomCode: req.params.code.toUpperCase() });
    if (!room) return res.status(404).json({ message: 'Room not found' });

    if (room.hostId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the host can close the room' });
    }

    room.isActive = false;
    await room.save();
    res.json({ message: 'Room closed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createRoom, getRoom, closeRoom };
