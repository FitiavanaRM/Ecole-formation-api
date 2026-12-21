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