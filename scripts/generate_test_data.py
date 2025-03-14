import json
import random
import string

def random_string(length=10):
    return ''.join(random.choices(string.ascii_letters + string.digits, k=length))

def generate_problem():
    num_vars = random.randint(1, 6)
    num_images = random.randint(1, 2)
    
    some_name = random_string(4)

    problem = {
        "problem_statement": f"{random_string(20)}: #{some_name} | $x^2 = {random_string(2)}$ |",
        "id": "",  
        "answer": random_string(10),
        "variables": [
            {
                "var_name": some_name,
                "var_value": f"{random.randint(1, 10)}"
            }
        ] + [
            {
                "var_name": random_string(3),
                "var_value": f"{random.randint(1, 10)}"
            }
            for _ in range(num_vars)
        ],
        # "images": [
        #     {
        #         "image_name": random_string(6),
        #         "image_path": f"{random_string(12)}.png"
        #     }
        #     for _ in range(num_images)
        # ]
    }
    return problem

for i in range(1, 4):
    data = {
        "problems": [generate_problem() for _ in range(1,70)],
        "test_date": "\\today",
        "test_name": random_string(12),
        "test_short_name": random_string(7),
        "template": "default",
        "ans_sheet_template": "default",
        "images": []
    }
    filename = f"./test1/test{i}.json"
    with open(filename, 'w') as f:
        json.dump(data, f, indent=4)
    print(f"Generated {filename}")
