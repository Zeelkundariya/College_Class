#include <stdio.h>

int sum(int num) {
    if (num == 0) {
        return 0;
    }
    return  (num % 10) + sum(num / 10);
}

int main() {
    int number = 125;
    printf("Sum of digits: %d", sum(number)); 
    return 0;
}