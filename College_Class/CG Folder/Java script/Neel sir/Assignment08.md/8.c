// Count digits using recursion
// Q8

#include <stdio.h>

int countDigit(int n)
{
    if(n<=0) return 0;
    return 1+countDigit(n/10);
}

int main()
{
    int n;
    printf("Enter any number here : ");
    scanf("%d",&n);
    
    while(n<0)
    {
    printf("Enter only positive number here : ");
    scanf("%d",&n);
    }
    
    printf("%d",countDigit(n));

    return 0;
}