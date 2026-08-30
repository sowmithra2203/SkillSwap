const router = require('express').Router();
const auth   = require('../middleware/auth');
const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: function(req, file, cb) { cb(null, uploadDir); },
  filename:    function(req, file, cb) { cb(null, Date.now() + '_' + file.originalname); },
});
const upload = multer({ storage: storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Models — top-ல் require பண்ணு
const SwapRequest  = require('../models/SwapRequest');
const Message      = require('../models/Message');
const User         = require('../models/User');
const Notification = require('../models/Notification');

// Send request
router.post('/', auth, async (req, res) => {
  try {
    var receiverId = req.body.receiverId;
    var message    = req.body.message;
    var rating     = req.body.rating || 0;

    console.log('POST /requests — receiverId:', receiverId, 'senderId:', req.user.id);

    var existing = await SwapRequest.findOne({
      where: {
        senderId:   req.user.id,
        receiverId: receiverId,
        status:     'pending',
      }
    });

    if (existing) return res.status(400).json({ msg: 'Request already sent' });

    var request = await SwapRequest.create({
      senderId:   req.user.id,
      receiverId: receiverId,
      message:    message,
      rating:     rating,
    });

    res.json(request);
  } catch (err) {
    console.error('Request create error:', err.message);
    res.status(500).json({ msg: err.message });
  }
});

// Sent requests
router.get('/sent', auth, async (req, res) => {
  try {
    var requests = await SwapRequest.findAll({
      where: { senderId: req.user.id },
      include: [{
        model:      User,
        as:         'receiver',
        attributes: ['id', 'name', 'email'],
      }],
      order: [['createdAt', 'DESC']],
    });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Received requests
router.get('/received', auth, async (req, res) => {
  try {
    var requests = await SwapRequest.findAll({
      where: { receiverId: req.user.id },
      include: [{
        model:      User,
        as:         'sender',
        attributes: ['id', 'name', 'email'],
      }],
      order: [['createdAt', 'DESC']],
    });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Accept / Reject
router.put('/:id', auth, async (req, res) => {
  try {
    var request = await SwapRequest.findByPk(req.params.id);
    if (!request) return res.status(404).json({ msg: 'Not found' });
    if (request.receiverId !== req.user.id)
      return res.status(403).json({ msg: 'Unauthorized' });

    await request.update({ status: req.body.status });

    // Rating save
    if (req.body.status === 'accepted' && request.rating > 0) {
      var receiver = await User.findByPk(request.receiverId);
      var curr = [];
      try {
        curr = receiver.ratings ? JSON.parse(receiver.ratings) : [];
      } catch(e) { curr = []; }
      if (!Array.isArray(curr)) curr = [];
      curr.push(request.rating);
      await receiver.update({ ratings: JSON.stringify(curr) });
    }

    // Notification
    try {
      var receiverUser = await User.findByPk(req.user.id);
      await Notification.create({
        userId:        request.senderId,
        senderId:      req.user.id,
        swapRequestId: request.id,
        type:          req.body.status === 'accepted' ? 'request_accepted' : 'request_rejected',
        message:       receiverUser.name + ' has ' + req.body.status + ' your swap request',
        isRead:        false,
      });
    } catch(e) {
      console.log('Notification error:', e.message);
    }

    res.json(request);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Get messages
router.get('/:id/messages', auth, async (req, res) => {
  try {
    var request = await SwapRequest.findByPk(req.params.id);
    if (!request) return res.status(404).json({ msg: 'Not found' });
    if (request.status !== 'accepted')
      return res.status(403).json({ msg: 'Chat not available' });
    if (request.senderId !== req.user.id && request.receiverId !== req.user.id)
      return res.status(403).json({ msg: 'Unauthorized' });

    var msgs = await Message.findAll({
      where: { swapRequestId: req.params.id },
      include: [{ model: User, as: 'sender', attributes: ['id', 'name'] }],
      order: [['createdAt', 'ASC']],
    });
    res.json(msgs);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Send text message
router.post('/:id/message', auth, async (req, res) => {
  try {
    var request = await SwapRequest.findByPk(req.params.id);
    if (!request) return res.status(404).json({ msg: 'Not found' });
    if (request.status !== 'accepted')
      return res.status(403).json({ msg: 'Chat not available' });
    if (request.senderId !== req.user.id && request.receiverId !== req.user.id)
      return res.status(403).json({ msg: 'Unauthorized' });

    await Message.create({
      swapRequestId: req.params.id,
      senderId:      req.user.id,
      text:          req.body.text,
      type:          'text',
    });

    var msgs = await Message.findAll({
      where: { swapRequestId: req.params.id },
      include: [{ model: User, as: 'sender', attributes: ['id', 'name'] }],
      order: [['createdAt', 'ASC']],
    });
    res.json({ messages: msgs });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Upload file
router.post('/:id/upload', auth, upload.single('file'), async (req, res) => {
  try {
    var request = await SwapRequest.findByPk(req.params.id);
    if (!request) return res.status(404).json({ msg: 'Not found' });
    if (request.status !== 'accepted')
      return res.status(403).json({ msg: 'Chat not available' });
    if (!req.file) return res.status(400).json({ msg: 'No file uploaded' });

    var fileType = req.file.mimetype.startsWith('image/') ? 'image' : 'file';

    await Message.create({
      swapRequestId: req.params.id,
      senderId:      req.user.id,
      text:          req.file.originalname,
      type:          fileType,
      fileUrl:       '/uploads/' + req.file.filename,
      fileName:      req.file.originalname,
      fileSize:      req.file.size,
      fileMimeType:  req.file.mimetype,
    });

    var msgs = await Message.findAll({
      where: { swapRequestId: req.params.id },
      include: [{ model: User, as: 'sender', attributes: ['id', 'name'] }],
      order: [['createdAt', 'ASC']],
    });
    res.json({ messages: msgs });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;