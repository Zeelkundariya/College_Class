#include <stdio.h>

int main()
{
float pH;
scanf("%f",&pH);

if(pH<7)
{
  printf("Acidic");
}
else if(pH==7)
{
  printf("Neutral");
}
else if(pH>7 && pH<=10)
{
  printf("Basic");
}
else
{
  printf("Strongly basic");
}

    return 0;
}
