import { test, expect } from 'bun:test'
import { parseStudents, validateInput } from '../../src/discret/model/input.js'
import { SAMPLE_COURSES } from '../../src/discret/data/sample.js'

const course = (name, students = ['Ani']) => ({ name, students })
const courses = (n) => Array.from({ length: n }, (_, i) => course(`Matkul ${i + 1}`))
const only = (result) => result.errors.map((e) => [e.row, e.field])

test('parseStudents splits on commas and newlines, tidies and removes duplicates', () => {
  expect(parseStudents('Ani, Budi\r\nCitra,, \n ani,')).toEqual(['Ani', 'Budi', 'Citra'])
  expect(parseStudents('')).toEqual([])
  expect(parseStudents(' \n , ')).toEqual([])
})

test('validateInput accepts the sample data', () => {
  expect(validateInput(SAMPLE_COURSES)).toEqual({ ok: true, errors: [] })
})

test('validateInput needs between 2 and 30 courses', () => {
  expect(only(validateInput(courses(1)))).toEqual([[null, 'form']])
  expect(only(validateInput([]))).toEqual([[null, 'form']])
  expect(validateInput(courses(30)).ok).toBe(true)
  expect(only(validateInput(courses(31)))).toEqual([[null, 'form']])
})

test('validateInput rejects an empty course name', () => {
  expect(only(validateInput([course('A'), course('  ')]))).toEqual([[1, 'name']])
})

test('validateInput rejects duplicate course names ignoring case and spacing', () => {
  expect(only(validateInput([course('Kalkulus'), course('B'), course(' kalkulus ')]))).toEqual([[2, 'name']])
})

test('validateInput rejects a course without students', () => {
  expect(only(validateInput([course('A'), { name: 'B', students: [] }]))).toEqual([[1, 'students']])
})

test('validateInput limits name lengths and the number of students', () => {
  expect(only(validateInput([course('x'.repeat(61)), course('B')]))).toEqual([[0, 'name']])
  expect(validateInput([course('x'.repeat(60)), course('B')]).ok).toBe(true)
  expect(only(validateInput([course('A', ['y'.repeat(61)]), course('B')]))).toEqual([[0, 'students']])
  const many = Array.from({ length: 201 }, (_, i) => `Mhs ${i}`)
  expect(only(validateInput([course('A', many), course('B')]))).toEqual([[0, 'students']])
  expect(validateInput([course('A', many.slice(0, 200)), course('B')]).ok).toBe(true)
})

test('validateInput messages are written in Indonesian and are not empty', () => {
  const { errors } = validateInput(courses(1))
  expect(errors[0].message.length).toBeGreaterThan(10)
  expect(errors[0].message).toMatch(/mata kuliah/i)
})
