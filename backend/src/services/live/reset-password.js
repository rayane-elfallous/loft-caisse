require('dotenv').config({ path: require('path').join(__dirname, '../../../.env') });
const { sequelize, User } = require('../../models');
const bcrypt = require('bcrypt');

async function resetPassword() {
  try {
    console.log('🔧 Resetting user password...');
    
    const user = await User.findOne({
      where: { email: process.env.ADMIN_EMAIL }
    });

    if (user) {
      // Hash the correct password
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
      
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