import re
import sys
import argparse


def remove_unused_imports(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    # Regex to match import statements with curly braces (including "import type" statements).
    # It captures:
    #  - the optional "type" keyword,
    #  - the list of imported symbols inside the braces,
    #  - and the module path.
    import_pattern = re.compile(
        r'^(import\s+(?:type\s+)?\{\s*([^}]+?)\s*\}\s+from\s+["\'][^"\']+["\'];?)',
        re.MULTILINE,
    )

    # This function will be used to check if a symbol is used in the file content.
    def is_used(symbol, code, import_stmt):
        # Remove the import statement from the code while searching
        code_without_import = code.replace(import_stmt, "")
        # Use word boundaries to ensure a full match.
        pattern = r"\b" + re.escape(symbol) + r"\b"
        return re.search(pattern, code_without_import) is not None

    # Function to process one import statement.
    def process_import(match):
        full_import = match.group(1)  # full import statement text
        symbols_str = match.group(2)  # comma-separated symbols
        symbols = [s.strip() for s in symbols_str.split(",") if s.strip()]

        # Check each symbol to see if it's used in the rest of the file
        used_symbols = [sym for sym in symbols if is_used(sym, content, full_import)]

        if not used_symbols:
            # All symbols are unused, so remove this entire import statement.
            return ""
        else:
            # Rebuild the import statement with only the used symbols.
            # We keep the rest of the statement intact (including 'import', 'type', and the module path).
            # Replace the original symbol list with the used symbols.
            # The following regex substitution finds the inner part and replaces it.
            new_import = re.sub(
                r"\{\s*[^}]+\s*\}", "{ " + ", ".join(used_symbols) + " }", full_import
            )
            return new_import

    # Process each import statement.
    new_content = import_pattern.sub(lambda m: process_import(m), content)

    # Optionally, you can write the modified content back to the file or to a new file.
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(new_content)
    print(f"Processed file '{file_path}' and removed unused imports.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Remove unused TypeScript imports from a file."
    )
    parser.add_argument("filepath", help="Path to the TypeScript (.ts) file.")
    args = parser.parse_args()
    remove_unused_imports(args.filepath)
