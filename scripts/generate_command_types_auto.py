import re
import os
from pathlib import Path

def snake_to_camel(snake: str) -> str:
    return ''.join(word.capitalize() if i else word for i, word in enumerate(snake.split('_')))

type_mapping = {
    'String': 'string',
    'i32': 'number',
    'u32': 'number',
    'f64': 'number',
    'bool': 'boolean',
    '()': 'void',
}

def generate_comment_line(match):
    function_name = match.group(4)
    params_str = match.group(5).strip()
    return_type_ok = match.group(6).strip()

    # Process parameters
    params = [p.strip() for p in params_str.split(',') if p.strip()]
    processed_params = []
    for param in params:
        if not param or ':' not in param:
            continue
        
        name_part, type_part = param.split(':', 1)
        name = name_part.strip()
        type_str = type_part.strip()

        if name == 'app':
            continue

        # Handle Option types
        is_optional = type_str.startswith('Option<')
        if is_optional:
            inner_type = type_str[len('Option<'):].rstrip('>').strip()
            mapped_type = type_mapping.get(inner_type, inner_type)
        else:
            mapped_type = type_mapping.get(type_str, type_str)

        param_str = f"{snake_to_camel(name)}?:{mapped_type}" if is_optional else f"{snake_to_camel(name)}:{mapped_type}"
        processed_params.append(param_str)

    # Process return type
    if return_type_ok == '()':
        mapped_return = 'void'
    else:
        mapped_return = type_mapping.get(return_type_ok, return_type_ok)

    # Generate comment line
    comment_parts = [f"{function_name} {mapped_return}"]
    comment_parts.extend(processed_params)
    return ' '.join(comment_parts)

def process_rust_file(file_path):
    with open(file_path, 'r') as f:
        content = f.read()

    pattern = re.compile(
        r'(//\s*\[gen-types-x\].*?\n)?'  # Existing comment
        r'(\s*)'  # Leading whitespace
        r'(pub async fn (\w+)\s*\(([^)]*)\)\s*->\s*Result<([^,]+),\s*[^>]+>\s*\{)',
        re.DOTALL
    )

    comments = []
    for match in pattern.finditer(content):
        comment_line = generate_comment_line(match)
        comments.append(f"// [gen-types-x] {comment_line}")

    return comments

def main():
    if len(sys.argv) != 2:
        print("Usage: python generate_types.py <root_directory>")
        sys.exit(1)

    root_dir = sys.argv[1]
    output_file = Path("./src/gen/command_types.cjs")
    output_file.parent.mkdir(parents=True, exist_ok=True)

    all_comments = []
    
    for root, _, files in os.walk(root_dir):
        for file in files:
            if file.endswith('.rs'):
                rs_file = Path(root) / file
                all_comments.extend(process_rust_file(rs_file))

    # Create the output content
    output_content = "// Auto-generated command types\n"
    output_content += "// Format: [gen-types-x] <command_name> <return_type> [<param>:<type>...]\n\n"
    output_content += '\n'.join(sorted(set(all_comments)))  # Remove duplicates and sort

    with open(output_file, 'w') as f:
        f.write(output_content)

    print(f"Generated {len(all_comments)} command types in {output_file}")

if __name__ == "__main__":
    import sys
    main()