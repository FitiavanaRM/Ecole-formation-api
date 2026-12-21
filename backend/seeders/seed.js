import "dotenv/config";
import bcrypt from "bcryptjs";
import sequelize from "../src/config/database.js";
import { Instructor, Course, Student, Enrollment, User } from "../src/models/index.js";
import { instructors, courses, students, enrollments, testUser } from "./data.js";

try {
  await sequelize.authenticate();
  // On repart de tables vides
  await sequelize.sync({ force: true });
  console.log("Tables recréées");

  // un cours a besoin d'un formateur, une inscription d'un étudiant et d'un cours
  await Instructor.bulkCreate(instructors);
  await Course.bulkCreate(courses);
  await Student.bulkCreate(students);
  await Enrollment.bulkCreate(enrollments);

  // Le mot de passe est haché avant d'être enregistré
  const passwordHash = await bcrypt.hash(testUser.password, 10);
  await User.create({ ...testUser, password: passwordHash });

  console.log("Données insérées :");
  console.log(`- ${await Instructor.count()} formateurs`);
  console.log(`- ${await Course.count()} cours`);
  console.log(`- ${await Student.count()} étudiants`);
  console.log(`- ${await Enrollment.count()} inscriptions`);
  console.log(`- ${await User.count()} utilisateur de test`);
} catch (error) {
  console.error("Erreur pendant le seed :", error.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}