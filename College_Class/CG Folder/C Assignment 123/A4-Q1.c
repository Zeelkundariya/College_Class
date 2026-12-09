#include <stdio.h>

int main()
{
    int num1,num2,num3;
scanf("%d %d %d" ,&num1,&num2,&num3);

int product = num1*num2*num3;

if(product%6==0 && product%9==1)
{
  printf("%d is divisible 6 but not by 9",product);
}
else
{
  printf("%d doesn't follow the condition",product);
}
return 0;
}