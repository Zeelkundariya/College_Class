#include <iostream>
#include <fstream>
using namespace std;

int main() {
    ofstream out("sample.txt");
    out << "C++ File Handling ";
    out.close();

    ifstream in("sample.txt");
    string text;
    getline(in, text);
    cout << "File Content: " << text;
    in.close();

    return 0;
}
