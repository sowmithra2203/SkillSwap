require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { connectDB, syncDB } = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',          require('./routes/auth'));
app.use('/api/users',         require('./routes/users'));
app.use('/api/requests',      require('./routes/requests'));
app.use('/api/notifications', require('./routes/notifications'));

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  // Models correct order-ல் load பண்ணு
  require('./models/User');
  require('./models/Skill');
  require('./models/UserSkill');
  require('./models/SwapRequest');
  require('./models/Message');
  require('./models/Notification');
  require('./models/index');

  await syncDB();

  app.listen(PORT, function() {
    console.log('Server running on port ' + PORT);
  });
}

startServer();