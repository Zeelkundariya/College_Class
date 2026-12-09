#include <stdio.h>

int main()
{
    float a,b,c,d;
printf("Enter first number :");
scanf("%f",&a);
printf("Enter second number :");
scanf("%f",&b);
printf("Enter third number :");
scanf("%f",&c);
printf("Enter fourth number :");
scanf("%f",&d);

if(a>b && a>c && a<d || a>d && a>b && a<c || a>c && a>d && a<b)
{
    printf("a is the second largest number");
}
else if(b>a && b>c && b<d || b>d && b>a && b<c || b>c && b>d && b<a)
{
    printf("b is the second largest number");
}
 else if(c>b && c>a && c<d || c>d && c>b && c<a || c>a && c>d && c<b)
{
    printf("c is the second largest number");
}
else
{
    printf("d is the second largest");
}




    return 0;
}