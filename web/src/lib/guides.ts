// Free study guides for students, published at /guides/. Each one targets a question students search for,
// answers it in plain English, and links to the matching course, lesson, practice questions and mock test.
// Inline links use [text](/path/). Keep `seo` under 52 characters (the layout adds " | Anzeyl") and
// `description` under 155.

export interface GuideSection { h: string; p?: string[]; list?: string[]; ordered?: boolean; after?: string[] }
export interface Guide {
  slug: string;
  title: string;
  seo: string;
  description: string;
  course: string | null;
  minutes: number;
  published: string;
  updated: string;
  intro: string[];
  takeaways: string[];
  sections: GuideSection[];
  faq: [string, string][];
}

const D = "2026-12-21";

export const guides: Guide[] = [
  {
    slug: "learn-machine-learning-from-scratch",
    title: "How to learn machine learning from scratch",
    seo: "How to Learn Machine Learning from Scratch",
    description: "A step-by-step plan to learn machine learning from zero: the Python, maths and projects you need, in the right order, with free practice.",
    course: "ai-machine-learning",
    minutes: 8,
    published: D, updated: D,
    intro: [
      "Most people who try to learn machine learning stall in the same place: they spend months on theory and never build anything. The fix is to learn in the order you will use things, and to build a small working model as early as week three.",
      "This guide gives you that order. You don't need a maths degree or a powerful laptop. You need about an hour a day, a free notebook tool like Google Colab, and the patience to finish one project before starting the next.",
    ],
    takeaways: [
      "Learn Python and data handling before algorithms. Most real ML work is cleaning data.",
      "You only need school-level maths to start: averages, percentages, graphs and a little probability.",
      "Build one complete project end to end before you study deep learning.",
      "Judge a model on data it has never seen, never on the data it learned from.",
    ],
    sections: [
      {
        h: "Step 1: Get comfortable with Python",
        p: ["Machine learning code is mostly ordinary Python: loading files, looping over rows and calling library functions. Before touching a model, make sure you can do these without looking anything up:"],
        list: ["Variables, lists, dictionaries and loops", "Writing small functions", "Reading a CSV file with pandas and looking at the first rows", "Filtering rows and computing an average for a column"],
        after: ["Two to three weeks of daily practice is enough for this. If you can answer a question like \"what is the average sale per city?\" from a spreadsheet in pandas, you are ready to move on."],
      },
      {
        h: "Step 2: Learn to look at data",
        p: [
          "A model is only as good as the data you feed it. Spend a week just exploring datasets: count missing values, plot a few columns, and look for rows that don't make sense, like an age of 300 or a price of zero.",
          "Our free lesson [Data comes first](/study-materials/ai-machine-learning/data-first/) walks through this with examples. The habit you're building is to ask \"is this data telling the truth?\" before you trust any result.",
        ],
      },
      {
        h: "Step 3: Understand what a model actually does",
        p: [
          "A machine learning model is a function that learns a pattern from examples. Show it thousands of past house sales with their size, area and price, and it learns to estimate the price of a house it hasn't seen.",
          "There are two kinds of problem to know first. Regression predicts a number, like a price. Classification predicts a category, like spam or not spam. Read [What machine learning really is](/study-materials/ai-machine-learning/what-is-ml/) for a plain-English explanation with no formulas.",
        ],
      },
      {
        h: "Step 4: Train your first model",
        p: ["Use scikit-learn, the standard beginner library. A first model takes about ten lines of code. The important part is the process, which is the same for every project:"],
        list: [
          "Split your data into a training set and a test set, usually 80% and 20%.",
          "Train a simple model, such as linear regression or a decision tree, on the training set.",
          "Measure how well it does on the test set only.",
          "Change one thing at a time and measure again.",
        ],
        ordered: true,
        after: ["The lesson [Your first model](/study-materials/ai-machine-learning/first-model/) shows this step by step."],
      },
      {
        h: "Step 5: Add the maths you now need",
        p: ["Once you have trained a few models, the maths makes far more sense because you've seen what it describes. Learn these in this order: mean and spread (standard deviation), correlation, basic probability, and what a gradient is. Linear algebra can wait until you start neural networks."],
      },
      {
        h: "Step 6: Build one project you can explain",
        p: [
          "Pick a small, real problem: predicting which customers might stop buying, sorting support emails into categories, or forecasting next week's sales from past sales. Use a public dataset from Kaggle or the Indian government's open data portal.",
          "Write a one-page summary of what you tried, what worked, and what you'd do next. Interviewers ask about this far more than about algorithms, and being able to explain your choices is what gets you hired.",
        ],
      },
      {
        h: "Common mistakes to avoid",
        list: [
          "Testing on the training data. Your model will look brilliant and fail on anything new.",
          "Jumping to deep learning first. Start with simple models; they are often good enough and much easier to debug.",
          "Collecting certificates instead of projects. One finished project beats five half-watched courses.",
          "Ignoring the business question. Accuracy means nothing if the model doesn't help someone make a decision.",
        ],
      },
    ],
    faq: [
      ["Can I learn machine learning without a computer science degree?", "Yes. You need Python, school-level maths and steady practice. Many working ML engineers came from commerce, mechanical or science backgrounds and learned by building projects."],
      ["How long does it take to learn machine learning?", "With an hour a day, most beginners can train and explain a simple model in about three months. Getting job-ready usually takes six months to a year of projects and practice."],
      ["Do I need a powerful laptop for machine learning?", "No. Free tools like Google Colab run your code in the cloud, so an ordinary laptop with a browser is enough for learning and small projects."],
    ],
  },
  {
    slug: "python-for-machine-learning",
    title: "Python for machine learning: what beginners actually need",
    seo: "Python for Machine Learning: What You Need",
    description: "The Python you actually need for machine learning: core syntax, pandas, NumPy and scikit-learn, with what to skip and a simple practice plan.",
    course: "ai-machine-learning",
    minutes: 6,
    published: D, updated: D,
    intro: [
      "Python is the language of machine learning, but you don't need all of it. Beginners often spend weeks on features like classes, decorators and generators that they won't use for months.",
      "Here is the short list that covers almost everything you'll do in your first ML projects, plus what you can safely skip for now.",
    ],
    takeaways: [
      "Core Python: variables, lists, dictionaries, loops, functions and f-strings.",
      "Three libraries do most of the work: pandas, NumPy and scikit-learn.",
      "Practise on real CSV files, not toy exercises.",
    ],
    sections: [
      {
        h: "The core Python you need",
        list: [
          "Variables and types: numbers, strings, booleans",
          "Lists and dictionaries, and how to loop over them",
          "if/else conditions",
          "Functions with parameters and return values",
          "f-strings for printing results clearly",
          "Reading error messages and fixing them",
        ],
        after: ["That last one matters most. Learning to read a traceback, find the line that failed and search the exact error message will save you more time than any other skill."],
      },
      {
        h: "pandas: working with tables",
        p: ["pandas lets you load a spreadsheet or CSV file into a table called a DataFrame and work with it in a few lines. Learn to load a file, look at the first rows, select columns, filter rows, fill or drop missing values, group by a column and compute totals or averages. These cover most data preparation."],
      },
      {
        h: "NumPy: fast numbers",
        p: ["NumPy handles arrays of numbers quickly. You'll use it mostly through pandas and scikit-learn, so you only need the basics: creating arrays, their shape, and simple maths across a whole array at once."],
      },
      {
        h: "scikit-learn: models in a few lines",
        p: ["scikit-learn gives every model the same simple pattern: create the model, call fit() with training data, then call predict() on new data. Learn train_test_split, one regression model, one classification model and a couple of scoring functions. That is enough for your first several projects."],
      },
      {
        h: "What you can skip for now",
        list: ["Writing your own classes", "Decorators, generators and async code", "Advanced string formatting and regular expressions", "Building web apps around your model"],
        after: ["All of these are useful later. None of them stop you from training your first model."],
      },
      {
        h: "A two-week practice plan",
        list: [
          "Days 1 to 5: one short Python exercise a day on lists, dictionaries, loops and functions.",
          "Days 6 to 10: download a public CSV file and answer five questions about it with pandas.",
          "Days 11 to 14: train one scikit-learn model on that same data and measure it on a test set.",
        ],
        ordered: true,
        after: ["Then check your understanding with the free [AI and machine learning practice questions](/practice/ai-machine-learning/)."],
      },
    ],
    faq: [
      ["Is Python enough for machine learning?", "Python plus its libraries (pandas, NumPy, scikit-learn, and later PyTorch or TensorFlow) covers almost all machine learning work. You'll also want basic SQL to pull data from databases."],
      ["Should I learn Python 2 or Python 3?", "Python 3. Python 2 stopped receiving updates in 2020 and no new projects use it."],
    ],
  },
  {
    slug: "full-stack-developer-roadmap",
    title: "Full stack developer roadmap for beginners",
    seo: "Full Stack Developer Roadmap for Beginners",
    description: "A clear full stack developer roadmap: HTML, CSS, JavaScript, a front-end framework, APIs, databases and deployment, in the order to learn them.",
    course: "full-stack-web-development",
    minutes: 7,
    published: D, updated: D,
    intro: [
      "A full stack developer builds both halves of a web app: the front end people see in the browser and the back end that stores data and runs the logic. It sounds like a lot, and it is, which is why the order you learn things in matters.",
      "This roadmap follows the path of a real project: build a page, make it interactive, connect it to a server and a database, then put it online.",
    ],
    takeaways: [
      "Start with HTML, CSS and JavaScript. Every framework is built on them.",
      "Learn one front-end framework and one back-end language well, not five of each.",
      "Treat security and deployment as core skills, not extras.",
      "Finish and deploy small projects; a live link is your best CV.",
    ],
    sections: [
      {
        h: "1. How the web works",
        p: ["Before any code, understand what happens when you type a web address: the browser asks a server for a page, the server sends back HTML, and the browser draws it. Our free lesson [How the web works](/study-materials/full-stack-web-development/how-the-web-works/) explains requests, responses and status codes in plain English."],
      },
      {
        h: "2. HTML and CSS",
        p: ["HTML gives a page its structure: headings, paragraphs, links, forms. CSS controls how it looks: colours, spacing and layout. Learn flexbox and grid for layout, and make every page work on a phone screen first. Build three static pages, such as a profile, a menu for a local restaurant and a simple product page."],
      },
      {
        h: "3. JavaScript",
        p: ["JavaScript makes pages interactive. Focus on variables, functions, arrays, objects, events (like a button click), and fetch() for loading data from a server. Then learn async/await, because almost everything on the web waits for something."],
      },
      {
        h: "4. One front-end framework",
        p: ["React is the most widely used, so it gives you the most job options. Learn components, props, state and how to load data. Resist the urge to also learn Vue, Angular and Svelte; the ideas carry over once you know one well."],
      },
      {
        h: "5. The back end: APIs and databases",
        p: [
          "Pick one back-end language. Node.js lets you keep using JavaScript; Python with Django or FastAPI is also a strong choice. Learn to build an API with a few routes that create, read, update and delete records.",
          "Then add a database. Start with SQL (PostgreSQL or MySQL): tables, keys, and SELECT, INSERT, UPDATE and DELETE queries.",
        ],
      },
      {
        h: "6. Security basics",
        p: ["Every form on the internet gets attacked eventually. Learn to validate input on the server, hash passwords, and avoid SQL injection by using parameterised queries. The lesson [Never trust user input](/study-materials/full-stack-web-development/never-trust-input/) covers the essentials."],
      },
      {
        h: "7. Deploy it",
        p: ["A project that only runs on your laptop doesn't count for much. Learn Git and GitHub, environment variables for secrets, and how to deploy to a hosting service. Read [Shipping to production](/study-materials/full-stack-web-development/shipping/) for a checklist."],
      },
      {
        h: "Projects to build along the way",
        list: [
          "A to-do app with user accounts",
          "A booking form for a local business that emails the owner",
          "A small online store with a cart and an admin page",
        ],
        after: ["Each one uses the full stack, and each is the kind of thing real clients ask for."],
      },
    ],
    faq: [
      ["How long does it take to become a full stack developer?", "With steady daily practice, most beginners can build and deploy a simple full stack app in four to six months. Being job-ready usually takes a few finished projects and some time reading other people's code."],
      ["Which is better for beginners, front end or back end?", "Start with the front end. You see results immediately, which keeps you motivated, and you need it to test your back end anyway."],
    ],
  },
  {
    slug: "sql-for-beginners",
    title: "SQL for beginners: the queries that cover most jobs",
    seo: "SQL for Beginners: Queries You Will Use",
    description: "Learn the SQL queries analysts and developers use every day: SELECT, WHERE, ORDER BY, GROUP BY and JOIN, with simple examples and practice tips.",
    course: "data-analytics",
    minutes: 7,
    published: D, updated: D,
    intro: [
      "SQL is how you ask a database a question. It's one of the most useful skills for data analysts, developers and even managers, and the core of it fits in a single afternoon of reading.",
      "This guide covers the handful of queries that make up most day-to-day work. The examples use a simple orders table with columns for order id, customer, city, amount and date.",
    ],
    takeaways: [
      "SELECT, WHERE, ORDER BY, GROUP BY and JOIN cover most real queries.",
      "Always start from the question, then write the query.",
      "Check row counts after every JOIN so you don't double-count.",
    ],
    sections: [
      {
        h: "SELECT: choose the columns",
        p: ["SELECT picks which columns you want and FROM says which table. SELECT customer, amount FROM orders returns two columns for every order. Avoid SELECT * in real work; naming columns makes queries faster and clearer."],
      },
      {
        h: "WHERE: filter the rows",
        p: ["WHERE keeps only the rows that match a condition. WHERE city = 'Bengaluru' AND amount > 1000 returns large orders from Bengaluru. Use IN for a list of values, BETWEEN for ranges and LIKE for text patterns."],
      },
      {
        h: "ORDER BY and LIMIT: sort and trim",
        p: ["ORDER BY amount DESC sorts the biggest orders first, and LIMIT 10 keeps the top ten. Together they answer questions like \"who are our ten biggest customers?\""],
      },
      {
        h: "GROUP BY: totals and averages",
        p: [
          "GROUP BY is where SQL becomes powerful. SELECT city, SUM(amount) FROM orders GROUP BY city gives total sales per city. Swap SUM for COUNT, AVG, MIN or MAX to answer different questions.",
          "To filter on a total, use HAVING, not WHERE. HAVING SUM(amount) > 50000 keeps only cities above that total.",
        ],
      },
      {
        h: "JOIN: combine tables",
        p: [
          "Real data is split across tables: customers in one, orders in another. JOIN connects them on a shared column, such as customer id. An INNER JOIN keeps only rows that match in both tables. A LEFT JOIN keeps every row from the first table, even when there's no match, which is how you find customers who have never ordered.",
          "After any JOIN, check the row count. If it suddenly doubled, you've joined on a column that isn't unique, and your totals will be wrong.",
        ],
      },
      {
        h: "How to practise",
        list: [
          "Write the question in plain English first: \"total sales per city this month\".",
          "Find the table and columns that hold the answer.",
          "Build the query one clause at a time, running it after each step.",
          "Check the result against something you know, like a total from a report.",
        ],
        ordered: true,
        after: ["Our lesson [SQL basics](/study-materials/data-analytics/sql-basics/) has worked examples, and the [data analytics practice questions](/practice/data-analytics/) test you with instant answers."],
      },
    ],
    faq: [
      ["Is SQL hard to learn?", "No. The core commands read almost like English, and most beginners can write useful queries within a week of practice. Joins and grouping take a little longer to feel natural."],
      ["Which database should I practise SQL on?", "Any of PostgreSQL, MySQL or SQLite. The basic queries are nearly identical across them. SQLite needs no setup, so it's the easiest place to start."],
      ["Do data analysts need SQL?", "Yes. Almost every data analyst job asks for SQL, because most company data lives in databases rather than spreadsheets."],
    ],
  },
  {
    slug: "how-to-become-a-data-analyst",
    title: "How to become a data analyst: skills, tools and a first project",
    seo: "How to Become a Data Analyst in India",
    description: "What a data analyst does, the skills to learn (Excel, SQL, a dashboard tool), how to build a portfolio project, and how to prepare for interviews.",
    course: "data-analytics",
    minutes: 7,
    published: D, updated: D,
    intro: [
      "A data analyst turns messy business data into clear answers: which products sell, where costs are rising, which customers are leaving. Nearly every kind of company needs this, from startups to hospitals to retail chains.",
      "The good news is that the core tools are learnable in a few months. Here's what to learn, in what order, and how to show employers you can do the job.",
    ],
    takeaways: [
      "Learn Excel, SQL and one dashboard tool. Python is a bonus, not a starting point.",
      "The real skill is asking the right business question.",
      "One portfolio project with a clear story beats many certificates.",
    ],
    sections: [
      {
        h: "What a data analyst actually does",
        p: ["A typical week: a manager asks why sales fell in one region, you pull the data with SQL, clean it in Excel or Python, find that one big customer stopped ordering, and present it in a dashboard or a short slide. The tools matter, but the job is answering the question clearly."],
      },
      {
        h: "Skill 1: Excel or Google Sheets",
        p: ["Spreadsheets are still everywhere. Learn sorting and filtering, formulas like SUMIFS, COUNTIFS and XLOOKUP, pivot tables, and basic charts. Pivot tables alone answer a surprising number of business questions."],
      },
      {
        h: "Skill 2: SQL",
        p: ["Company data lives in databases, and SQL is how you get it out. Focus on SELECT, WHERE, GROUP BY and JOIN. Our guide [SQL for beginners](/guides/sql-for-beginners/) covers these with examples."],
      },
      {
        h: "Skill 3: A dashboard tool",
        p: ["Learn one of Power BI, Tableau or Looker Studio (free). The goal is a dashboard a busy owner can read in ten seconds. The lesson [Dashboards people use](/study-materials/data-analytics/dashboards/) explains what makes one useful."],
      },
      {
        h: "Skill 4: Asking the right question",
        p: ["\"Show me the data\" isn't a question. \"Which products lost the most repeat customers this quarter?\" is. Practise turning vague requests into specific ones; it's the skill that separates good analysts. Start with the lesson [Ask the right question](/study-materials/data-analytics/ask-the-right-question/)."],
      },
      {
        h: "Build one portfolio project",
        list: [
          "Pick a public dataset that interests you: cricket stats, city air quality, or retail sales.",
          "Write three business questions it could answer.",
          "Clean the data and answer each question with SQL or a spreadsheet.",
          "Build a one-page dashboard and write a short summary of what you found and what you'd recommend.",
        ],
        ordered: true,
        after: ["Put it online and link it on your CV. In interviews, walk through your questions and decisions, not just the charts."],
      },
      {
        h: "Preparing for interviews",
        p: ["Expect a SQL test, an Excel task, and a case question like \"sales dropped 10% last month; how would you investigate?\" Many companies also include an aptitude round, so practise with our [placement preparation plan](/guides/campus-placement-preparation-plan/)."],
      },
    ],
    faq: [
      ["Can a non-IT graduate become a data analyst?", "Yes. Commerce, economics, science and engineering graduates all move into data analytics. Employers care that you can answer business questions with data, which you show through projects."],
      ["Do I need Python to become a data analyst?", "Not to start. Excel, SQL and a dashboard tool are enough for many entry-level roles. Python helps later for automation and bigger datasets."],
    ],
  },
  {
    slug: "quantitative-aptitude-shortcuts",
    title: "Quantitative aptitude shortcuts for placement tests",
    seo: "Quantitative Aptitude Shortcuts for Placements",
    description: "Fast methods for percentages, ratios, profit and loss, and time and work questions in campus placement aptitude tests, with worked examples.",
    course: "aptitude-placement-prep",
    minutes: 7,
    published: D, updated: D,
    intro: [
      "Placement aptitude tests are less about hard maths and more about speed. Most questions use school-level arithmetic; the challenge is answering 20 or 30 of them in as many minutes.",
      "These shortcuts cover the topics that come up most. Learn the method, then practise until you can apply it without writing much down.",
    ],
    takeaways: [
      "Turn percentages into fractions you already know.",
      "For time and work, think in units of work per day.",
      "Skip a question after 90 seconds and come back to it.",
    ],
    sections: [
      {
        h: "Percentages: use fractions",
        p: ["Memorise the common ones: 50% = 1/2, 25% = 1/4, 20% = 1/5, 12.5% = 1/8, 10% = 1/10. To find 37.5% of 640, think 3/8 of 640: 640 ÷ 8 = 80, times 3 = 240. No calculator needed. Our lesson [Percentages without a calculator](/study-materials/aptitude-placement-prep/percentages/) has more practice."],
      },
      {
        h: "Successive percentage changes",
        p: ["A rise of a% followed by a rise of b% is a total change of a + b + (a × b ÷ 100) percent. A 20% rise then a 10% rise is 20 + 10 + 2 = 32%. For a fall, use a negative number: a 20% rise then a 20% fall is 20 − 20 − 4 = −4%, a 4% fall overall."],
      },
      {
        h: "Profit and loss",
        p: ["Profit percentage is always on the cost price, not the selling price. If an item costs ₹800 and sells for ₹1,000, profit is ₹200, which is 25% of the cost. Questions often try to trick you into dividing by the selling price instead."],
      },
      {
        h: "Ratios",
        p: ["If A : B = 2 : 3 and the total is 250, split the total into 2 + 3 = 5 parts of 50 each: A gets 100 and B gets 150. To combine ratios like A : B = 2 : 3 and B : C = 4 : 5, make B the same in both (12): A : B : C = 8 : 12 : 15."],
      },
      {
        h: "Time and work: units per day",
        p: [
          "Instead of fractions, give the whole job a number of units divisible by everyone's days. If A finishes a job in 10 days and B in 15 days, call the job 30 units. A does 3 units a day and B does 2, so together they do 5 units a day and finish in 30 ÷ 5 = 6 days.",
          "The same trick handles pipes filling and emptying tanks: a pipe that empties counts as negative units. See [Time and work](/study-materials/aptitude-placement-prep/time-and-work/) for more examples.",
        ],
      },
      {
        h: "Test-day strategy",
        list: [
          "Read the options before solving; you can often eliminate two straight away.",
          "Answer the questions you're sure of first.",
          "Move on after 90 seconds on a single question.",
          "Check whether wrong answers lose marks before you guess.",
        ],
        after: ["Then put it together under time pressure with the [aptitude speed test](/mock-tests/aptitude-speed-test/)."],
      },
    ],
    faq: [
      ["Which topics come up most in placement aptitude tests?", "Percentages, profit and loss, ratios, time and work, time speed and distance, averages, and number series. Logical reasoning and verbal ability usually appear in separate sections."],
      ["How many days do I need to prepare for aptitude?", "Most students see a clear improvement in three to four weeks of daily practice: learn one topic's method each day, then do timed sets of mixed questions."],
    ],
  },
  {
    slug: "campus-placement-preparation-plan",
    title: "A 6-week campus placement preparation plan",
    seo: "Campus Placement Preparation: A 6-Week Plan",
    description: "A week-by-week plan to prepare for campus placements: aptitude, coding or domain skills, your resume, group discussions and interviews.",
    course: "aptitude-placement-prep",
    minutes: 7,
    published: D, updated: D,
    intro: [
      "Campus placements usually have three or four rounds: an online aptitude test, a technical or coding round, sometimes a group discussion, and one or two interviews. Most students prepare for one and get caught out by the others.",
      "This six-week plan covers all of them, with about two hours a day. Adjust it to the companies visiting your campus.",
    ],
    takeaways: [
      "Aptitude every day: short, timed and mixed.",
      "Fix your resume early; it decides which interviews you get.",
      "Practise speaking answers out loud, not just in your head.",
    ],
    sections: [
      {
        h: "Weeks 1 and 2: Aptitude foundations",
        p: ["Learn one topic a day: percentages, ratios, averages, profit and loss, time and work, time speed and distance, then number series and logical reasoning. Finish each day with 15 timed questions. Our [aptitude shortcuts guide](/guides/quantitative-aptitude-shortcuts/) has the fastest methods."],
      },
      {
        h: "Weeks 3 and 4: Technical skills",
        p: [
          "For software roles, practise coding questions on arrays, strings and basic data structures in one language, and revise database and networking basics. For analytics roles, focus on SQL and Excel.",
          "Keep doing 20 minutes of mixed aptitude daily so it stays sharp.",
        ],
      },
      {
        h: "Week 4: Your resume",
        list: [
          "Keep it to one page.",
          "List projects with what you built, the tools you used and one result.",
          "Use the job description's words where they honestly describe your skills.",
          "Remove anything you can't talk about for two minutes in an interview.",
        ],
      },
      {
        h: "Week 5: Group discussion and communication",
        p: ["In a group discussion, quality beats volume. Open with a clear point if you can, build on others' points by name, and summarise at the end. Practise with friends on current topics, and time yourself so you speak in short, clear bursts."],
      },
      {
        h: "Week 6: Interviews and mock tests",
        p: [
          "Prepare short stories for common questions: tell me about yourself, a project you're proud of, a time you solved a problem, and why this company. Our lesson [Answering interview questions](/study-materials/aptitude-placement-prep/interviews/) shows a simple structure.",
          "Take at least two full timed mock tests, like the [aptitude speed test](/mock-tests/aptitude-speed-test/), to practise your pacing.",
        ],
      },
      {
        h: "The day before",
        list: ["Revise formulas, not new topics.", "Print your resume and check your ID and admit card.", "Sleep properly; tiredness costs more marks than any topic you might have missed."],
      },
    ],
    faq: [
      ["When should I start preparing for campus placements?", "Ideally three to six months before placements begin. If you have less time, this six-week plan covers the essentials."],
      ["What if I don't clear the aptitude round?", "Aptitude improves quickly with daily timed practice. Review which topics cost you marks, drill those, and apply to off-campus openings in the meantime."],
    ],
  },
  {
    slug: "how-to-get-an-internship",
    title: "How to get an internship in AI or web development as a student",
    seo: "How to Get an AI or Web Development Internship",
    description: "How students can land an internship in AI, data or web development: the skills to show, projects to build, where to apply and how to stand out.",
    course: null,
    minutes: 6,
    published: D, updated: D,
    intro: [
      "An internship is the fastest way to turn what you've learned into real experience. But in fields like AI and web development, many applicants send the same resume with the same course certificates.",
      "What gets you picked is proof that you can build something. Here is how to show that, and how to apply so your application actually gets read.",
    ],
    takeaways: [
      "Two small, finished projects beat a long list of courses.",
      "Put your work online with a short write-up for each project.",
      "Apply with a short, specific message, not a generic cover letter.",
    ],
    sections: [
      {
        h: "Pick a track",
        p: ["Choose one direction for now: machine learning, data analytics or web development. Your projects and resume should tell one clear story. You can switch later; trying to show all three at once makes you look unfocused."],
      },
      {
        h: "Build two small projects",
        p: ["Each project should solve a real, small problem and be finished. Ideas by track:"],
        list: [
          "AI and ML: a model that predicts something useful from a public dataset, with a short explanation of how well it works.",
          "Data analytics: a dashboard that answers three business questions from real data.",
          "Web development: a deployed app with user accounts and a database, like a booking form for a local shop.",
        ],
        after: ["Our [study guides](/guides/) and [courses](/courses/) give you a path for each track."],
      },
      {
        h: "Make your work easy to see",
        p: ["Put your code on GitHub with a README that explains what the project does, how to run it and what you'd improve. Deploy web projects so there's a live link. Recruiters often spend less than a minute on an application, so a link they can click beats a paragraph they have to read."],
      },
      {
        h: "Where to apply",
        list: [
          "Your college placement cell and alumni network",
          "LinkedIn and internship portals, filtered by your city or remote",
          "Small companies and startups directly; they often hire interns without advertising",
          "Training programmes that include supervised internship work",
        ],
      },
      {
        h: "Write a short, specific message",
        p: ["Three or four sentences is enough: who you are, the one project most relevant to them, the link, and when you're available. Mention something specific about their work. Generic messages get ignored; specific ones get replies."],
      },
      {
        h: "Prepare for the interview",
        p: ["Expect to walk through your projects: why you made each choice, what went wrong and how you fixed it. Be honest about what you don't know yet; interviewers value that more than bluffing. For aptitude rounds, see our [placement preparation plan](/guides/campus-placement-preparation-plan/)."],
      },
    ],
    faq: [
      ["Can first-year students get internships?", "Yes, especially at startups and small companies, if you can show a finished project. Many students also start with short training-plus-internship programmes."],
      ["Are unpaid internships worth it?", "Only if you'll do real work with real feedback and can afford the time. Ask what you'll build and who will review your work before you accept."],
    ],
  },
];

export const getGuide = (slug: string) => guides.find((g) => g.slug === slug);
export const guidesFor = (course: string) => guides.filter((g) => g.course === course);
