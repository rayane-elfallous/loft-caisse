const bcrypt = require('bcrypt');
const { User } = require('../../models');

async function createAdminUser() {
  try {
    // Hash the password
    const password = 'MOT_DE_PASSE_RETIRE';
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create or update the admin user
    const [user, created] = await User.findOrCreate({
      where: { email: 'admin@example.com' },
      defaults: {
        email: 'admin@example.com',
        password_hash: hashedPassword,
        name: 'Rayane El Fallou',
        role: 'admin',
        is_active: true,
        last_login: new Date()
      }
    });

    if (created) {
      console.log('Admin user created successfully!');
      console.log('Email:', user.email);
      console.log('Password: MOT_DE_PASSE_RETIRE');
    } else {
      // Update existing user
      await user.update({
        password_hash: hashedPassword,
        name: 'Rayane El Fallou',
        role: 'admin',
        is_active: true,
        last_login: new Date()
      });
      console.log('Admin user updated successfully!');
      console.log('Email:', user.email);
      console.log('Password: MOT_DE_PASSE_RETIRE');
    }
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
}

createAdminUser();