#include <stdio.h>
enum Weekday {MON ,TUE, WED, THU, FRI, SAT, SUN};
int main() 
{
 enum Weekday Holiday;
 Holiday = WED;
 printf("Weekday Holiday: %d\n", Holiday);
 return 0;
}