# File: compile.py
import os
import subprocess
import sys

# --- Configuration ---
CONFIG_GENERATOR = "config_generator.py"
LUA_SCRIPT = "exam_builder.lua"
TEMPLATE_TEX = "main.tex"
GENERATED_CONTENT = "exam_problems.texinc"
TEMP_TEX_FILE = "_build_exam.tex"
PDF_NAME = "generated_exam.pdf"

BEGIN_MARKER = "% [BEGIN EXAM PROBLEMS]"
END_MARKER = "% [END EXAM PROBLEMS]"

def run_command(command, description):
    """Runs a command and checks for errors."""
    print(f"--- {description} ---")
    try:
        # For Python 3.7+ use capture_output=True, text=True
        # For older Python, use stdout=subprocess.PIPE, stderr=subprocess.PIPE
        result = subprocess.run(command, check=True, capture_output=True, text=True)
        print(result.stdout)
    except FileNotFoundError:
        print(f"Error: Command '{command[0]}' not found. Is it installed and in your PATH?")
        sys.exit(1)
    except subprocess.CalledProcessError as e:
        print(f"Error during: {description}")
        print(e.stdout)
        print(e.stderr)
        sys.exit(1)

def main():
    run_command(["python3", CONFIG_GENERATOR], "Generating Lua config from YAML")

    # Step 1: Run the Lua script to generate the problem content
    run_command(["lua", LUA_SCRIPT], "Generating TeX problems with Lua")

    # Step 2: Read the template and the generated content
    print("\n--- Reading template and generated content ---")
    with open(TEMPLATE_TEX, "r", encoding="utf-8") as f:
        template_content = f.read()
    with open(GENERATED_CONTENT, "r", encoding="utf-8") as f:
        problem_content = f.read()
    
    # Step 3: Inject the content into the template
    start_index = template_content.find(BEGIN_MARKER)
    end_index = template_content.find(END_MARKER)

    if start_index == -1 or end_index == -1:
        print(f"Error: Could not find markers '{BEGIN_MARKER}' and '{END_MARKER}' in {TEMPLATE_TEX}")
        sys.exit(1)
        
    final_tex = (
        template_content[:start_index] + 
        problem_content + 
        template_content[end_index + len(END_MARKER):]
    )

    # Step 4: Write the final, complete TeX file
    with open(TEMP_TEX_FILE, "w", encoding="utf-8") as f:
        f.write(final_tex)
    print(f"Created temporary file: {TEMP_TEX_FILE}")

    # Step 5: Compile the final TeX file with XeLaTeX
    # We run it twice to ensure all references (like LastPage) are correct.
    run_command(["xelatex", "-interaction=nonstopmode", TEMP_TEX_FILE], "Compiling with XeLaTeX (Pass 1)")
    run_command(["xelatex", "-interaction=nonstopmode", TEMP_TEX_FILE], "Compiling with XeLaTeX (Pass 2)")
    
    # Step 6: Clean up temporary files
    print("\n--- Cleaning up ---")
    extensions_to_clean = [".aux", ".log", ".out", ".texinc", "_build_exam.tex"]
    # extensions_to_clean = [".aux", ".log", ".out", "_build_exam.tex"]
    for ext in extensions_to_clean:
        filename = TEMP_TEX_FILE.replace(".tex", ext) if ext != ".texinc" and ext != "_build_exam.tex" else ext.replace("_build_exam.tex", TEMP_TEX_FILE) if ext == "_build_exam.tex" else ext
        
        # Adjust filename logic for the specific temp files
        if ext == ".texinc": filename = GENERATED_CONTENT
        elif ext == "_build_exam.tex": filename = TEMP_TEX_FILE
        else: filename = TEMP_TEX_FILE.replace(".tex", ext)

        if os.path.exists(filename):
            os.remove(filename)
            print(f"Removed {filename}")

    # Rename the final PDF
    final_pdf_temp_name = TEMP_TEX_FILE.replace(".tex", ".pdf")
    if os.path.exists(final_pdf_temp_name):
        os.rename(final_pdf_temp_name, PDF_NAME)
        print(f"Success! Final PDF created: {PDF_NAME}")


if __name__ == "__main__":
    main()