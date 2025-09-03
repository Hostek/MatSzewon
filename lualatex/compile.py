# File: compile.py (Final, Modular Version)
import os
import subprocess
import sys
import argparse
import shutil

# --- Default Configuration (can be overridden by command-line args) ---
DEFAULT_CONFIG_YAML = "exam.yml"
DEFAULT_EXAM_PDF = "generated_exam.pdf"
DEFAULT_ANSWERS_PDF = "generated_exam_answers.pdf"

# Internal file names (less likely to be changed by user)
CONFIG_GENERATOR_PY = "config_generator.py"
LUA_BUILDER_SCRIPT = "exam_builder.lua"
EXAM_TEMPLATE_TEX = "main.tex"
ANSWERS_TEMPLATE_TEX = "ans.tex"
GENERATED_EXAM_CONTENT = "exam_problems.texinc"
GENERATED_ANSWERS_CONTENT = "exam_answers.texinc"
TEMP_EXAM_TEX = "_build_exam.tex"
TEMP_ANSWERS_TEX = "_build_answers.tex"
BEGIN_MARKER = "% [BEGIN EXAM PROBLEMS]"
END_MARKER = "% [END EXAM PROBLEMS]"

def run_command(command, description, silent=False):
    """Runs a command, checks for errors, and handles verbosity."""
    if not silent:
        print(f"--- {description} ---")
    try:
        result = subprocess.run(
            command, check=True, capture_output=True, text=True, encoding='utf-8'
        )
        if not silent and result.stdout.strip():
            print(result.stdout)
    except FileNotFoundError:
        print(f"Error: Command '{command[0]}' not found. Is it installed and in your system's PATH?")
        sys.exit(1)
    except subprocess.CalledProcessError as e:
        print(f"\nERROR during: {description}")
        print("-------------------- STDOUT --------------------")
        print(e.stdout)
        print("-------------------- STDERR --------------------")
        print(e.stderr)
        print("--------------------------------------------")
        sys.exit(1)

def build_pdf(template_file, content_file, temp_file, final_pdf_name, silent=False):
    """Generic function to build a PDF from a template and content file."""
    if not silent:
        print(f"\n=== Building {final_pdf_name} ===")
    
    if not os.path.exists(template_file):
        print(f"Warning: Template file '{template_file}' not found. Skipping build.")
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
    if not silent:
        print(f"Created temporary file: {temp_file}")

    # Determine LaTeX compiler command
    # Use shutil.which to find the executable, preferring lualatex or pdflatex if xelatex isn't found
    compiler = shutil.which("xelatex") or shutil.which("lualatex") or shutil.which("pdflatex")
    if not compiler:
        print("Error: No LaTeX compiler (xelatex, lualatex, pdflatex) found in PATH.")
        sys.exit(1)
    
    # Compile the final TeX file twice
    run_command([compiler, "-interaction=nonstopmode", temp_file], f"Compiling {temp_file} (Pass 1)", silent)
    run_command([compiler, "-interaction=nonstopmode", temp_file], f"Compiling {temp_file} (Pass 2)", silent)

    # Move the final PDF to its destination
    temp_pdf_name = temp_file.replace(".tex", ".pdf")
    if os.path.exists(temp_pdf_name):
        if os.path.exists(final_pdf_name):
            os.remove(final_pdf_name)
        shutil.move(temp_pdf_name, final_pdf_name)
        if not silent:
            print(f"Success! Final PDF created: {final_pdf_name}")

def main():
    parser = argparse.ArgumentParser(description="A flexible, data-driven exam generator using Python, Lua, and LaTeX.")
    parser.add_argument(
        '-c', '--config',
        default=DEFAULT_CONFIG_YAML,
        help=f"Path to the input YAML configuration file. (Default: {DEFAULT_CONFIG_YAML})"
    )
    parser.add_argument(
        '-o', '--output',
        default=DEFAULT_EXAM_PDF,
        help=f"Filename for the output exam PDF. (Default: {DEFAULT_EXAM_PDF})"
    )
    parser.add_argument(
        '--with-answers',
        action='store_true',
        help="Also generate an answer key PDF."
    )
    parser.add_argument(
        '--answers-output',
        default=DEFAULT_ANSWERS_PDF,
        help=f"Filename for the output answer key PDF. (Default: {DEFAULT_ANSWERS_PDF})"
    )
    parser.add_argument(
        '--keep-temp-files',
        action='store_true',
        help="Do not delete intermediate files (.texinc, .log, .aux, etc.) after compilation."
    )
    parser.add_argument(
        '-s', '--silent',
        action='store_true',
        help="Suppress verbose output, showing only errors."
    )
    
    args = parser.parse_args()

    # Make sure the config generator has the correct input file name
    # We pass it as a command-line argument for full modularity
    run_command(
        ["python3", CONFIG_GENERATOR_PY, "--config", args.config],
        "Generating Lua config from YAML",
        args.silent
    )
    
    run_command(
        ["lua", LUA_BUILDER_SCRIPT],
        "Generating TeX content for exam and answers",
        args.silent
    )

    # Build the main exam PDF
    build_pdf(EXAM_TEMPLATE_TEX, GENERATED_EXAM_CONTENT, TEMP_EXAM_TEX, args.output, args.silent)
    
    # Optionally build the answer key PDF
    if args.with_answers:
        build_pdf(ANSWERS_TEMPLATE_TEX, GENERATED_ANSWERS_CONTENT, TEMP_ANSWERS_TEX, args.answers_output, args.silent)
    
    # Clean up temporary files unless instructed otherwise
    if not args.keep_temp_files:
        if not args.silent:
            print("\n--- Cleaning up temporary files ---")
        
        files_to_clean = [
            "exam_config.lua", GENERATED_EXAM_CONTENT, GENERATED_ANSWERS_CONTENT,
            TEMP_EXAM_TEX, TEMP_ANSWERS_TEX,
        ]
        for temp_base in [TEMP_EXAM_TEX, TEMP_ANSWERS_TEX]:
            for ext in [".aux", ".log", ".out"]:
                files_to_clean.append(temp_base.replace(".tex", ext))

        for filename in files_to_clean:
            if os.path.exists(filename):
                os.remove(filename)
                if not args.silent:
                    print(f"Removed {filename}")

if __name__ == "__main__":
    main()