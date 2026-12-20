# Grade-based advising: 8 demo questions and how to test them

The advisor answers personal "what should I take" questions from a student's
grades and next semester's open courses. All student records and courses are
fictional demo data (`aast-ai-agent-main/backend/config/advising/`).

## Demo students

Course names match the College of AI knowledge graph (Machine Learning is IN221,
Deep Learning is IN311), so advising answers agree with the graph answers.

| ID | Name | Profile |
|---|---|---|
| 231000101 | Omar Adel | Intelligent Systems, GPA 2.3, **D in Machine Learning**, C- in Linear Algebra. Used by default for guests. |
| 231000102 | Mariam Hassan | Intelligent Systems, GPA 3.73, A in Machine Learning, A- in Image Processing. Strong student. |
| 231000103 | Youssef Samir | Data Science, GPA 1.33, F in Probability and Statistics, D in Data Structures. Academic warning, max 12 credits. |

## Test steps, from the very beginning (Windows PC)

1. **Stop the running stack** if it is up: double-click `stop_full_project.bat`
   in the project folder (or run `docker compose down` there).
2. **Open a terminal in the project folder.** In File Explorer open
   `Desktop\Grad Pro`, click the address bar, type `powershell`, press Enter.
3. **Get the advising branch:**
   ```powershell
   git status                       # should say "nothing to commit"; if not, run: git stash
   git fetch origin
   git checkout claude/project-thread-94e5ys
   git pull
   ```
   (After the PR is merged, use `git checkout integration/latest-project-baseline` and `git pull` instead.)
   Your private data files (.env, Neo4j dump, RAG corpus) are not touched by git.
4. **Quick check without the stack** (takes 2 seconds, needs Node.js only):
   ```powershell
   cd aast-ai-agent-main\backend
   npm install
   npm run test:advising
   cd ..\..
   ```
   You should see `studentAdvising.test.js passed` and
   `advisingDemoQuestions.test.js passed 8 demo questions`.
5. **Start the stack the way you normally do.** Either:
   - double-click `start_full_project.bat`, or
   - with Docker: `docker compose up -d --build` (the `--build` matters: it rebuilds the backend with the new code).
   Wait until the launcher prints `Frontend: http://127.0.0.1:5173`, or until
   `http://127.0.0.1:8004/health` opens in the browser.
6. **Open the app:** go to `http://127.0.0.1:5173` and click
   **Prospective Student Chat** (guest mode).
7. **Click New Chat**, then ask the 8 questions below **in order, in the same chat**.
   Each answer should appear almost instantly (no LLM is used) and contain the
   expected line.
8. **When finished, go back to the conference build:**
   ```powershell
   git checkout iccta-2026-demo
   docker compose up -d --build     # only if you use Docker
   ```

## The 8 questions (three short conversations)

Click **New Chat** before each conversation. Inside a conversation the advisor
remembers the student and understands follow-ups like "what about database systems?".

**Conversation 1: a worried student (guest, uses Omar's record)**

| # | Ask | Expected answer (key line) |
|---|---|---|
| 1 | I got a D in machine learning last term and honestly I'm worried. Is it a bad idea to register deep learning next semester? | **Deep Learning: Not recommended.** Machine Learning is D (needs B-) and GPA 2.3 is under 2.5. Take instead: retake Machine Learning, Software Engineering, Database Systems Design. |
| 2 | ok so what do you think I should register instead? | **Suggested plan** (15 of 18 credits): retake Machine Learning, Software Engineering, Database Systems Design, Computing Algorithms, Fundamentals of Data Science (careful). "If you get a B in the Machine Learning retake, your GPA goes from 2.3 to about 2.48." |
| 3 | do I need to retake machine learning? | **Yes, retake Machine Learning.** A B lifts the GPA to about 2.48 and unlocks Deep Learning, NLP and Computer Vision. |
| 4 | how many credit hours can I register next semester? | **Up to 18 credit hours** (regular load, GPA between 2.0 and 3.0), with a plan that fits. |

**Conversation 2: a strong student**

| # | Ask | Expected answer (key line) |
|---|---|---|
| 5 | Hi, my ID is 231000102. I did well in ML, am I ready for deep learning and computer vision together? | **Deep Learning: Recommended. Computer Vision: Recommended.** 6 credits, well within the 21-credit limit. |
| 6 | I'm thinking of taking natural language processing too, is that too much for me? | **Natural Language Processing: Recommended** (A in Machine Learning). |

**Conversation 3: a student on academic warning**

| # | Ask | Expected answer (key line) |
|---|---|---|
| 7 | My ID is 231000103, I failed statistics and my GPA dropped a lot. What should I focus on next semester? | 12-credit limit (academic warning). Retake Data Structures and Probability and Statistics, plus Fundamentals of AI (careful). A B in Statistics lifts the GPA from 1.33 to about 1.76. |
| 8 | what about database systems? | **Database Systems Design: Not recommended.** Data Structures is D and it needs C. |

The talking point: the same Deep Learning question gets opposite answers for two
students, and every answer names the exact grade or rule behind it.

## If something looks wrong

- **The answer is a normal knowledge-graph or "insufficient evidence" reply
  instead of advice:** the backend is still running the old code. Rebuild it
  (`docker compose up -d --build backend`) or restart the launcher.
- **It says "You are not linked to a student record":** expected in guest
  mode; it is using Omar's demo record.
- **To turn the feature off** for a run: set `ADVISING_ENABLED=false` in the
  backend environment and restart the backend.
- **Direct API check** (PowerShell, stack running):
  ```powershell
  $t = (Invoke-RestMethod -Method Post http://127.0.0.1:8004/api/auth/guest).token
  $h = @{ Authorization = "Bearer $t" }
  Invoke-RestMethod -Headers $h "http://127.0.0.1:8004/api/advising/students/231000101/advice?course=deep%20learning" | Select-Object -ExpandProperty answer
  ```
