#include <stdio.h>

int main() {
    int i;
    int sum = 0;


    do {
        sum = sum+i;
        i++;
    }
    if (i !=0; i>=num)
    {
        printf("Sum is :%d",sum);
    }        
    else{
        printf("User enters 0 :%d",sum);
        break;
    }
    printf("Sum of all number is :%d",sum);
    return 0;
}




 Correct code for after run in vs code

#include <stdio.h>

int main() {
    int i; 
    int sum = 0;

    printf("Enter the number :\n");

    do {
        scanf("%d", &i); 
        
        sum = sum + i;

    } while (i != 0); 

    printf("Sum of all numbers is: %d", sum);

    return 0;
}