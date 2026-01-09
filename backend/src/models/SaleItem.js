const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SaleItem = sequelize.define('SaleItem', {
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
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'products',
      key: 'id'
    },
    field: 'product_id'
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  unit_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    },
    field: 'unit_price'
  },
  total_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    },
    field: 'total_price'
  }
}, {
  tableName: 'sale_items',
  timestamps: true,
  underscored: true,
  hooks: {
    beforeValidate: (saleItem) => {
      if (saleItem.quantity && saleItem.unit_price) {
        saleItem.total_price = saleItem.quantity * saleItem.unit_price;
      }
    }
  }
});

// Relations
SaleItem.associate = function(models) {
  SaleItem.belongsTo(models.Sale, {
    foreignKey: 'sale_id',
    as: 'sale'
  });
  
  SaleItem.belongsTo(models.Product, {
    foreignKey: 'product_id',
    as: 'product'
  });
};

module.exports = SaleItem;