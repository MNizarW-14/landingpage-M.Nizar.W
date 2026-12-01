const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware');

// 1. Data Mahasiswa Awal (Minimal 5 data)
let students = [
  { id: 1, nim: "2026004001", name: "Syifa Nurul Fadilah", major: "Teknik Informatika", semester: 4 },
  { id: 2, nim: "2026004002", name: "Nabyl Jawahir", major: "Sistem Informasi", semester: 3 },
  { id: 3, nim: "2026004003", name: "Regith Rayabi", major: "Teknik Informatika", semester: 2 },
  { id: 4, nim: "2026004004", name: "Zidane Putra Sriyono", major: "Manajemen", semester: 2 },
  { id: 5, nim: "2026004005", name: "Muhammad Nizar Wirapradana", major: "Teknik Elektro", semester: 1 }
];

let nextId = 6; // ID otomatis selanjutnya

// 2. Route spesifik filter: GET /students/major{/:name} (Aturan Express 5)
// PENTING: Wajib ditaruh SEBELUM /:id
router.get('/major{/:name}', (req, res) => {
  const { name } = req.params;

  if (!name) {
    return res.status(200).json(students);
  }

  const filteredStudents = students.filter(
    (s) => s.major.toLowerCase() === name.toLowerCase()
  );

  res.status(200).json(filteredStudents);
});

// 3. Grouping GET all & POST new student menggunakan router.route()
router.route('/')
  .get((req, res) => {
    res.status(200).json(students);
  })
  .post((req, res) => {
    const { nim, name, major, semester } = req.body;

    // Validasi input (400 Bad Request)
    if (!nim || !name || !major || semester === undefined) {
      return res.status(400).json({
        error: 'Semua field (nim, name, major, semester) wajib diisi!'
      });
    }

    const newStudent = {
      id: nextId++,
      nim,
      name,
      major,
      semester: Number(semester)
    };

    students.push(newStudent);
    res.status(201).json(newStudent);
  });

// 4. Route dengan ID: GET, PUT, DELETE /students/:id
router.route('/:id')
  .get(async (req, res, next) => {
    try {
      const studentId = parseInt(req.params.id);
      const student = students.find((s) => s.id === studentId);

      if (!student) {
        const error = new Error(`Mahasiswa dengan ID ${studentId} tidak ditemukan`);
        error.status = 404;
        throw error;
      }

      res.status(200).json(student);
    } catch (err) {
      next(err);
    }
  })
  .put(async (req, res, next) => {
    try {
      const studentId = parseInt(req.params.id);
      const index = students.findIndex((s) => s.id === studentId);

      if (index === -1) {
        const error = new Error(`Mahasiswa dengan ID ${studentId} tidak ditemukan`);
        error.status = 404;
        throw error;
      }

      const { nim, name, major, semester } = req.body;

      if (!nim || !name || !major || semester === undefined) {
        return res.status(400).json({
          error: 'Semua field (nim, name, major, semester) wajib diisi!'
        });
      }

      students[index] = {
        id: studentId,
        nim,
        name,
        major,
        semester: Number(semester)
      };

      res.status(200).json(students[index]);
    } catch (err) {
      next(err);
    }
  })
  .delete(requireAuth, async (req, res, next) => {
    try {
      const studentId = parseInt(req.params.id);
      const index = students.findIndex((s) => s.id === studentId);

      if (index === -1) {
        const error = new Error(`Mahasiswa dengan ID ${studentId} tidak ditemukan`);
        error.status = 404;
        throw error;
      }

      const deletedStudent = students.splice(index, 1);
      res.status(200).json({
        message: 'Data mahasiswa berhasil dihapus',
        student: deletedStudent[0]
      });
    } catch (err) {
      next(err);
    }
  });

module.exports = router;