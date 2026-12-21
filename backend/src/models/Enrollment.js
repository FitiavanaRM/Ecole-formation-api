import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Enrollment = sequelize.define(
  "Enrollment",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    student_id: { type: DataTypes.INTEGER, allowNull: false },
    course_id: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.ENUM("pending", "active", "completed"),
      allowNull: false,
      defaultValue: "pending",
    },
    payment_status: {
      type: DataTypes.ENUM("unpaid", "paid"),
      allowNull: false,
      defaultValue: "unpaid",
    },
  },
  {
    tableName: "enrollments",
    createdAt: "created_at",
    updatedAt: false,
    // Un étudiant ne peut pas être inscrit deux fois au même cours
    indexes: [{ unique: true, fields: ["student_id", "course_id"] }],
  }
);

export default Enrollment;