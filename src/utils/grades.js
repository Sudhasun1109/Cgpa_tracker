export const GRADE_OPTIONS = [
  { label: 'O (Outstanding)', value: 'O', points: 10 },
  { label: 'A+ (Excellent)', value: 'A+', points: 9 },
  { label: 'A (Very Good)', value: 'A', points: 8 },
  { label: 'B+ (Good)', value: 'B+', points: 7 },
  { label: 'B (Above Average)', value: 'B', points: 6 },
  { label: 'C (Average)', value: 'C', points: 5 },
  { label: 'P (Pass)', value: 'P', points: 4 },
  { label: 'F (Fail)', value: 'F', points: 0 },
]

export function getGradePoints(grade) {
  const match = GRADE_OPTIONS.find((g) => g.value === grade)
  return match ? match.points : 0
}

export function calculateSemesterGpa(courses) {
  if (!courses.length) return { sgpa: 0, totalCredits: 0, totalPoints: 0 }

  const totalCredits = courses.reduce((sum, c) => sum + Number(c.credits), 0)
  const totalPoints = courses.reduce(
    (sum, c) => sum + getGradePoints(c.grade) * Number(c.credits),
    0,
  )

  return {
    sgpa: totalCredits ? totalPoints / totalCredits : 0,
    totalCredits,
    totalPoints,
  }
}

export function calculateCgpa(semesters) {
  const allCourses = semesters.flatMap((s) => s.courses)
  const { sgpa, totalCredits } = calculateSemesterGpa(allCourses)
  return { cgpa: sgpa, totalCredits, courseCount: allCourses.length }
}

export function formatGpa(value) {
  return Number(value).toFixed(2)
}
