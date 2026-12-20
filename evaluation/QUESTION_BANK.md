# AAST advisor demo question bank

103 questions, 7 to 25 per part. The first 80 passed twice on your PC at commit 7ee26c0; in round 3 (commit 6b4c848 plus the 21-entry FAQ file, 20 Dec 2026) all 103 were run twice and 102 passed both times (RAG-12 failed once, then passed 22 retries). Answers were read by hand, not only keyword-checked.

Questions with the same chat label must be asked **in order in one chat**; click **New Chat** before each new label. Questions without a label can be asked anywhere, but a new chat is safest.

| Part | Questions |
|---|---|
| Knowledge graph only | 16 |
| RAG (documents) only | 10 |
| Hybrid (graph + documents) | 7 |
| Decision system | 14 |
| Career | 7 |
| Decision + career (in one chat) | 7 |
| FAQ | 25 |
| Grade-based advising | 8 |
| Conversation and follow-ups | 9 |

## Knowledge graph only

| ID | Chat | Ask exactly | The answer must contain |
|---|---|---|---|
| KG-01 |  | Which bachelor's programs does the College of Artificial Intelligence offer at El Alamein? | Intelligent Systems; Data Science |
| KG-02 |  | Compare Intelligent Systems and Data Science. | Machine Learning; Data Mining |
| KG-03 |  | What career roles can the Intelligent Systems program lead to? | AI Engineer; Machine Learning Engineer |
| KG-04 |  | What career roles can the Data Science program lead to? | Data Scientist; Data Analyst |
| KG-05 |  | Which program includes Machine Learning, and what are its course code and credits? | Intelligent Systems; IN221; 3 |
| KG-06 |  | What must a student complete before taking IN221 Machine Learning? | Fundamentals of AI; Linear Algebra |
| KG-07 |  | Which course is recommended after Natural Language Processing? | Cognitive Computing |
| KG-08 |  | Is Computer Vision recommended after Machine Learning? | Computer Vision; Machine Learning |
| KG-09 |  | Who teaches Natural Language Processing? | Hany Hanafy |
| KG-10 |  | What courses does Hany Hanafy Mahmoud Said teach? | Natural Language Processing; Cognitive Computing |
| KG-11 |  | Who is the Head of the Quality Unit at the College of Artificial Intelligence? | Hany Hanafy |
| KG-12 |  | Who is the dean of the College of Artificial Intelligence? | Ali Ali Mohamed Fahmy |
| KG-14 |  | Which career role is Natural Language Processing aligned with? | NLP Engineer |
| KG-15 |  | What is the prerequisite for Deep Learning? | Machine Learning |
| KG-16 |  | What is the prerequisite for Computer Vision? | Image Processing |
| KG-17 |  | Which career role is Cognitive Computing aligned with? | Cognitive AI Engineer |

## RAG (documents) only

_RAG-01 is answered on the hybrid route. RAG-11 is correct but has a few stray sentence fragments._

| ID | Chat | Ask exactly | The answer must contain |
|---|---|---|---|
| RAG-01 |  | What are the merit scholarship eligibility criteria? | GPA of at least 3.4; at least 15 students; without interruption |
| RAG-02 |  | Who issues the official academic calendar? | issued annually by the Academy President |
| RAG-11 |  | How is the GPA calculated? | scale of 0.0 to 4.0; dividing total points achieved by total registered hours |
| RAG-12 |  | When must an Incomplete grade be resolved? | first week of the following semester |
| RAG-13 |  | What is the maximum grade for a repeated failed course? | 3.00 |
| RAG-14 |  | How many marks do I need to pass a course? | at least 50 |
| RAG-15 |  | How many credit hours are required for the MSc in Artificial Intelligence? | 36 credit hours |
| RAG-16 |  | What is the minimum GPA for admission to the MSc program? | 2.40 |
| RAG-17 |  | When are MSc application deadlines? | early September; early February |
| RAG-18 |  | Does the scholarship cover the summer semester? | does not apply to the summer semester |

## Hybrid (graph + documents)

_HYB-11 to HYB-14 are the strongest. HYB-15/16 leave out two of the transfer rules (C grade, one semester completed); HYB-17 gives only part of the scholarship criteria._

| ID | Chat | Ask exactly | The answer must contain |
|---|---|---|---|
| HYB-11 |  | Who is the dean, and when does probation occur? | Ali Ali Mohamed Fahmy; GPA falls below 2.0 |
| HYB-12 |  | Who is the dean, and how many credit hours are required for the MSc in Artificial Intelligence? | Ali Ali Mohamed Fahmy; 36 credit hours |
| HYB-13 |  | Who is the vice dean, and what is the minimum GPA for admission to the MSc program? | Ahmed Abdelkhalik; 2.40 |
| HYB-14 |  | Who is the dean, and does the scholarship cover the summer semester? | Ali Ali Mohamed Fahmy; does not apply to the summer semester |
| HYB-15 |  | What are the prerequisites for Machine Learning and the transfer policy? | Fundamentals of AI; Linear Algebra; provided the university is accredited |
| HYB-16 |  | What are the prerequisites for Deep Learning and what are the transfer rules from another university? | Machine Learning is a prerequisite for Deep Learning; provided the university is accredited |
| HYB-17 |  | What are the prerequisites for Computer Vision and the scholarship eligibility criteria? | Image Processing & Pattern Recognition is a prerequisite; GPA of at least 3.4 |

## Decision system

_Without interests every full profile gets Business Management and Logistics (synthetic decision data). Since 6b4c848 interests in the same message reach the decision engine (DEC-21 to DEC-24). Budgets are USD per semester (fees 2500/4500/6000). Questions in the same chat group must be asked in order._

| ID | Chat | Ask exactly | The answer must contain |
|---|---|---|---|
| DEC-02 |  | Which major should I choose? | high school percentage and budget |
| DEC-11 |  | My high school percentage is 80 and my budget is 40000. What major do you recommend? | Recommended Major: Business Management and Logistics; fits the stated budget |
| DEC-12 |  | I finished thanaweya amma with 92% and my family can pay 60000. Which major should I choose? | Recommended Major: Business Management and Logistics; fits the stated budget |
| DEC-13 |  | I have 85% and a budget of 1000, which major should I choose? | Recommended Major: Business Management and Logistics; above the stated budget |
| DEC-14 |  | I have a budget of 35000, which major is best for me? | tell me your high school percentage. |
| DEC-15 | dec-b | I have 90%, which major should I choose? | tell me your budget. |
| DEC-16 | dec-b | My budget is 70000, which major do you recommend? | Recommended Major:; fits the stated budget |
| DEC-17 | dec-b | Why did you recommend that major? | Employment outlook is strong; fits the stated budget |
| DEC-21 |  | I have 92% and a budget of 6000, I love AI and programming. Which major should I choose? | Recommended Major: Artificial Intelligence; Matched interests; fits the stated budget |
| DEC-22 |  | I have 92% and a budget of 6000, I like business and logistics. Which major should I choose? | Recommended Major: Business Management and Logistics; Matched interests |
| DEC-23 |  | I have 85% and a budget of 7000, I like engineering and electronics. Which major should I choose? | Recommended Major: Engineering Systems; Matched interests |
| DEC-24 |  | I have 92% and a budget of 3000, I love AI and programming. Which major should I choose? | Recommended Major: Artificial Intelligence; above the stated budget |
| DEC-25 | dec-c | Which major should I choose? | high school percentage and budget |
| DEC-26 | dec-c | 88% and my budget is 45000 | Recommended Major:; fits the stated budget |

## Career

_These are answered by the knowledge graph (career roles per program/course). The separate career-roadmap engine does not produce an answer today, see the notes below._

| ID | Chat | Ask exactly | The answer must contain |
|---|---|---|---|
| CAR-21 |  | What jobs can the Intelligent Systems program lead to? | Research Engineer; Machine Learning Engineer; AI Engineer; Robotics Engineer |
| CAR-22 |  | I like working with data, what jobs can the Data Science program lead to? | Data Analyst; Data Scientist; Business Intelligence Engineer; Big Data Engineer |
| CAR-23 |  | Can the Intelligent Systems program lead to a robotics engineer job? | Robotics Engineer |
| CAR-24 |  | What career does the Data Science program prepare me for? | Data Analyst; Data Scientist; Business Intelligence Engineer; Big Data Engineer |
| CAR-25 |  | What is the difference in career roles between Intelligent Systems and Data Science? | Research Engineer; Machine Learning Engineer; AI Engineer; Robotics Engineer; Data Analyst; Data Scientist; Business Intelligence Engineer; Big Data Engineer |
| CAR-26 |  | Which career role is Natural Language Processing aligned with? | NLP Engineer |
| CAR-27 |  | Which career role is Cognitive Computing aligned with? | Cognitive AI Engineer |

## Decision + career (in one chat)

_Two chats. Ask each group in order after clicking New Chat._

| ID | Chat | Ask exactly | The answer must contain |
|---|---|---|---|
| DC-11 | dc-c | Which major should I choose? | high school percentage and budget |
| DC-12 | dc-c | I have 88% and a budget of 45000, so which major should I choose? | Recommended Major:; fits the stated budget |
| DC-13 | dc-c | What careers can the Intelligent Systems program lead to? | Research Engineer; Machine Learning Engineer; AI Engineer; Robotics Engineer |
| DC-14 | dc-c | What careers can the Data Science program lead to? | Data Analyst; Data Scientist; Business Intelligence Engineer; Big Data Engineer |
| DC-15 | dc-d | I have 78% with a 40000 budget, help me decide which major to choose | Recommended Major:; fits the stated budget |
| DC-16 | dc-d | What is the difference in career roles between Intelligent Systems and Data Science? | Research Engineer; Machine Learning Engineer; AI Engineer; Robotics Engineer; Data Analyst; Data Scientist; Business Intelligence Engineer; Big Data Engineer |
| DC-17 | dc-d | Which career role is Natural Language Processing aligned with? | NLP Engineer |

## FAQ

_FAQ-11 to FAQ-18 use the original 4 entries. FAQ-21 to FAQ-37 need the 21-entry faq.json (gitignored, installed on your PC on 20 Dec 2026; copy faq-21-entries.json from the Desktop to use it elsewhere)._

| ID | Chat | Ask exactly | The answer must contain |
|---|---|---|---|
| FAQ-11 |  | How do I register for courses? | student portal during the registration period |
| FAQ-12 |  | Hey, how to register for next term's subjects? | student portal during the registration period |
| FAQ-13 |  | Where can I see my timetable? | AAST portal under Student Services |
| FAQ-14 |  | I can't find my class schedule, where is it? | AAST portal under Student Services |
| FAQ-15 |  | What are the graduation requirements? | required credits; graduation project |
| FAQ-16 |  | What do I need to graduate? | required credits; graduation project |
| FAQ-17 |  | What is AI major? | artificial intelligence, machine learning, and data science |
| FAQ-18 |  | Tell me about the AI major | artificial intelligence, machine learning, and data science |
| FAQ-21 |  | When does the summer semester start? | June/July; 5 weeks |
| FAQ-22 |  | When do the Fall and Spring semesters start? | Fall starts in September; Spring starts in February |
| FAQ-23 |  | How many credit hours is a full load? | 12 credit hours (low load); 18 credit hours (full load) |
| FAQ-24 |  | What happens if I miss too many classes? | Forced withdrawal; absence limits |
| FAQ-25 |  | Do I have an academic advisor? | Each student is assigned an academic advisor |
| FAQ-26 |  | Is there an orientation for new students? | orientation program |
| FAQ-27 |  | How can I join the college after high school? | Math or Science section; AASTMT admission exams |
| FAQ-28 |  | How long is the bachelor's program? | 4 years, divided into 8 academic semesters |
| FAQ-29 |  | How long does the MSc take? | 2 to 5 years; 60-70% face-to-face |
| FAQ-30 |  | Who should I contact about the MSc? | Vice Dean for Postgraduate Studies; +201093231831 |
| FAQ-31 |  | Who reviews behavioral or ethical offenses? | Student Affairs Committee |
| FAQ-32 |  | Can I get a double degree from UCLan? | one from UCLan and one from the College of Artificial Intelligence |
| FAQ-33 |  | What labs does the college have? | Robotics Lab; Virtual Reality Lab; IoT Lab |
| FAQ-34 |  | Is the college accredited? | Supreme Council of Universities; Arab Network for Quality Assurance |
| FAQ-35 |  | What happens if I fail a course? | repeat the failed course; 3.00 |
| FAQ-36 |  | Can I change my major later? | Admission and Registration Deanery |
| FAQ-37 |  | Can I get a refund if I drop an MSc course? | within the first 3 weeks |

## Grade-based advising

_Three chats: adv-a (guest, Omar), adv-b (Mariam), adv-c (Youssef). Ask in order._

| ID | Chat | Ask exactly | The answer must contain |
|---|---|---|---|
| ADV-01 | adv-a | I got a D in machine learning last term and honestly I'm worried. Is it a bad idea to register deep learning next semester? | Deep Learning for Spring 2027: Not recommended; Machine Learning is D |
| ADV-02 | adv-a | ok so what do you think I should register instead? | Suggested plan for Spring 2027; Software Engineering |
| ADV-03 | adv-a | do I need to retake machine learning? | Yes, retake Machine Learning; 2.48 |
| ADV-04 | adv-a | how many credit hours can I register next semester? | up to 18 credit hours |
| ADV-05 | adv-b | Hi, my ID is 231000102. I did well in ML, am I ready for deep learning and computer vision together? | Deep Learning: Recommended; Computer Vision: Recommended |
| ADV-06 | adv-b | I'm thinking of taking natural language processing too, is that too much for me? | Natural Language Processing for Spring 2027: Recommended |
| ADV-07 | adv-c | My ID is 231000103, I failed statistics and my GPA dropped a lot. What should I focus on next semester? | academic warning; Probability and Statistics |
| ADV-08 | adv-c | what about database systems? | Database Systems Design for Spring 2027: Not recommended |

## Conversation and follow-ups

_CONV-00 is a standalone opener. CONV-01 to CONV-08 are one chat, asked in order._

| ID | Chat | Ask exactly | The answer must contain |
|---|---|---|---|
| CONV-00 |  | Hello! What can you help me with? | Intelligent Systems; advis |
| CONV-01 | conv-a | Which bachelor's programs does the College of Artificial Intelligence offer at El Alamein? | Intelligent Systems; Data Science |
| CONV-02 | conv-a | What careers can the first one lead to? | Intelligent Systems; AI Engineer |
| CONV-03 | conv-a | And the second? | Data Science; Data Scientist |
| CONV-04 | conv-a | Which of those programs includes Machine Learning? | Intelligent Systems; Machine Learning |
| CONV-05 | conv-a | What must a student complete before taking it? | Fundamentals of AI; Linear Algebra |
| CONV-06 | conv-a | Who teaches Natural Language Processing? | Hany Hanafy |
| CONV-07 | conv-a | Does he hold another role at the college? | Quality Unit |
| CONV-08 | conv-a | Summarize the advice you gave me in three concise bullets. |  |

## Known limits (do not demo these)

- **Career roadmap engine:** the career engine only displays a career_roadmap saved earlier in the chat, and nothing creates one (the Decision API returns major, score, reasons and fees only). "How do I become a Machine Learning Engineer?" answers "Insufficient verified academic evidence". Career questions above use the graph instead.
- **Interests:** they count only when they are in the message that reaches the decision engine. Dislikes count as likes ("I don't like business" still recommends business), and changing your mind ("Actually I prefer business") keeps the old pick. There is no memory across chats; each chat starts empty.
- **Numbers-only reply:** works after the advisor asks ("88% and my budget is 45000", "90 percent, 70k"), but "I got 92% and my budget is 5000. I love AI and programming." goes to the graph because "programming" contains "program".
- **Budget has no currency:** decision fees are USD per semester, the chat compares any number directly. Use amounts like 6000.
- **Vice dean alone** returns the dean (works inside HYB-13). Several other hybrid pairs drop one half.
- **Warm up first:** the first RAG answer after a restart took 9 to 22 seconds; the second under 1 second.

## How to run it yourself

1. Start the stack (`node scripts/conference-stack.mjs`). On your PC the app is at http://127.0.0.1:15173.
2. From the repo root: `node evaluation/question-bank/run-question-bank.mjs --base-url http://127.0.0.1:15173 --runs 2 --timeout-ms 90000`
3. Read `evaluation/question-bank/results.md` (pass/fail per question with the full answer).
