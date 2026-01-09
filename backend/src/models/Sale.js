const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Sale = sequelize.define('Sale', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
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
  client_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'clients',
      key: 'id'
    },
    field: 'client_id'
  },
  session_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'sessions',
      key: 'id'
    },
    field: 'session_id'
  },
  sale_type: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      isIn: [['session', 'product']]
    },
    field: 'sale_type'
  },
  payment_method: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      isIn: [['cash', 'card']]
    },
    field: 'payment_method'
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  change_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    field: 'change_amount'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'sales',
  timestamps: true,
  underscored: true
});

// Relations
Sale.associate = function(models) {
  Sale.belongsTo(models.User, {
    foreignKey: 'user_id',
    as: 'user'
  });
  
  Sale.belongsTo(models.Client, {
    foreignKey: 'client_id',
    as: 'client'
  });
  
  Sale.belongsTo(models.Session, {
    foreignKey: 'session_id',
    as: 'session'
  });
  
  Sale.belongsToMany(models.Product, {
    through: 'sale_items',
    foreignKey: 'sale_id',
    otherKey: 'product_id',
    as: 'products'
  });
};

module.exports = Sale;