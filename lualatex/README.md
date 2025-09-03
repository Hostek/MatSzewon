# Exam Generation System

## What is This?

This is a powerful tool designed for teachers to automatically create unique, randomized math exams, quizzes, and homework assignments—along with a matching answer key—with just a single command.

Imagine you need to create three different versions of a quiz to prevent cheating, or a new practice worksheet every week. Instead of manually changing numbers and re-typing problems, you can simply edit a text file and let the computer do all the hard work.

**Key Features:**

- **Randomized Problems:** Every exam is unique, pulling random numbers from ranges you define.
- **Automatic Answer Key:** A perfectly correct, synchronized answer key is generated every time.
- **Customizable Content:** You control which types of problems appear, how many of each, and how many points they are worth.
- **Professional Output:** Creates high-quality, print-ready PDF documents using the LaTeX typesetting system.
- **Extensible:** You (or a collaborator) can easily add new types of problems without breaking the existing ones.

## How to Use It (For Teachers)

You only need to worry about **two things**: editing a simple configuration file and running one command.

### Step 1: Install the Necessary Tools (One-Time Setup)

Before you begin, you need to have a few programs installed on your computer. This only needs to be done once.

1.  **Python:** A popular programming language that runs our main script. If you don't have it, you can download it from [python.org](https://www.python.org/downloads/). During installation, make sure to check the box that says **"Add Python to PATH"**.
2.  **A LaTeX Distribution:** This is the engine that creates the beautiful PDF documents.
    - **For Windows:** [MiKTeX](https://miktex.org/download) is a great choice.
    - **For Mac:** [MacTeX](https://www.tug.org/mactex/downloading.html) is the standard.
    - **For Linux:** You can usually install it through your package manager (e.g., `sudo apt-get install texlive-full`).
3.  **Lua:** A lightweight scripting language used for generating the problems. You can download it from the [official Lua website](https://www.lua.org/download.html) or install it with your system's package manager.
4.  **A Python Library (PyYAML):** After installing Python, open your terminal (Command Prompt on Windows, Terminal on Mac/Linux) and type this command:
    ```bash
    pip install PyYAML
    ```

### Step 2: Configure Your Exam in `exam.yml`

This is where the magic happens! Open the `exam.yml` file in a simple text editor (like Notepad, TextEdit, or VS Code). You will see a list of problems.

Here is an example of a single problem definition:

```yaml
- type: problems.problem9_geometry
  count: 2
  points: 5
  space_for_answer: "6cm"
  parameters:
      - random_int: [3, 15] # The length of the first leg
      - random_int: [4, 20] # The length of the second leg
```

- **`type:`**: This tells the system which problem "template" to use. You just need to copy this from existing examples.
- **`count:`**: How many of this type of problem do you want?
- **`points:`**: How many points is this problem worth?
- **`space_for_answer:`**: How much blank space to leave for the student's work (e.g., `'5cm'`, `'2in'`).
- **`parameters:`**: This is where you set the numbers for the problem.
    - `random_int: [min, max]`: This will pick a random whole number between `min` and `max`.
    - `value: 123`: This will use the exact number `123`.

**To create your exam, simply add, remove, or edit these blocks in the `problems:` section of the `exam.yml` file!**

### Step 3: Generate the PDF Files

1.  Open your terminal or command prompt.
2.  Navigate to the project folder (e.g., `cd Documents/Projects/ExamGenerator`).
3.  Run the main command:
    ```bash
    python3 compile.py
    ```

That's it! The script will run and you will find a new file, `generated_exam.pdf`, in your folder.

**Useful Variations:**

- **To generate the answer key as well:**

    ```bash
    python3 compile.py --with-answers
    ```

    This will create both `generated_exam.pdf` and `generated_exam_answers.pdf`.

- **To use a different configuration file:**

    ```bash
    python3 compile.py --config quiz1.yml
    ```

- **To see all available options:**
    ```bash
    python3 compile.py --help
    ```

## How to Improve and Extend It (For Advanced Users)

This system is designed to be easily extended with new problem types. If you or a tech-savvy colleague want to create a new problem, here’s how.

### Creating a New Problem Type

Let's say you want to create a problem about calculating the slope of a line between two points.

1.  **Create the Lua Class File:**

    - Go into the `problems/` folder.
    - Create a new file, for example, `problem11_slope.lua`.
    - Use one of the existing files (like `problem1_addition.lua`) as a template. You need to create a "class" that inherits from `problem_base`.

2.  **Implement the Methods:**

    - Your new class must have two functions: `get_statement_text()` and `get_answer_text()`.
    - `get_statement_text()` should return a string containing the text of the problem (e.g., "Find the slope of the line passing through the points (x1, y1) and (x2, y2).").
    - `get_answer_text()` should calculate and return the correct answer as a string.
    - The random numbers you need (x1, y1, x2, y2) will be available in `self.params`.

3.  **Use Your New Problem in `exam.yml`:**

    - You can now use your new problem immediately! Just add a new entry to your `exam.yml` file:

    ```yaml
    - type: problems.problem11_slope
      count: 3
      points: 2
      space_for_answer: "4cm"
      parameters:
          - random_int: [-5, 5] # x1
          - random_int: [-5, 5] # y1
          - random_int: [-5, 5] # x2
          - random_int: [-5, 5] # y2
    ```

    **There is no need to modify any of the Python scripts.** The system will automatically find and use your new `.lua` file.

### Sharing Your Problems with Other Teachers

Because the system is so modular, sharing is easy!

- **Package Your Problems:** You can create a new subfolder inside `problems/`, for example, `problems/calculus/`. Place all your new calculus-related `.lua` files in there.
- **Share the Folder:** Simply zip up your `problems/calculus/` folder and send it to another teacher who is using this system.
- **How They Use It:** They just need to unzip your folder and place it inside their own `problems/` directory. They can then use your problems in their `exam.yml` by specifying the correct path, like `type: problems.calculus.derivative_problem`.
