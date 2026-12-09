#include <iostream>
#include <fstream>
using namespace std;

struct Employee {
    int id;
    string name;
    float salary;
};

int main() {
    Employee emp[5];

    ofstream outFile("employee.txt");

    cout << "Enter details of 5 employees:\n";
    for(int i = 0; i < 5; i++) {
        cout << "\nEmployee " << i + 1 << endl;
        cout << "ID: ";
        cin >> emp[i].id;
        cout << "Name: ";
        cin >> emp[i].name;
        cout << "Salary: ";
        cin >> emp[i].salary;

        outFile << emp[i].id << " "   << emp[i].name << " "     << emp[i].salary << endl;
    }

    outFile.close();  

    ifstream inFile("employee.txt");

    Employee temp;
    float maxSalary = 0;
    Employee maxEmp;

    cout << "Data from File:  ";

    while(inFile >> temp.id >> temp.name >> temp.salary) {
        cout << "ID: " << temp.id    << " Name: " << temp.name    << " Salary: " << temp.salary << endl;

        if(temp.salary > maxSalary) {
            maxSalary = temp.salary;
            maxEmp = temp;
        }
    }

    inFile.close();

    cout << "Employee with Maximum Salary:";
    cout << "ID: " << maxEmp.id << endl;
    cout << "Name: " << maxEmp.name << endl;
    cout << "Salary: " << maxEmp.salary << endl;

    return 0;
}
