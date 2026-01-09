const { sequelize } = require('../../models');

async function syncDatabase() {
  try {
    console.log('🔄 Synchronizing database...');
    await sequelize.sync({ force: false }); // force: false means it won't drop existing tables
    console.log('✅ Database synchronized successfully!');
    
    // Now create the admin user
    const bcrypt = require('bcrypt');
    const { User } = require('../../models');

    const password = 'MOT_DE_PASSE_RETIRE';
    const hashedPassword = await bcrypt.hash(password, 12);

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
      console.log('✅ Admin user created successfully!');
      console.log('📧 Email:', user.email);
      console.log('🔑 Password: MOT_DE_PASSE_RETIRE');
    } else {
      await user.update({
        password_hash: hashedPassword,
        name: 'Rayane El Fallou',
        role: 'admin',
        is_active: true,
        last_login: new Date()
      });
      console.log('✅ Admin user updated successfully!');
      console.log('📧 Email:', user.email);
      console.log('🔑 Password: MOT_DE_PASSE_RETIRE');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

syncDatabase();