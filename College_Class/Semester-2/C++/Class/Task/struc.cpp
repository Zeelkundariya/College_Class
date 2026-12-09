#include <iostream>
#include <string>

using namespace std;

struct Students {
    int ID;
    string name;
    int roll_num;
};

int main() {
    Students stud[2];   // corrected struct name

    for(int i = 0; i < 2; i++) {
        cout << "Enter your ID: " << endl;
        cin >> stud[i].ID;

        cout << "Enter your First name: " << endl;
        cin >> stud[i].name;

        cout << "Enter your roll number: " << endl;
        cin >> stud[i].roll_num;
    }

    for(int i = 0; i < 2; i++) {
        cout << "Given student data: "  << stud[i].ID << "  "    << stud[i].name << "  "    << stud[i].roll_num << endl;
    }

    return 0;
}
