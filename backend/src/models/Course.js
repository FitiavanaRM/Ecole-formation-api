import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Course = sequelize.define(
  "Course",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(200), allowNull: false },
    // La description peut être vide
    description: { type: DataTypes.TEXT, allowNull: true },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    duration_hours: { type: DataTypes.INTEGER, allowNull: false },
    // Clé étrangère vers instructors.id
    instructor_id: { type: DataTypes.INTEGER, allowNull: false },
  },
  {
    tableName: "courses",
    createdAt: "created_at",
    updatedAt: false,
  }
);

export default Course;