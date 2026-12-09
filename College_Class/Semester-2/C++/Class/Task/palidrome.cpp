#include<iostream>
using namespace std;

int main(){
    int n;
    cout << "Enter the palindrome number: " << endl;
    cin >> n;

    int temp = n;
    int rev = 0;

    while(temp != 0){
        rev = rev * 10 + temp % 10;
        temp = temp / 10;
    }

    if(rev == n){
        cout << "It is a Palindrome number";
    }
    else{
        cout << "It is not a Palindrome number";
    }

    return 0;
}
