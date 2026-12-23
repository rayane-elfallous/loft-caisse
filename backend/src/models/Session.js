const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Session = sequelize.define('Session', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  client_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'clients',
      key: 'id'
    },
    field: 'client_id'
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
  session_type: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      isIn: [['half_day', 'full_day']]
    },
    field: 'session_type'
  },
  session_category: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      isIn: [['regular', 'premium']]
    },
    field: 'session_category'
  },
  start_time: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'start_time'
  },
  end_time: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'end_time'
  },
  paused_at: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'paused_at'
  },
  pause_duration: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Durée totale des pauses en millisecondes',
    field: 'pause_duration'
  },
  total_duration: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Durée totale en millisecondes',
    field: 'total_duration'
  },
  status: {
    type: DataTypes.STRING(20),
    defaultValue: 'active',
    validate: {
      isIn: [['active', 'paused', 'completed']]
    }
  },
  amount_due: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'amount_due'
  },
  amount_paid: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    field: 'amount_paid'
  },
  payment_method: {
    type: DataTypes.STRING(20),
    allowNull: true,
    validate: {
      isIn: [['cash', 'card']]
    },
    field: 'payment_method'
  },
  is_paid: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_paid'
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
  tableName: 'sessions',
  timestamps: true,
  underscored: true,
  hooks: {
    beforeCreate: (session) => {
      if (!session.start_time) {
        session.start_time = new Date();
      }
    },
    beforeUpdate: (session) => {
      if (session.status === 'completed' && !session.end_time) {
        session.end_time = new Date();
      }
    }
  }
});

// Relations
Session.associate = function(models) {
  Session.belongsTo(models.Client, {
    foreignKey: 'client_id',
    as: 'client'
  });
  
  Session.belongsTo(models.User, {
    foreignKey: 'user_id',
    as: 'user'
  });
};

module.exports = Session;