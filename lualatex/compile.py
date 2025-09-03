# File: compile.py (Updated)
import os
import subprocess
import sys

# --- Configuration ---
CONFIG_GENERATOR = "config_generator.py"
LUA_SCRIPT = "exam_builder.lua"

# Exam file configurations
EXAM_TEMPLATE_TEX = "main.tex"
GENERATED_EXAM_CONTENT = "exam_problems.texinc"
TEMP_EXAM_TEX_FILE = "_build_exam.tex"
FINAL_EXAM_PDF_NAME = "generated_exam.pdf"

# Answer key file configurations
ANSWER_TEMPLATE_TEX = "ans.tex"
GENERATED_ANSWERS_CONTENT = "exam_answers.texinc"
TEMP_ANSWERS_TEX_FILE = "_build_answers.tex"
FINAL_ANSWERS_PDF_NAME = "generated_exam_answers.pdf"

BEGIN_MARKER = "% [BEGIN EXAM PROBLEMS]"
END_MARKER = "% [END EXAM PROBLEMS]"

def run_command(command, description):
    """Runs a command and checks for errors."""
    print(f"--- {description} ---")
    try:
        result = subprocess.run(command, check=True, capture_output=True, text=True, encoding='utf-8')
        # print(result.stdout) # Uncomment for verbose output from commands
    except FileNotFoundError:
        print(f"Error: Command '{command[0]}' not found. Is it installed and in your PATH?")
        sys.exit(1)
    except subprocess.CalledProcessError as e:
        print(f"Error during: {description}")
        print(e.stdout)
        print(e.stderr)
        sys.exit(1)

def build_pdf(template_file, content_file, temp_file, final_pdf_name):
    """Generic function to build a PDF from a template and content."""
    print(f"\n=== Building {final_pdf_name} ===")
    
    if not os.path.exists(template_file):
        print(f"Error: Template file '{template_file}' not found. Skipping build.")
        return

    # Read template and content
    with open(template_file, "r", encoding="utf-8") as f:
        template_content = f.read()
    with open(content_file, "r", encoding="utf-8") as f:
        problem_content = f.read()
    
    # Inject content into the template
    start_index = template_content.find(BEGIN_MARKER)
    end_index = template_content.find(END_MARKER)

    if start_index == -1 or end_index == -1:
        print(f"Error: Could not find markers in {template_file}")
        return
        
    final_tex = (
        template_content[:start_index + len(BEGIN_MARKER)] + "\n" +
        problem_content + "\n" +
        template_content[end_index:]
    )

    # Write the final, complete TeX file
    with open(temp_file, "w", encoding="utf-8") as f:
        f.write(final_tex)
    print(f"Created temporary file: {temp_file}")

    # Compile the final TeX file twice
    run_command(["xelatex", "-interaction=nonstopmode", temp_file], f"Compiling {temp_file} (Pass 1)")
    run_command(["xelatex", "-interaction=nonstopmode", temp_file], f"Compiling {temp_file} (Pass 2)")

    # Rename the final PDF
    final_pdf_temp_name = temp_file.replace(".tex", ".pdf")
    if os.path.exists(final_pdf_temp_name):
        if os.path.exists(final_pdf_name):
            os.remove(final_pdf_name)
        os.rename(final_pdf_temp_name, final_pdf_name)
        print(f"Success! Final PDF created: {final_pdf_name}")


def main():
    # Step 1: Generate Lua config from YAML
    run_command(["python3", CONFIG_GENERATOR], "Generating Lua config from YAML")

    # Step 2: Run Lua script to generate BOTH problems and answers .texinc files
    run_command(["lua", LUA_SCRIPT], "Generating TeX content for exam and answers")

    # Step 3: Build the main exam PDF
    build_pdf(EXAM_TEMPLATE_TEX, GENERATED_EXAM_CONTENT, TEMP_EXAM_TEX_FILE, FINAL_EXAM_PDF_NAME)
    
    # Step 4: Build the answer key PDF
    build_pdf(ANSWER_TEMPLATE_TEX, GENERATED_ANSWERS_CONTENT, TEMP_ANSWERS_TEX_FILE, FINAL_ANSWERS_PDF_NAME)
    
    # Step 5: Clean up all temporary files
    print("\n--- Cleaning up ---")
    files_to_clean = [
        "exam_config.lua", GENERATED_EXAM_CONTENT, GENERATED_ANSWERS_CONTENT,
        TEMP_EXAM_TEX_FILE, TEMP_ANSWERS_TEX_FILE,
    ]
    # Add associated build files like .log, .aux, etc.
    for temp_base in [TEMP_EXAM_TEX_FILE, TEMP_ANSWERS_TEX_FILE]:
        for ext in [".aux", ".log", ".out"]:
            files_to_clean.append(temp_base.replace(".tex", ext))

    for filename in files_to_clean:
        if os.path.exists(filename):
            os.remove(filename)
            print(f"Removed {filename}")


if __name__ == "__main__":
    main()