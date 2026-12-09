#include <stdio.h>

int main
{
    float units ,bill =0;
    printf("Enter number of units consumed");
    scanf("%f",&units);


     if (units <= 100) 
     {
        bill = units * 5;
    } 
    else if (units <= 200) 
    {
        bill = 100 * 5 + (units - 100) * 7;
    } 
    else
     {
        bill = 100 * 5 + 100 * 7 + (units - 200) * 10;    }
  printf("Total Bill: ₹%f", bill);

    if (bill > 500 && units > 150)
     {
        printf("High Consumption\n");
    }
     else
     {
        printf("Normal\n");
    }
return 0;
}