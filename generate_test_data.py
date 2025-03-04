import json
import random
import string

def random_string(length=10):
    """Generate a random alphanumeric string."""
    return ''.join(random.choices(string.ascii_letters + string.digits, k=length))

def generate_problem():
    """Generate a problem dictionary with random values."""
    # Randomly choose how many variables and images to include (between 1 and 3)
    num_vars = random.randint(1, 6)
    num_images = random.randint(1, 2)
    
    problem = {
        "problem_statement": random_string(20),
        "id": "",  # explicitly an empty string
        "answer": random_string(10),
        "variables": [
            {
                "var_name": random_string(3),
                "var_value": f"{random.randint(1,10)}"
            }
            for _ in range(num_vars)
        ],
        "images": [
            {
                "image_name": random_string(6),
                "image_path": f"{random_string(12)}.png"
            }
            for _ in range(num_images)
        ]
    }
    return problem

# Create three JSON files with the generated data
for i in range(1, 4):
    data = {"problems": [generate_problem() for _ in range(1,70)]}
    filename = f"./test1/test{i}.json"
    with open(filename, 'w') as f:
        json.dump(data, f, indent=4)
    print(f"Generated {filename}")
