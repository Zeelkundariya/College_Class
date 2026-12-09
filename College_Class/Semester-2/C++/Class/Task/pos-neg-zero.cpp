#include <iostream>
using namespace std;

int main() {
    int num;

    cout << "Enter a number: ";
    cin >> num;

    // Check positive, negative, or zero
    if (num > 0) {
        cout << "Number is Positive" << endl;
    }
    else if (num < 0) {
        cout << "Number is Negative" << endl;
    }
    else {
        cout << "Number is Zero" << endl;
    }

    if (num % 2 == 0) {
        cout << "Number is Even" << endl;
    }
    else {
        cout << "Number is Odd" << endl;
    }

    return 0;
}
