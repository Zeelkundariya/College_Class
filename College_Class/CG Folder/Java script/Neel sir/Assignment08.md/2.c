// Q-2

#include <stdio.h>

int reversePrint(int number){
    if(number==0) return 0;    //base case   
    printf("%d\n",number);     // code
    return (number - reversePrint(number-1));   //recursive code and return
}

int main()
{
    reversePrint(10);
    return 0;
}
