const { sequelize, User } = require('../../models');
const bcrypt = require('bcrypt');

async function resetPassword() {
  try {
    console.log('🔧 Resetting user password to MOT_DE_PASSE_RETIRE...');
    
    const user = await User.findOne({
      where: { email: 'admin@example.com' }
    });

    if (user) {
      // Hash the correct password
      const hashedPassword = await bcrypt.hash('MOT_DE_PASSE_RETIRE', 12);
      
      // Update the user with the correct hashed password
      await user.update({ password_hash: hashedPassword });
      
      console.log('✅ Password reset successfully');
      console.log('User details:', {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isActive: user.is_active
      });
    } else {
      console.log('❌ User not found in database');
    }
  } catch (error) {
    console.error('❌ Error resetting password:', error.message);
  } finally {
    await sequelize.close();
  }
}

resetPassword();