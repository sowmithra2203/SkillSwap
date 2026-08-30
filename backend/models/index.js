const User         = require('./User');
const SwapRequest  = require('./SwapRequest');
const Message      = require('./Message');
const Notification = require('./Notification');
const Skill        = require('./Skill');
const UserSkill    = require('./UserSkill');

// SwapRequest — User
SwapRequest.belongsTo(User, { as: 'sender',   foreignKey: 'senderId' });
SwapRequest.belongsTo(User, { as: 'receiver', foreignKey: 'receiverId' });
User.hasMany(SwapRequest, { as: 'sentRequests',     foreignKey: 'senderId' });
User.hasMany(SwapRequest, { as: 'receivedRequests', foreignKey: 'receiverId' });

// Message — SwapRequest, User
Message.belongsTo(SwapRequest, { foreignKey: 'swapRequestId' });
Message.belongsTo(User, { as: 'sender', foreignKey: 'senderId' });
SwapRequest.hasMany(Message, { foreignKey: 'swapRequestId' });

// Notification — User, SwapRequest
Notification.belongsTo(User,        { as: 'recipient', foreignKey: 'userId' });
Notification.belongsTo(User,        { as: 'sender',    foreignKey: 'senderId' });
Notification.belongsTo(SwapRequest, { foreignKey: 'swapRequestId' });
User.hasMany(Notification, { foreignKey: 'userId' });

// UserSkill — User, Skill
UserSkill.belongsTo(User,  { foreignKey: 'userId' });
UserSkill.belongsTo(Skill, { foreignKey: 'skillId' });
User.hasMany(UserSkill,  { foreignKey: 'userId' });
Skill.hasMany(UserSkill, { foreignKey: 'skillId' });

module.exports = { User, SwapRequest, Message, Notification, Skill, UserSkill };