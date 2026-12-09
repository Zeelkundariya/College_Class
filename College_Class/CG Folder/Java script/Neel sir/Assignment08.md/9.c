// Power function using recursion (a^b)
// Q9

#include <stdio.h>

int powerFunc(int a , int b)
{
    if(b==0) return 1;
    return a*powerFunc(a,b-1);
}
int main()
{
    printf("%d",powerFunc(5,1));
    return 0;
}