const { User } = require('../models');

async function checkUser(req, res, next) {
  const userId = req.headers['x-user-id'];
  if (!userId) {
    return res.status(401).json({ error: 'Укажите заголовок x-user-id' });
  }
  const user = await User.findByPk(userId);
  if (!user) {
    return res.status(401).json({ error: 'Пользователь не найден' });
  }
  req.user = user;
  next();
}

module.exports = { checkUser };