const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Refund = sequelize.define('Refund', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  sale_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'sales',
      key: 'id'
    },
    field: 'sale_id'
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    field: 'user_id'
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  refund_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'refund_date'
  }
}, {
  tableName: 'refunds',
  timestamps: true,
  underscored: true
});

// Relations
Refund.associate = function(models) {
  Refund.belongsTo(models.Sale, {
    foreignKey: 'sale_id',
    as: 'sale'
  });
  
  Refund.belongsTo(models.User, {
    foreignKey: 'user_id',
    as: 'user'
  });
};

module.exports = Refund;