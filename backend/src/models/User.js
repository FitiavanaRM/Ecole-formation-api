import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    // 255 caractères
    password: { type: DataTypes.STRING(255), allowNull: false },
  },
  {
    tableName: "users",
    timestamps: false,
  }
);

export default User;