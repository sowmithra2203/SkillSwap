const router                 = require('express').Router();
const auth                   = require('../middleware/auth');
const { Notification, User } = require('../models');

// Get all notifications for logged in user
router.get('/', auth, async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where:   { userId: req.user.id },
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// FIX: /read/all MUST come before /:id/read — otherwise Express matches 'read' as :id
router.put('/read/all', auth, async (req, res) => {
  try {
    await Notification.update(
      { isRead: true },
      { where: { userId: req.user.id } }
    );
    res.json({ msg: 'All marked as read' });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Mark single notification as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    await Notification.update(
      { isRead: true },
      { where: { id: req.params.id, userId: req.user.id } }
    );
    res.json({ msg: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;