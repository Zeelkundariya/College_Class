// Sum of first N natural numbers using recursion
// q13

#include <stdio.h>

int sumCount(int n)
{
    if(n == 0)
    {
        return 0;
    }
    return n+sumCount(n-1);
    
}

int main()
{
    printf("%d",sumCount(10));
    return 0;
}