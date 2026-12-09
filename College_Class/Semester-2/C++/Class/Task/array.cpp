#include <iostream>
using namespace std;

int main() {
    int marks[5];
    int sum = 0;
    float average;

    cout << "Enter marks of 5 students:";
    for(int i = 0; i < 5; i++) {
        cin >> marks[i];
        sum += marks[i];
    }

    average = sum /5;

    cout << "Average Marks =" << average << endl;

    cout << "Stuents with marks greater or equal to average";

    for(int i = 0; i < 5; i++) {
        if(marks[i] >= average) {
            cout << "Student " << i + 1 << " : " << marks[i] << endl;
        }
    }

    return 0;
}






















//     average = sum / 5.0;

//     cout << "\nAverage Marks = " << average << endl;

//     cout << "\nStudents with marks greater than or equal to average:\n";
//     for(int i = 0; i < 5; i++) {
//         if(marks[i] >= average) {
//             cout << "Student " << i + 1 << " : " << marks[i] << endl;
//         }
//     }

//     return 0;
// }
