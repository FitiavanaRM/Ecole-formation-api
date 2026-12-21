import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Instructor = sequelize.define(
  "Instructor",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    specialty: { type: DataTypes.STRING(150), allowNull: false },
  },
  {
    tableName: "instructors",
    createdAt: "created_at",
    updatedAt: false,
  }
);

export default Instructor;