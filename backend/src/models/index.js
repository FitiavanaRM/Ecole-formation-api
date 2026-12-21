import Instructor from "./Instructor.js";
import Student from "./Student.js";
import Course from "./Course.js";
import Enrollment from "./Enrollment.js";
import User from "./User.js";

// Un formateur propose plusieurs cours et un cours appartient à un formateur
Instructor.hasMany(Course, {
  foreignKey: "instructor_id",
  as: "courses",
  onDelete: "RESTRICT",
});
Course.belongsTo(Instructor, { foreignKey: "instructor_id", as: "instructor" });

// Un étudiant a plusieurs inscriptions et une inscription appartient à un étudiant
Student.hasMany(Enrollment, {
  foreignKey: "student_id",
  as: "enrollments",
  onDelete: "CASCADE",
});
Enrollment.belongsTo(Student, { foreignKey: "student_id", as: "student" });

// Un cours a plusieurs inscriptions et une inscription appartient à un cours
Course.hasMany(Enrollment, {
  foreignKey: "course_id",
  as: "enrollments",
  onDelete: "CASCADE",
});
Enrollment.belongsTo(Course, { foreignKey: "course_id", as: "course" });

export { Instructor, Student, Course, Enrollment, User };