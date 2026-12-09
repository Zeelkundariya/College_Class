#include <stdio.h>

int main ()
{
    int a;
    int b;
    int c;
    int d;
    int e;

    printf("Enter number of a:");
    scanf("%d",&a);
    printf("Enter number of b :");
    scanf("%d",&b);
    printf("Enter number of c:");
    scanf("%d",&c);
    printf("Enter number of d:");
    scanf("%d",&d);
    printf("Enter number of e:");
    scanf("%d",&e);
    
if (a>=90 || b>=90||c>=90 ||d>=90||e>=90)
{
    printf("Outstanding");
}
else if (a>=70 && a>50|| b>=70 && a>50||c>=90 && c>50 ||d>=90 && d>50||e>=90 && e>50)
{
    printf("Consistent");
}
else if (a>=50|| b>=50||c>=50 ||d>=50||e>=50)
{
    printf("Passable");
}
else
{
    printf("Needs improvement");
}


}