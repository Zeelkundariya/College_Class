// // Create STL vector (size) take "size" from user then insert elements from user-side , sort, the vector reverse it and then store it in inside "Output.txt" use algorithms properties


// #include <iostream>
// #include <vector>
// #include <algorithm>
// #include <fstream>

// using namespace std;

// int main() {
//     int size;
//     cout << "Enter size " << endl;
//     cin >> size;

//     vector<int> v(size);

//     cout << "Enter elements" << endl;
//     for (int i = 0; i < size; i++) {
//         cin >> v[i];
//     }

//     sort(v.begin(), v.end());

//     reverse(v.begin(), v.end());

//     ofstream file("Output.txt");
//     if (file.is_open()) {
//         for (int x : v) {
//             file << x << " ";
//         }
//         file.close();
//         cout << "Data written";
//     } else {
//         cout << "error";
//     }

//     return 0;
// }





//Task -2
// Create STL array <int, size > take size from user that insert elements form user side, find max-elements, min-elements accumlate entire elements and then store max elements, min and total accumlate in "result.txt"




#include <iostream>
#include <array>
#include <algorithm>
#include <numeric>
#include <fstream>

using namespace std;

int main() {
    int size;
    cout << "Enter size: ";
    cin >> size;

    array<int, 100> arr;

    cout << "Enter elements:\n";
    for (int i = 0; i < size; i++) {
        cin >> arr[i];
    }

    int maxElement = *max_element(arr.begin(), arr.begin() + size);
    int minElement = *min_element(arr.begin(), arr.begin() + size);

    int total = accumulate(arr.begin(), arr.begin() + size, 0);

\    ofstream file("result.txt");
    if (file.is_open()) {
        file << "Maximum Element: " << maxElement << endl;
        file << "Minimum Element: " << minElement << endl;
        file << "Total Accumulate: " << total << endl;
        file.close();
        cout << "Data written";
    } else {
        cout << "error";
    }

    return 0;
}
