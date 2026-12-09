#include <iostream>
#include <fstream>
using namespace std;

int main() {
    int n;
    cout << "Enter number of terms: ";
    cin >> n;

    ofstream outFile("fibo.txt");

    int a = 0, b = 1, next;

    for(int i = 0; i < n; i++) {
        outFile << a << " ";
        next = a + b;
        a = b;
        b = next;
    }

 outFile.close();
    cout << "Fibonacci series ";

    ifstream inFile("fibo.txt");
    int num;

    cout << " Fibonacci series ";
    while(inFile >> num) {
        cout << num << " ";
    }

    inFile.close();

    return 0;
}
