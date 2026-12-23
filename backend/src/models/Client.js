const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Client = sequelize.define('Client', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 100]
    }
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    validate: {
      is: /^\+?\d{6,15}$/
    }
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  language: {
    type: DataTypes.STRING(10),
    defaultValue: 'fr',
    validate: {
      isIn: [['fr', 'en', 'ar']]
    }
  },
  qr_code: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'qr_code'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'clients',
  timestamps: true,
  underscored: true
});

// Relations
Client.associate = function(models) {
  Client.hasMany(models.Session, {
    foreignKey: 'client_id',
    as: 'sessions'
  });
};

module.exports = Client;