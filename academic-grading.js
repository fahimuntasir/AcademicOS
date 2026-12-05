'use strict';
// HBUT undergraduate certificate: 100-point scores, pass >= 60,
// grade point = score / 10 - 5 when passed, otherwise zero.
// GPA is credit weighted; official average is unweighted.
// Do not use this policy for another university without confirmation.
const HBUTGrading = (() => {
  function round(value) {
    return value === null ? null : Math.round((value + Number.EPSILON) * 100) / 100;
  }
  function gradePoint(score) {
    if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 100)
      throw new RangeError('Score must be a number from 0 to 100.');
    return score < 60 ? 0 : score / 10 - 5;
  }
  function calculate(courses) {
    if (!Array.isArray(courses)) throw new TypeError('Courses must be an array.');
    let attemptedCredits=0, earnedCredits=0, gradedCredits=0, totalMarks=0,
      weightedMarks=0, weightedGradePoints=0, gradedCourses=0, passedCourses=0, pendingCourses=0;
    for (const course of courses) {
      if (!course || typeof course.credits !== 'number' || !Number.isFinite(course.credits) ||
          course.credits < 0.5 || !Number.isInteger(course.credits * 2))
        throw new RangeError('Credits must be positive multiples of 0.5.');
      attemptedCredits += course.credits;
      if (course.score === null || course.score === undefined || course.score === '') {
        pendingCourses++; continue;
      }
      const gp=gradePoint(course.score);
      gradedCourses++; gradedCredits += course.credits; totalMarks += course.score;
      weightedMarks += course.score * course.credits;
      weightedGradePoints += gp * course.credits;
      if (course.score >= 60) { earnedCredits += course.credits; passedCourses++; }
    }
    return {courses:courses.length, gradedCourses, pendingCourses, passedCourses,
      failedCourses:gradedCourses-passedCourses, attemptedCredits, earnedCredits, gradedCredits,
      totalMarks:round(totalMarks), maximumMarks:gradedCourses*100,
      weightedGradePoints:round(weightedGradePoints),
      averageScore:round(gradedCourses ? totalMarks/gradedCourses : null),
      weightedAverage:round(gradedCredits ? weightedMarks/gradedCredits : null),
      gpa:round(gradedCredits ? weightedGradePoints/gradedCredits : null)};
  }
  // Supply semesters in chronological order. Recalculate cumulative GPA
  // from all original course rows, never average rounded semester GPAs.
  function bySemester(semesters) {
    if (!Array.isArray(semesters)) throw new TypeError('Semesters must be an array.');
    const cumulative=[];
    const rows=semesters.map(semester=>{
      if (!semester || !Array.isArray(semester.courses)) throw new TypeError('Invalid semester.');
      const result=calculate(semester.courses);
      for (const course of semester.courses) cumulative.push(course);
      return {semester:semester.name,...result,cumulative:calculate(cumulative)};
    });
    return {semesters:rows,overall:calculate(cumulative)};
  }
  return Object.freeze({gradePoint,calculate,bySemester});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = HBUTGrading;
