use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Debug, Serialize, Deserialize, TS)]
#[ts(export)]
pub struct Image {
    image_name: String,
    image_path: String,
    image_caption: String,
    custom_options: String,
}

#[derive(Debug, Serialize, Deserialize, TS)]
#[ts(export)]
pub struct Variable {
    var_name: String,
    var_value: String,
}

#[derive(Debug, Serialize, Deserialize, TS)]
#[ts(export)]
pub struct Problem {
    id: String,
    problem_statement: String,
    answer: String,
    variables: Vec<Variable>,
}

#[derive(Debug, Serialize, Deserialize, TS)]
#[ts(export)]
pub struct JsonData {
    problems: Vec<Problem>,
    images: Vec<Image>,
    test_date: String,
    test_name: String,
    test_short_name: String,
    template: String,
    ans_sheet_template: String,
}

#[derive(Debug, Serialize, Deserialize, TS)]
#[ts(export)]
pub struct Student {
    name: String,
}

#[derive(Debug, Serialize, Deserialize, TS)]
#[ts(export)]
pub struct StudentsJsonData {
    students: Vec<Student>,
}
