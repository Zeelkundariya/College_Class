// Print table of a number using recursion
// Q-12

#include <stdio.h>

int printTable(int n , int i)
{
    if(i>10) return 0;
    printf("%d * %d = %d\n",n,i,n*i);
    return printTable(n,i+1);
}

int main()
{
    printTable(10,1);
    return 0;
}   