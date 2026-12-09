







// #include <iostream>
// #include <vector>
// #include <algorithm>
// using namespace std;

// int main() {
//     vector<int> v;
//     int x;
    
    
//     cout << "Enter the 5 value:" << endl;
//      for (int i = 0; i < 5; i++) {
//         cin >> x;
//         v.insert (x);
//      }
//      sort(v.begin(), v.end());
//      reverse(v.begin(), v.end());
     
//       cout << "Final values:";
//     for (int i = 0; i < v.size(); i++) {
//         cout << v[i] << endl;
//     }

    
//     return 0;
// }


// Task - 2 make two variable m&n assign a value in both variable from user side which is total size of the list L1 & L2. Then assign total no of elements in both list variable(L1 & L2), concat it, sort it, and atlast print the concole and sorted final list


// #include <iostream>
// #include <vector>
// #include <algorithm>
// using namespace std;

// int main() {
//     vector<int> v;
//     int x;
    
    
//     cout << "Enter the 5 value:";
//      for (int i = 0; i < 5; i++) {
//         cin >> x;
//         v.push_back(x);
//      }
//      sort(v.begin(), v.end());
//      reverse(v.begin(), v.end());
     
//       cout << "Final values:";
//     for (int i = 0; i < v.size(); i++) {
//         cout << v[i] << endl;
//     }

    
//     return 0;
// }





// #include <iostream>
// #include <vector>
// #include <algorithm>
// using namespace std;

// int main() {
//     int m, n;

//     cout << "Enter size of L1: ";
//     cin >> m;
//     cout << "Enter size of L2: ";
//     cin >> n;

//     vector<int> L1(m), L2(n);

//     cout << "Enter elements of L1:";
//     for (int i = 0; i < m; i++) {
//         cin >> L1[i];
//     }

//     cout << "Enter elements of L2:";
//     for (int i = 0; i < n; i++) {
//         cin >> L2[i];
//     }

//     vector<int> final;
//     final.insert(final.end(), L1.begin(), L1.end());
//     final.insert(final.end(), L2.begin(), L2.end());

//     sort(final.begin(), final.end());

//     cout << "Final sorted list:";
//     for (int i = 0; i < final.size(); i++) {
//         cout << final[i] << " ";
//     }

//     return 0;
// }



// Method--2
// #include <iostream>
// #include <list>
// #include <algorithm>
// using namespace std;

// int main() {
//     int m,n,x;
    
//     list <int> l1;
//     list <int> l2;
//     list <int> l3;
    
//     cin>>m;
//     cin>>n;
    
//     for(int i=0;i<m;i++){
//         cin>>x;
//         l1.push_back(x);
//     }
//     for(int i=0;i<n;i++){
//         cin>>x;
//         l2.push_back(x);
//     }
    
//     for(int i:l1) l3.push_back(i);
//     for(int i:l2) l3.push_back(i);
    
//     l3.sort();
    
//     for(int i:l3) cout<< i<<" ";
    
//     return 0;
// }




// Task-3  Use stl deque to insert total 3 different strings from the user first string use front method for insertion, for second one use backend method and for last string use insert method for specific position then print all elements

// #include <iostream>
// #include <deque>
// #include <algorithm>
// using namespace std;

// int main() {
//     string s;
    
//     deque <string> str;
//     cout<<"enter strings here:"<<endl;
//     for(int i=0;i<3;i++){
//         cin>>s;
//         str.push_back(s);
//     }
//     cout<<"printing through .at() method: "<<endl;
//     for(int i=0;i<2;i++) cout<<str.at(i)<<endl;
    
//     cout<<"printing through loop: "<<endl;
//     for(string i:str) cout<< i<<endl;
    
//     return 0;
// }



//Task-4 Create a vector of 10 elements take input from user then eraser all even indices (elements) then print the remaining elements and total size\