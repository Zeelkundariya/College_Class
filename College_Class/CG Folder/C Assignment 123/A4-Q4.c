#include <stdio.h>

int main()
 {
    int num, digit1, digit2, digit3;
    int sum, product;

    printf("Enter a 3-digit number: ");
    scanf("%d", &num);

    if (num < 100 || num > 999)
     {
        printf("Invalid input");
        return 0;
    } 
    digit1 = num / 100;         
    digit2 = (num / 10) % 10; 
    digit3 = num % 10;           

    sum = digit1 + digit2 + digit3;
    product = digit1 * digit2 * digit3;

    if (product == 0) 
    {
        printf("Division not possible");
    } 
    else if (sum % product == 0)
     {
        printf("the sum of digits (%d) is divisible by the product (%d)", sum, product);
    } 
    else 
    {
        printf("the sum of digits (%d) is not divisible by the product (%d)", sum, product);
    }
    return 0;
}
