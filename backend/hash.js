const bcrypt = require('bcryptjs');

bcrypt.hash('Admin@2024', 12).then(hash => {
  console.log(hash);
});