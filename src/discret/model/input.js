import { normalizeName } from './graph.js'

export const LIMITS = Object.freeze({ minCourses: 2, maxCourses: 30, maxNameLength: 60, maxStudents: 200 })

// "Ani, Budi\r\nCitra,," -> ['Ani', 'Budi', 'Citra']. Commas and line breaks separate students;
// the same person written twice (any case or spacing) is kept once, with the first spelling.
export function parseStudents(text) {
  const seen = new Set()
  const out = []
  for (const part of String(text).split(/[,\r\n]+/)) {
    const name = part.trim().replace(/\s+/g, ' ')
    if (!name) continue
    const key = normalizeName(name)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(name)
  }
  return out
}

// courses: { name: string, students: string[] }[]; rows are 0-based, row null = problem with the whole form
export function validateInput(courses) {
  const errors = []
  const add = (row, field, message) => errors.push({ row, field, message })

  if (courses.length < LIMITS.minCourses) add(null, 'form', `Isi minimal ${LIMITS.minCourses} mata kuliah supaya ada yang bisa dijadwalkan.`)
  if (courses.length > LIMITS.maxCourses) add(null, 'form', `Maksimal ${LIMITS.maxCourses} mata kuliah.`)

  const seenNames = new Set()
  courses.forEach((course, row) => {
    const name = course.name.trim()
    if (!name) add(row, 'name', 'Nama mata kuliah tidak boleh kosong.')
    else if (name.length > LIMITS.maxNameLength) add(row, 'name', `Nama mata kuliah maksimal ${LIMITS.maxNameLength} karakter.`)
    else if (seenNames.has(normalizeName(name))) add(row, 'name', `Nama mata kuliah "${name}" sudah dipakai di baris lain.`)
    if (name) seenNames.add(normalizeName(name))

    if (course.students.length === 0) add(row, 'students', 'Isi minimal satu mahasiswa untuk mata kuliah ini.')
    else if (course.students.length > LIMITS.maxStudents) add(row, 'students', `Maksimal ${LIMITS.maxStudents} mahasiswa per mata kuliah.`)
    else if (course.students.some((s) => s.length > LIMITS.maxNameLength)) add(row, 'students', `Nama mahasiswa maksimal ${LIMITS.maxNameLength} karakter.`)
  })

  return { ok: errors.length === 0, errors }
}
