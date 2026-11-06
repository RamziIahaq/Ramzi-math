# Math — Free Practice for Saudi Secondary Math

A free, no-ads practice website for Saudi secondary-school mathematics, built by a student, for students.
Pick a lesson, answer 5 questions, see your score, and review every mistake with a step-by-step solution.
Retake it and you get **new numbers and new options every time**, so you learn the idea instead of memorizing answers.

**Live site:** [add your link here]

## Why I built it

I'm Ramzi Ishaq, a secondary-school student. I kept struggling with math from the textbook alone:
a few examples, a few exercises, and no way to check why I got something wrong.
So I decided to build the practice tool I wished I had, and share it with my classmates for free.

My plan is to release it chapter by chapter, test it with my class, fix what is wrong, and then add the
other secondary grades (Grade 10 and Grade 12). It will stay completely free.

## What it does

- **Lessons:** each lesson has a 5-question practice quiz.
- **Instant results:** your score appears after the last question, with a mastery level for the lesson
  (Mastered, Proficient, Learning, Needs practice).
- **Mistake review:** see the options you chose, the correct answer, and a simple algebraic solution.
- **Always-new questions:** retaking a quiz never gives the same question twice.
- **Chapter tests:** unlock after you finish a chapter's lessons, and mix questions from all of its lessons.
- **Final exam:** 40 mixed questions across the chapters, with a timer, a question navigator, and flags for review.
- **Variety:** not only equations. You also get concept questions, true/false statements, graphs, number lines,
  tables, and word problems.
- **Accounts:** sign in to keep your progress on any device (optional).
- **Works on phones**, in Arabic (right-to-left), with proper math typesetting.

## Current status

| Chapter | Status |
|---|---|
| 1. Functions and Inequalities (6 lessons) | Ready |
| 2. Matrices | Coming soon |
| 3. Polynomials and Polynomial Functions | Coming soon |
| 4. Inverse Relations, Radical Functions | Coming soon |
| Final exam | Ready (uses the chapters that are available) |

## How it works (the algorithms)

### 1. Question generators instead of a fixed question bank
Every lesson is a set of **question templates**. A template is one idea (for example,
"solve an absolute value inequality"). Each time a quiz starts, the template picks fresh random numbers,
builds the question, computes the correct answer **with code**, and builds three wrong options from
common student mistakes (sign errors, flipping an inequality, mixing up "and" with "or").
The answer is calculated, not typed by hand, so it cannot be mistyped.

### 2. Plausible wrong options
Wrong options are not random numbers. Each one comes from a real mistake. For example, for
`|2x - 9| >= 9` one wrong option is the answer with the signs of the endpoints swapped.
Because of this, the mistake review can explain *why* an option is wrong.

### 3. No repeated questions
Every generated question gets a short fingerprint (a hash of its text, its correct answer and its figure).
The site remembers the fingerprints of your previous attempts and avoids them.
It also prefers templates you did not see in your last attempt, so retakes test different ideas,
not just different numbers.

### 4. Graphs are drawn by code
Number lines, inequality regions, absolute value graphs, and feasible regions are drawn as SVG
by a small geometry engine. It clips half-planes to compute the shaded region, finds the vertices of
a region by intersecting boundary lines, and tests points against each inequality.
The picture and the answer come from the same data, so they always agree.

### 5. Automatic accuracy testing
Before a lesson is published, a test script generates thousands of questions per template and checks that:
- there are exactly 4 options, all different, and exactly one is correct;
- the correct answer matches an **independent** calculation. For example, linear programming answers are
  checked by scanning every integer point inside the region;
- no question contains broken math formatting (like `+ -3` or `1x`);
- repeated attempts never repeat a question.

So far the test has generated about 177,000 questions from 59 templates with 0 errors.
Automatic tests do not replace a teacher's review, so teacher feedback is welcome.

### 6. Mastery levels
For each lesson the site looks at your best score from your last two attempts:
5/5 = Mastered, 4/5 = Proficient, 3/5 = Learning, 2/5 or less = Needs practice.
The home page suggests the next lesson to do, or the next one to strengthen.

### 7. Chapter tests and the final exam
A chapter test takes 2 questions from each lesson of the chapter and shuffles them.
The final exam splits its 40 questions evenly across the available chapters, then across each
chapter's lessons. After the exam you see your score per lesson, with a link to practice the weak ones.

### 8. Saving progress
If a database is connected, each finished quiz is saved to your account
(score, time, and which question types you answered correctly).
Each student can only see their own results.
Without a database, the site still works and keeps progress on the device.
An unfinished quiz is saved automatically, so refreshing the page does not lose it.

## Tech

Plain HTML, CSS and JavaScript (no frameworks, no build step), KaTeX for math, and Supabase for accounts
and storage. It runs by opening `index.html`, and it can be hosted for free on any static host.

## Roadmap

- [ ] Chapters 2, 3 and 4 of Grade 11
- [ ] Grade 10 (first secondary)
- [ ] Grade 12 (third secondary)
- [ ] Hints during a quiz
- [ ] Teacher dashboard to see class results

## Feedback

Found a wrong answer or an unclear solution? Please tell me. Every report makes the site better for everyone.
Contact: [add your email or username here]

## Disclaimer

This is an independent student project. It is not affiliated with or endorsed by the Ministry of Education
or any textbook publisher. All questions are original and generated by code, not copied from any book.

Built by **Ramzi Ishaq**. Developed with the help of Claude (an AI assistant by Anthropic).