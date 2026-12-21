// Données initiales de la base
export const instructors = [
  { name: "Rakoto Jean", email: "jean.rakoto@ecole.mg", specialty: "Développement web" },
  { name: "Rabe Sophie", email: "sophie.rabe@ecole.mg", specialty: "Base de données" },
  { name: "Randria Paul", email: "paul.randria@ecole.mg", specialty: "Intelligence artificielle" },
];

// instructor_id correspond à l'id du formateur
export const courses = [
  { title: "Introduction à JavaScript", price: 50000, duration_hours: 20, instructor_id: 1 },
  { title: "API REST avec Node.js", price: 80000, duration_hours: 30, instructor_id: 1 },
  { title: "Bases de données MySQL", price: 60000, duration_hours: 25, instructor_id: 2 },
  { title: "Modélisation de données", price: 45000, duration_hours: 15, instructor_id: 2 },
  { title: "Introduction à l'IA", price: 90000, duration_hours: 40, instructor_id: 3 },
];

// Ajout des étudiants
export const students = [
  { name: "Andry Rasoa", email: "andry.rasoa@etu.mg", phone: "+261340000001" },
  { name: "Miora Rabary", email: "miora.rabary@etu.mg", phone: "+261340000002" },
  { name: "Tiana Razafy", email: "tiana.razafy@etu.mg", phone: "+261340000003" },
  { name: "Hery Andrian", email: "hery.andrian@etu.mg", phone: "+261340000004" },
];

// 6 inscriptions
export const enrollments = [
  { student_id: 1, course_id: 1, status: "active", payment_status: "paid" },
  { student_id: 1, course_id: 2, status: "pending", payment_status: "unpaid" },
  { student_id: 2, course_id: 1, status: "pending", payment_status: "unpaid" },
  { student_id: 2, course_id: 3, status: "completed", payment_status: "paid" },
  { student_id: 3, course_id: 2, status: "active", payment_status: "paid" },
  { student_id: 4, course_id: 4, status: "pending", payment_status: "unpaid" },
];

// Compte de test pour se connecter à l'API
export const testUser = {
  name: "Administrateur",
  email: "admin@ecole.mg",
  password: "Password123!",
};