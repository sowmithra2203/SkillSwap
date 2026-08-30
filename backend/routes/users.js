const router        = require('express').Router();
const auth          = require('../middleware/auth');
const { User }      = require('../models'); // FIX: must import from models/index to include associations
const { Op }        = require('sequelize');

function calcRating(ratingsRaw) {
  let ratings = [];

  if (typeof ratingsRaw === 'string') {
    try { ratings = JSON.parse(ratingsRaw); } catch (e) { ratings = []; }
  } else if (Array.isArray(ratingsRaw)) {
    ratings = ratingsRaw;
  } else {
    ratings = [];
  }

  if (!ratings || ratings.length === 0) {
    return { avgRating: 0, totalRatings: 0 };
  }

  const sum = ratings.reduce(function(a, b) { return a + Number(b); }, 0);
  return {
    avgRating:    parseFloat((sum / ratings.length).toFixed(1)),
    totalRatings: ratings.length,
  };
}

router.get('/', auth, async (req, res) => {
  try {
    console.log('GET /users called by user id:', req.user.id);

    const users = await User.findAll({
      where:      { id: { [Op.ne]: req.user.id } },
      attributes: { exclude: ['password'] },
      raw:        true,
    });

    console.log('Users found:', users.length);

    const result = users.map(function(u) {
      let skillsOffered = [];
      let skillsWanted  = [];
      let ratings       = [];

      try { skillsOffered = u.skillsOffered ? JSON.parse(u.skillsOffered) : []; } catch (e) { skillsOffered = []; }
      try { skillsWanted  = u.skillsWanted  ? JSON.parse(u.skillsWanted)  : []; } catch (e) { skillsWanted  = []; }
      try { ratings       = u.ratings       ? JSON.parse(u.ratings)       : []; } catch (e) { ratings       = []; }

      if (!Array.isArray(ratings)) ratings = [];

      const r = calcRating(ratings);

      return {
        id:            u.id,
        name:          u.name,
        email:         u.email,
        bio:           u.bio || '',
        skillsOffered: skillsOffered,
        skillsWanted:  skillsWanted,
        avgRating:     r.avgRating,
        totalRatings:  r.totalRatings,
        createdAt:     u.createdAt,
      };
    });

    res.json(result);
  } catch (err) {
    console.error('GET /users error:', err.message);
    res.status(500).json({ msg: err.message });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      raw:        true,
    });

    let skillsOffered = [];
    let skillsWanted  = [];
    let ratings       = [];

    try { skillsOffered = typeof user.skillsOffered === 'string' ? JSON.parse(user.skillsOffered) : (user.skillsOffered || []); } catch (e) {}
    try { skillsWanted  = typeof user.skillsWanted  === 'string' ? JSON.parse(user.skillsWanted)  : (user.skillsWanted  || []); } catch (e) {}
    try { ratings       = typeof user.ratings       === 'string' ? JSON.parse(user.ratings)       : (user.ratings       || []); } catch (e) {}

    const r = calcRating(ratings);

    res.json({
      id:            user.id,
      name:          user.name,
      email:         user.email,
      bio:           user.bio || '',
      skillsOffered: skillsOffered,
      skillsWanted:  skillsWanted,
      avgRating:     r.avgRating,
      totalRatings:  r.totalRatings,
    });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

router.put('/me', auth, async (req, res) => {
  try {
    const { name, bio, skillsOffered, skillsWanted } = req.body;

    await User.update(
      {
        name:          name,
        bio:           bio,
        skillsOffered: JSON.stringify(skillsOffered || []),
        skillsWanted:  JSON.stringify(skillsWanted  || []),
      },
      { where: { id: req.user.id } }
    );

    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      raw:        true,
    });

    let so = [];
    let sw = [];
    try { so = JSON.parse(user.skillsOffered); } catch (e) {}
    try { sw = JSON.parse(user.skillsWanted);  } catch (e) {}

    res.json({
      id:            user.id,
      name:          user.name,
      email:         user.email,
      bio:           user.bio || '',
      skillsOffered: so,
      skillsWanted:  sw,
    });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;