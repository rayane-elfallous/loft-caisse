const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Product = sequelize.define('Product', {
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
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_available: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_available'
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: null,
    allowNull: true,
    comment: 'Stock disponible (null = illimité)'
  },
  image_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    field: 'image_url'
  },
  barcode: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  }
}, {
  tableName: 'products',
  timestamps: true,
  underscored: true,
  hooks: {
    beforeValidate: (product) => {
      if (product.price) {
        product.price = parseFloat(product.price);
      }
    }
  }
});

module.exports = Product;