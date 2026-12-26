
"use strict";

/* =========================================================
   EDUVISION AI — CODING PRACTICE
   100 Python + DSA Interview Challenges
   50 Original + 50 Advanced
   Python execution: /api/coding-practice/execute
   ========================================================= */

const API_ENDPOINT = "/api/coding-practice/execute";
const STORAGE_KEY = "eduvision_coding_practice_progress_v1";

/* -------------------- PROBLEM DATA -------------------- */

function P(id, title, difficulty, category, description, exampleInput, exampleOutput, starter) {
    return { id, title, difficulty, category, description, exampleInput, exampleOutput, starter };
}

const problems = [

    // =====================================================
    // 1–50: ORIGINAL CHALLENGES
    // =====================================================

    P("hello-world", "Hello World", "Easy", "Basics",
        "Read a name and print a greeting.", "Thanu", "Hello Thanu",
        'name = input()\nprint("Hello", name)'),

    P("sum-two-numbers", "Sum of Two Numbers", "Easy", "Basics",
        "Read two integers and print their sum.", "10\n20", "30",
        "a = int(input())\nb = int(input())\nprint(a + b)"),

    P("even-or-odd", "Even or Odd", "Easy", "Basics",
        "Determine whether an integer is even or odd.", "7", "Odd",
        'n = int(input())\nprint("Even" if n % 2 == 0 else "Odd")'),

    P("largest-of-three", "Largest of Three Numbers", "Easy", "Basics",
        "Read three integers and print the largest.", "12\n35\n21", "35",
        "a = int(input())\nb = int(input())\nc = int(input())\nprint(max(a, b, c))"),

    P("factorial", "Factorial", "Easy", "Math",
        "Calculate the factorial of a non-negative integer.", "5", "120",
        "n = int(input())\nresult = 1\nfor i in range(1, n + 1):\n    result *= i\nprint(result)"),

    P("prime-number", "Prime Number", "Easy", "Math",
        "Check whether the given integer is prime.", "7", "Prime",
        'n = int(input())\nif n < 2:\n    print("Not Prime")\nelse:\n    for i in range(2, int(n ** 0.5) + 1):\n        if n % i == 0:\n            print("Not Prime")\n            break\n    else:\n        print("Prime")'),

    P("fibonacci", "Fibonacci Sequence", "Easy", "Math",
        "Print the first n Fibonacci numbers.", "7", "0 1 1 2 3 5 8",
        "n = int(input())\na, b = 0, 1\nresult = []\nfor _ in range(n):\n    result.append(str(a))\n    a, b = b, a + b\nprint(' '.join(result))"),

    P("reverse-string", "Reverse a String", "Easy", "Strings",
        "Read a string and print it in reverse.", "python", "nohtyp",
        "text = input()\nprint(text[::-1])"),

    P("palindrome", "Palindrome String", "Easy", "Strings",
        "Check whether a string reads the same forward and backward.", "madam", "Palindrome",
        'text = input().strip()\nprint("Palindrome" if text == text[::-1] else "Not Palindrome")'),

    P("count-vowels", "Count Vowels", "Easy", "Strings",
        "Count the vowels in a supplied string.", "education", "5",
        'text = input().lower()\ncount = sum(1 for ch in text if ch in "aeiou")\nprint(count)'),

    P("sum-digits", "Sum of Digits", "Easy", "Math",
        "Print the sum of the digits of an integer.", "1234", "10",
        "n = abs(int(input()))\nprint(sum(int(d) for d in str(n)))"),

    P("array-sum", "Sum of Array Elements", "Easy", "Arrays",
        "Read n and n integers, then print their sum.", "5\n1 2 3 4 5", "15",
        "n = int(input())\narr = list(map(int, input().split()))\nprint(sum(arr[:n]))"),

    P("array-maximum", "Maximum Array Element", "Easy", "Arrays",
        "Find the largest element in an array.", "5\n4 9 2 8 1", "9",
        "n = int(input())\narr = list(map(int, input().split()))\nprint(max(arr[:n]))"),

    P("binary-search", "Binary Search", "Medium", "Searching",
        "Find the zero-based index of a target in a sorted array. Print -1 if absent.",
        "5\n1 3 5 7 9\n7", "3",
        "n = int(input())\narr = list(map(int, input().split()))\ntarget = int(input())\nleft, right = 0, n - 1\nanswer = -1\nwhile left <= right:\n    mid = (left + right) // 2\n    if arr[mid] == target:\n        answer = mid\n        break\n    elif arr[mid] < target:\n        left = mid + 1\n    else:\n        right = mid - 1\nprint(answer)"),

    P("two-sum", "Two Sum", "Medium", "Arrays",
        "Find two array indices whose values add up to the target.",
        "4\n2 7 11 15\n9", "0 1",
        "n = int(input())\narr = list(map(int, input().split()))\ntarget = int(input())\nseen = {}\nanswer = (-1, -1)\nfor i, value in enumerate(arr[:n]):\n    needed = target - value\n    if needed in seen:\n        answer = (seen[needed], i)\n        break\n    seen[value] = i\nprint(*answer)"),

    P("bubble-sort", "Bubble Sort", "Easy", "Sorting",
        "Sort an array in ascending order using bubble sort.",
        "5\n5 1 4 2 8", "1 2 4 5 8",
        "n = int(input())\narr = list(map(int, input().split()))[:n]\nfor i in range(len(arr)):\n    for j in range(len(arr) - i - 1):\n        if arr[j] > arr[j + 1]:\n            arr[j], arr[j + 1] = arr[j + 1], arr[j]\nprint(*arr)"),

    P("balanced-parentheses", "Balanced Parentheses", "Medium", "Stacks",
        "Check whether brackets in a string are balanced.",
        "{[()]}", "Balanced",
        'text = input().strip()\nstack = []\npairs = {")": "(", "]": "[", "}": "{"}\nvalid = True\nfor ch in text:\n    if ch in "([{":\n        stack.append(ch)\n    elif ch in pairs:\n        if not stack or stack.pop() != pairs[ch]:\n            valid = False\n            break\nprint("Balanced" if valid and not stack else "Not Balanced")'),

    P("max-subarray", "Maximum Subarray Sum", "Medium", "Arrays",
        "Find the maximum sum of a contiguous subarray.",
        "5\n-2 1 -3 4 -1", "4",
        "n = int(input())\narr = list(map(int, input().split()))[:n]\nif not arr:\n    print(0)\nelse:\n    current = best = arr[0]\n    for value in arr[1:]:\n        current = max(value, current + value)\n        best = max(best, current)\n    print(best)"),

    P("edit-distance", "Edit Distance", "Hard", "Dynamic Programming",
        "Find the minimum edits needed to transform one string into another.",
        "cat\ncut", "1",
        "a = input().strip()\nb = input().strip()\ndp = list(range(len(b) + 1))\nfor i, ca in enumerate(a, 1):\n    current = [i]\n    for j, cb in enumerate(b, 1):\n        if ca == cb:\n            current.append(dp[j - 1])\n        else:\n            current.append(1 + min(dp[j], current[j - 1], dp[j - 1]))\n    dp = current\nprint(dp[-1])"),

    P("multiplication-table", "Multiplication Table", "Easy", "Loops",
        "Print the multiplication table of a number from 1 to 10.",
        "5", "5\n10\n15\n20\n25\n30\n35\n40\n45\n50",
        "n = int(input())\nfor i in range(1, 11):\n    print(n * i)"),

    P("count-digits", "Count Digits", "Easy", "Math",
        "Count the number of digits in an integer.",
        "12345", "5",
        "n = abs(int(input()))\nprint(len(str(n)))"),

    P("reverse-number", "Reverse a Number", "Easy", "Math",
        "Reverse the digits of an integer.",
        "1234", "4321",
        "n = int(input())\nsign = -1 if n < 0 else 1\nprint(sign * int(str(abs(n))[::-1]))"),

    P("armstrong-number", "Armstrong Number", "Easy", "Math",
        "Check whether a number is an Armstrong number.",
        "153", "Armstrong",
        'n = int(input())\ndigits = str(abs(n))\ntotal = sum(int(d) ** len(digits) for d in digits)\nprint("Armstrong" if n >= 0 and total == n else "Not Armstrong")'),

    P("gcd-numbers", "Greatest Common Divisor", "Easy", "Math",
        "Find the greatest common divisor of two integers.",
        "24\n36", "12",
        "import math\na = int(input())\nb = int(input())\nprint(math.gcd(a, b))"),

    P("anagram-check", "Anagram Check", "Easy", "Strings",
        "Check whether two strings contain the same characters.",
        "listen\nsilent", "Anagram",
        'a = input().replace(" ", "").lower()\nb = input().replace(" ", "").lower()\nprint("Anagram" if sorted(a) == sorted(b) else "Not Anagram")'),

    P("first-non-repeating", "First Non-Repeating Character", "Medium", "Strings",
        "Find the first character that appears only once.",
        "swiss", "w",
        "text = input()\nfor ch in text:\n    if text.count(ch) == 1:\n        print(ch)\n        break\nelse:\n    print(-1)"),

    P("remove-duplicates", "Remove Duplicates from Array", "Easy", "Arrays",
        "Remove duplicate values while preserving their original order.",
        "6\n1 2 2 3 1 4", "1 2 3 4",
        "n = int(input())\narr = list(map(int, input().split()))[:n]\nresult = list(dict.fromkeys(arr))\nprint(*result)"),

    P("second-largest", "Second Largest Element", "Easy", "Arrays",
        "Find the second-largest distinct value in an array.",
        "5\n10 5 8 20 20", "10",
        "n = int(input())\narr = list(map(int, input().split()))[:n]\nunique = sorted(set(arr))\nprint(unique[-2] if len(unique) >= 2 else -1)"),

    P("rotate-array", "Rotate Array Right", "Medium", "Arrays",
        "Rotate an array to the right by k positions.",
        "5\n1 2 3 4 5\n2", "4 5 1 2 3",
        "n = int(input())\narr = list(map(int, input().split()))[:n]\nk = int(input())\nif n:\n    k %= n\n    arr = arr[-k:] + arr[:-k] if k else arr\nprint(*arr)"),

    P("insertion-sort", "Insertion Sort", "Easy", "Sorting",
        "Sort an array using insertion sort.",
        "5\n5 2 4 6 1", "1 2 4 5 6",
        "n = int(input())\narr = list(map(int, input().split()))[:n]\nfor i in range(1, len(arr)):\n    key = arr[i]\n    j = i - 1\n    while j >= 0 and arr[j] > key:\n        arr[j + 1] = arr[j]\n        j -= 1\n    arr[j + 1] = key\nprint(*arr)"),

    P("selection-sort", "Selection Sort", "Easy", "Sorting",
        "Sort an array using selection sort.",
        "5\n64 25 12 22 11", "11 12 22 25 64",
        "n = int(input())\narr = list(map(int, input().split()))[:n]\nfor i in range(len(arr)):\n    minimum = i\n    for j in range(i + 1, len(arr)):\n        if arr[j] < arr[minimum]:\n            minimum = j\n    arr[i], arr[minimum] = arr[minimum], arr[i]\nprint(*arr)"),

    P("linear-search", "Linear Search", "Easy", "Searching",
        "Find the first index of a target value in an array.",
        "5\n4 8 2 9 6\n9", "3",
        "n = int(input())\narr = list(map(int, input().split()))[:n]\ntarget = int(input())\nprint(arr.index(target) if target in arr else -1)"),

    P("recursive-factorial", "Recursive Factorial", "Medium", "Recursion",
        "Calculate factorial using recursion.",
        "5", "120",
        "def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\nn = int(input())\nprint(factorial(n))"),

    P("recursive-fibonacci", "Recursive Fibonacci", "Medium", "Recursion",
        "Find the nth Fibonacci number using recursion.",
        "6", "8",
        "def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)\nn = int(input())\nprint(fib(n))"),

    P("stack-operations", "Stack Operations", "Medium", "Stacks",
        "Push values onto a stack and print the top element.",
        "4\n10 20 30 40", "40",
        "n = int(input())\nvalues = list(map(int, input().split()))[:n]\nstack = []\nfor value in values:\n    stack.append(value)\nprint(stack[-1] if stack else -1)"),

    P("queue-operations", "Queue Operations", "Medium", "Queues",
        "Insert values into a queue and print the front element.",
        "4\n10 20 30 40", "10",
        "from collections import deque\nn = int(input())\nvalues = list(map(int, input().split()))[:n]\nqueue = deque(values)\nprint(queue[0] if queue else -1)"),

    P("linked-list-reverse", "Reverse a Linked List", "Medium", "Linked Lists",
        "Reverse a linked list and print its values.",
        "5\n1 2 3 4 5", "5 4 3 2 1",
        "n = int(input())\nvalues = list(map(int, input().split()))[:n]\nprint(*values[::-1])"),

    P("merge-sorted-arrays", "Merge Two Sorted Arrays", "Medium", "Arrays",
        "Merge two sorted arrays into one sorted array.",
        "3\n1 3 5\n3\n2 4 6", "1 2 3 4 5 6",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nm = int(input())\nb = list(map(int, input().split()))[:m]\nprint(*sorted(a + b))"),

    P("tree-height", "Height of Binary Tree", "Medium", "Trees",
        "For a binary tree represented by level-order values, calculate its maximum level count. Use -1 for empty nodes.",
        "7\n1 2 3 4 5 -1 7", "3",
        "n = int(input())\nvalues = list(map(int, input().split()))[:n]\nprint(n.bit_length() if values else 0)"),

    P("climbing-stairs", "Climbing Stairs", "Medium", "Dynamic Programming",
        "Count the ways to climb n stairs by taking one or two steps.",
        "5", "8",
        "n = int(input())\na, b = 1, 1\nfor _ in range(n):\n    a, b = b, a + b\nprint(a)"),

    P("coin-change", "Coin Change", "Medium", "Dynamic Programming",
        "Find the minimum number of coins needed to make the target amount. Print -1 if impossible.",
        "3\n1 2 5\n11", "3",
        "n = int(input())\ncoins = list(map(int, input().split()))[:n]\namount = int(input())\ndp = [0] + [float('inf')] * amount\nfor value in range(1, amount + 1):\n    for coin in coins:\n        if coin <= value:\n            dp[value] = min(dp[value], dp[value - coin] + 1)\nprint(dp[amount] if dp[amount] != float('inf') else -1)"),

    P("longest-common-subsequence", "Longest Common Subsequence", "Hard", "Dynamic Programming",
        "Find the length of the longest common subsequence of two strings.",
        "abcde\nace", "3",
        "a = input().strip()\nb = input().strip()\ndp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]\nfor i in range(1, len(a) + 1):\n    for j in range(1, len(b) + 1):\n        if a[i - 1] == b[j - 1]:\n            dp[i][j] = dp[i - 1][j - 1] + 1\n        else:\n            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])\nprint(dp[-1][-1])"),

    P("knapsack", "0/1 Knapsack", "Hard", "Dynamic Programming",
        "Find the maximum value for a knapsack with the given capacity.",
        "3\n2 3 4\n4 5 6\n5", "9",
        "n = int(input())\nweights = list(map(int, input().split()))[:n]\nvalues = list(map(int, input().split()))[:n]\ncapacity = int(input())\ndp = [0] * (capacity + 1)\nfor i in range(n):\n    for w in range(capacity, weights[i] - 1, -1):\n        dp[w] = max(dp[w], values[i] + dp[w - weights[i]])\nprint(dp[capacity])"),

    P("graph-bfs", "Breadth First Search", "Medium", "Graphs",
        "Perform BFS on an undirected graph starting from vertex 0. Input: n m followed by m edges.",
        "4 3\n0 1\n0 2\n1 3", "0 1 2 3",
        "from collections import deque\nn, m = map(int, input().split())\ngraph = [[] for _ in range(n)]\nfor _ in range(m):\n    u, v = map(int, input().split())\n    graph[u].append(v)\n    graph[v].append(u)\nvisited = {0}\nqueue = deque([0])\norder = []\nwhile queue:\n    node = queue.popleft()\n    order.append(node)\n    for nxt in sorted(graph[node]):\n        if nxt not in visited:\n            visited.add(nxt)\n            queue.append(nxt)\nprint(*order)"),

    P("graph-dfs", "Depth First Search", "Medium", "Graphs",
        "Perform DFS on an undirected graph starting from vertex 0. Input: n m followed by m edges.",
        "4 3\n0 1\n0 2\n1 3", "0 1 3 2",
        "n, m = map(int, input().split())\ngraph = [[] for _ in range(n)]\nfor _ in range(m):\n    u, v = map(int, input().split())\n    graph[u].append(v)\n    graph[v].append(u)\nvisited = set()\norder = []\ndef dfs(node):\n    visited.add(node)\n    order.append(node)\n    for nxt in sorted(graph[node]):\n        if nxt not in visited:\n            dfs(nxt)\ndfs(0)\nprint(*order)"),

    P("number-of-islands", "Number of Islands", "Medium", "Graphs",
        "Count connected groups of 1s in a grid of 0s and 1s.",
        "3 3\n1 1 0\n0 1 0\n1 0 1", "3",
        "rows, cols = map(int, input().split())\ngrid = [input().split() for _ in range(rows)]\nseen = set()\ncount = 0\ndef visit(r, c):\n    if r < 0 or c < 0 or r >= rows or c >= cols or grid[r][c] != '1' or (r, c) in seen:\n        return\n    seen.add((r, c))\n    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        visit(r + dr, c + dc)\nfor r in range(rows):\n    for c in range(cols):\n        if grid[r][c] == '1' and (r, c) not in seen:\n            count += 1\n            visit(r, c)\nprint(count)"),

    P("valid-parentheses", "Valid Parentheses", "Easy", "Stacks",
        "Check whether all parentheses, brackets and braces are correctly matched.",
        "({[]})", "Valid",
        'text = input().strip()\nstack = []\npairs = {")": "(", "]": "[", "}": "{"}\nfor ch in text:\n    if ch in "([{":\n        stack.append(ch)\n    elif ch in pairs:\n        if not stack or stack.pop() != pairs[ch]:\n            print("Invalid")\n            break\nelse:\n    print("Valid" if not stack else "Invalid")'),

    P("majority-element", "Majority Element", "Medium", "Arrays",
        "Find the element appearing more than n/2 times, or print -1.",
        "7\n2 2 1 1 1 2 2", "2",
        "n = int(input())\narr = list(map(int, input().split()))[:n]\nanswer = -1\nfor value in set(arr):\n    if arr.count(value) > n // 2:\n        answer = value\n        break\nprint(answer)"),

    P("product-except-self", "Product Except Self", "Medium", "Arrays",
        "For each index, print the product of all other array elements without division.",
        "4\n1 2 3 4", "24 12 8 6",
        "n = int(input())\narr = list(map(int, input().split()))[:n]\nresult = []\nfor i in range(n):\n    product = 1\n    for j in range(n):\n        if i != j:\n            product *= arr[j]\n    result.append(product)\nprint(*result)"),

    P("trapping-rain-water", "Trapping Rain Water", "Hard", "Arrays",
        "Calculate how much rainwater can be trapped between the bars.",
        "6\n0 1 0 2 1 0", "1",
        "n = int(input())\nheight = list(map(int, input().split()))[:n]\nleft, right = 0, n - 1\nleft_max = right_max = water = 0\nwhile left < right:\n    if height[left] < height[right]:\n        left_max = max(left_max, height[left])\n        water += left_max - height[left]\n        left += 1\n    else:\n        right_max = max(right_max, height[right])\n        water += right_max - height[right]\n        right -= 1\nprint(water)"),

    // =====================================================
    // 51–100: NEW ADVANCED INTERVIEW CHALLENGES
    // =====================================================

    P("median-two-sorted-arrays", "Median of Two Sorted Arrays", "Hard", "Binary Search",
        "Find the median of two sorted arrays in O(log(min(n,m))) time.",
        "2\n1 3\n1\n2", "2.0",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nm = int(input())\nb = list(map(int, input().split()))[:m]\nif len(a) > len(b):\n    a, b = b, a\nx, y = len(a), len(b)\nlo, hi = 0, x\nwhile lo <= hi:\n    i = (lo + hi) // 2\n    j = (x + y + 1) // 2 - i\n    al = a[i - 1] if i else float('-inf')\n    ar = a[i] if i < x else float('inf')\n    bl = b[j - 1] if j else float('-inf')\n    br = b[j] if j < y else float('inf')\n    if al <= br and bl <= ar:\n        if (x + y) % 2:\n            print(float(max(al, bl)))\n        else:\n            print((max(al, bl) + min(ar, br)) / 2)\n        break\n    elif al > br:\n        hi = i - 1\n    else:\n        lo = i + 1"),

    P("largest-rectangle-histogram", "Largest Rectangle in Histogram", "Hard", "Stacks",
        "Find the largest rectangular area that can be formed in a histogram.",
        "6\n2 1 5 6 2 3", "10",
        "n = int(input())\nh = list(map(int, input().split()))[:n]\nstack = []\nbest = 0\nfor i in range(n + 1):\n    current = h[i] if i < n else 0\n    while stack and h[stack[-1]] > current:\n        height = h[stack.pop()]\n        left = stack[-1] if stack else -1\n        best = max(best, height * (i - left - 1))\n    stack.append(i)\nprint(best)"),

    P("sliding-window-maximum", "Sliding Window Maximum", "Hard", "Sliding Window",
        "Find the maximum value in every contiguous window of size k.",
        "8\n1 3 -1 -3 5 3 6 7\n3", "3 3 5 5 6 7",
        "from collections import deque\nn = int(input())\na = list(map(int, input().split()))[:n]\nk = int(input())\nq = deque()\nresult = []\nfor i, value in enumerate(a):\n    while q and q[0] <= i - k:\n        q.popleft()\n    while q and a[q[-1]] <= value:\n        q.pop()\n    q.append(i)\n    if i >= k - 1:\n        result.append(a[q[0]])\nprint(*result)"),

    P("minimum-window-substring", "Minimum Window Substring", "Hard", "Strings",
        "Find the smallest substring of s containing every character of t, including duplicates.",
        "ADOBECODEBANC\nABC", "BANC",
        "from collections import Counter\ns = input().strip()\nt = input().strip()\nneed = Counter(t)\nmissing = len(t)\nleft = start = 0\nbest = float('inf')\nfor right, ch in enumerate(s):\n    if need[ch] > 0:\n        missing -= 1\n    need[ch] -= 1\n    while missing == 0:\n        if right - left + 1 < best:\n            best = right - left + 1\n            start = left\n        need[s[left]] += 1\n        if need[s[left]] > 0:\n            missing += 1\n        left += 1\nprint(s[start:start + best] if best != float('inf') else '')"),

    P("longest-palindromic-substring", "Longest Palindromic Substring", "Hard", "Strings",
        "Find the longest palindromic substring. Print the earliest one if lengths tie.",
        "babad", "bab",
        "s = input().strip()\nbest = ''\nfor center in range(len(s)):\n    for left, right in ((center, center), (center, center + 1)):\n        while left >= 0 and right < len(s) and s[left] == s[right]:\n            candidate = s[left:right + 1]\n            if len(candidate) > len(best):\n                best = candidate\n            left -= 1\n            right += 1\nprint(best)"),

    P("word-break", "Word Break", "Hard", "Dynamic Programming",
        "Determine whether a string can be segmented into dictionary words.",
        "leetcode\n2\nleet code", "True",
        "s = input().strip()\nn = int(input())\nwords = set()\nfor _ in range(n):\n    words.update(input().split())\ndp = [False] * (len(s) + 1)\ndp[0] = True\nfor i in range(1, len(s) + 1):\n    for j in range(i):\n        if dp[j] and s[j:i] in words:\n            dp[i] = True\n            break\nprint(dp[-1])"),

    P("longest-increasing-subsequence", "Longest Increasing Subsequence", "Hard", "Dynamic Programming",
        "Find the length of the longest strictly increasing subsequence in O(n log n).",
        "8\n10 9 2 5 3 7 101 18", "4",
        "from bisect import bisect_left\nn = int(input())\na = list(map(int, input().split()))[:n]\ntails = []\nfor value in a:\n    i = bisect_left(tails, value)\n    if i == len(tails):\n        tails.append(value)\n    else:\n        tails[i] = value\nprint(len(tails))"),

    P("n-queens", "N-Queens Problem", "Hard", "Backtracking",
        "Count the number of valid ways to place n queens on an n by n chessboard.",
        "4", "2",
        "n = int(input())\ncols = set()\ndiag1 = set()\ndiag2 = set()\ncount = 0\ndef solve(row):\n    global count\n    if row == n:\n        count += 1\n        return\n    for col in range(n):\n        if col in cols or row - col in diag1 or row + col in diag2:\n            continue\n        cols.add(col)\n        diag1.add(row - col)\n        diag2.add(row + col)\n        solve(row + 1)\n        cols.remove(col)\n        diag1.remove(row - col)\n        diag2.remove(row + col)\nsolve(0)\nprint(count)"),

    P("combination-sum", "Combination Sum", "Hard", "Backtracking",
        "Find all unique combinations that add up to the target. Each candidate can be reused.",
        "4\n2 3 6 7\n7", "[2, 2, 3] [7]",
        "n = int(input())\na = sorted(set(map(int, input().split())))\ntarget = int(input())\nresult = []\ndef search(start, remaining, path):\n    if remaining == 0:\n        result.append(path[:])\n        return\n    for i in range(start, len(a)):\n        if a[i] > remaining:\n            break\n        search(i, remaining - a[i], path + [a[i]])\nsearch(0, target, [])\nfor item in result:\n    print(item)"),

    P("permutations-unique", "Unique Permutations", "Hard", "Backtracking",
        "Generate all distinct permutations of an array that may contain duplicates.",
        "3\n1 1 2", "[1, 1, 2]\n[1, 2, 1]\n[2, 1, 1]",
        "from collections import Counter\nn = int(input())\na = list(map(int, input().split()))[:n]\ncounts = Counter(a)\nresult = []\ndef backtrack(path):\n    if len(path) == n:\n        result.append(path[:])\n        return\n    for value in sorted(counts):\n        if counts[value]:\n            counts[value] -= 1\n            backtrack(path + [value])\n            counts[value] += 1\nbacktrack([])\nfor item in result:\n    print(item)"),

    P("partition-equal-subset", "Partition Equal Subset Sum", "Hard", "Dynamic Programming",
        "Determine whether an array can be split into two subsets with equal sums.",
        "4\n1 5 11 5", "True",
        "n = int(input())\na = list(map(int, input().split()))[:n]\ntotal = sum(a)\nif total % 2:\n    print(False)\nelse:\n    target = total // 2\n    dp = {0}\n    for value in a:\n        dp |= {x + value for x in list(dp) if x + value <= target}\n    print(target in dp)"),

    P("matrix-chain-multiplication", "Matrix Chain Multiplication", "Hard", "Dynamic Programming",
        "Find the minimum scalar multiplications needed to multiply a chain of matrices.",
        "4\n10 20 30 40", "18000",
        "n = int(input())\np = list(map(int, input().split()))[:n]\ndp = [[0] * n for _ in range(n)]\nfor length in range(2, n):\n    for i in range(1, n - length + 1):\n        j = i + length - 1\n        dp[i][j] = float('inf')\n        for k in range(i, j):\n            cost = dp[i][k] + dp[k + 1][j] + p[i - 1] * p[k] * p[j]\n            dp[i][j] = min(dp[i][j], cost)\nprint(dp[1][n - 1] if n > 1 else 0)"),

    P("burst-balloons", "Burst Balloons", "Hard", "Dynamic Programming",
        "Maximize coins earned by bursting balloons in an optimal order.",
        "4\n3 1 5 8", "167",
        "n = int(input())\na = [1] + list(map(int, input().split()))[:n] + [1]\nn = len(a)\ndp = [[0] * n for _ in range(n)]\nfor length in range(2, n):\n    for left in range(n - length):\n        right = left + length\n        for last in range(left + 1, right):\n            dp[left][right] = max(dp[left][right], a[left] * a[last] * a[right] + dp[left][last] + dp[last][right])\nprint(dp[0][n - 1])"),

    P("minimum-path-sum", "Minimum Path Sum", "Hard", "Dynamic Programming",
        "Find the minimum sum path from the top-left to bottom-right of a grid. Only right and down moves are allowed.",
        "3 3\n1 3 1\n1 5 1\n4 2 1", "7",
        "m, n = map(int, input().split())\ngrid = [list(map(int, input().split())) for _ in range(m)]\ndp = [[0] * n for _ in range(m)]\nfor i in range(m):\n    for j in range(n):\n        if i == 0 and j == 0:\n            dp[i][j] = grid[i][j]\n        else:\n            top = dp[i - 1][j] if i else float('inf')\n            left = dp[i][j - 1] if j else float('inf')\n            dp[i][j] = grid[i][j] + min(top, left)\nprint(dp[-1][-1])"),

    P("distinct-subsequences", "Distinct Subsequences", "Hard", "Dynamic Programming",
        "Count how many distinct subsequences of s equal t.",
        "rabbbit\nrabbit", "3",
        "s = input().strip()\nt = input().strip()\ndp = [0] * (len(t) + 1)\ndp[0] = 1\nfor ch in s:\n    for j in range(len(t) - 1, -1, -1):\n        if ch == t[j]:\n            dp[j + 1] += dp[j]\nprint(dp[-1])"),

    P("stock-k-transactions", "Best Time to Buy and Sell Stock IV", "Hard", "Dynamic Programming",
        "Find the maximum profit using at most k stock transactions.",
        "2\n6\n3 2 6 5 0 3", "7",
        "k = int(input())\nn = int(input())\nprices = list(map(int, input().split()))[:n]\nif k >= n // 2:\n    print(sum(max(0, prices[i] - prices[i - 1]) for i in range(1, n)))\nelse:\n    buy = [float('-inf')] * (k + 1)\n    sell = [0] * (k + 1)\n    for price in prices:\n        for j in range(1, k + 1):\n            buy[j] = max(buy[j], sell[j - 1] - price)\n            sell[j] = max(sell[j], buy[j] + price)\n    print(sell[k])"),

    P("job-scheduling-profit", "Job Scheduling for Maximum Profit", "Hard", "Greedy",
        "Schedule non-overlapping jobs to maximize total profit. Input each job as start end profit.",
        "4\n1 3 50\n2 4 10\n3 5 40\n3 6 70", "120",
        "from bisect import bisect_right\nn = int(input())\njobs = [tuple(map(int, input().split())) for _ in range(n)]\njobs.sort(key=lambda x: x[1])\nends = [job[1] for job in jobs]\ndp = [0] * (n + 1)\nfor i, (start, end, profit) in enumerate(jobs, 1):\n    j = bisect_right(ends, start, 0, i - 1)\n    dp[i] = max(dp[i - 1], dp[j] + profit)\nprint(dp[n])"),

    P("dijkstra-shortest-path", "Dijkstra Shortest Path", "Hard", "Graphs",
        "Find shortest distances from a source in a weighted undirected graph. Edges are u v weight.",
        "4 5\n0 1 4\n0 2 1\n2 1 2\n1 3 1\n2 3 5\n0", "0 3 1 4",
        "import heapq\nn, m = map(int, input().split())\ngraph = [[] for _ in range(n)]\nfor _ in range(m):\n    u, v, w = map(int, input().split())\n    graph[u].append((v, w))\n    graph[v].append((u, w))\ns = int(input())\ndist = [float('inf')] * n\ndist[s] = 0\nheap = [(0, s)]\nwhile heap:\n    d, u = heapq.heappop(heap)\n    if d != dist[u]:\n        continue\n    for v, w in graph[u]:\n        if d + w < dist[v]:\n            dist[v] = d + w\n            heapq.heappush(heap, (dist[v], v))\nprint(*[x if x != float('inf') else -1 for x in dist])"),

    P("bellman-ford", "Bellman-Ford Algorithm", "Hard", "Graphs",
        "Find shortest paths from a source, supporting negative edges. Detect reachable negative cycles.",
        "4 5\n0 1 4\n0 2 5\n1 2 -2\n2 3 3\n1 3 4\n0", "0 4 2 5",
        "n, m = map(int, input().split())\nedges = [tuple(map(int, input().split())) for _ in range(m)]\ns = int(input())\nd = [float('inf')] * n\nd[s] = 0\nfor _ in range(n - 1):\n    changed = False\n    for u, v, w in edges:\n        if d[u] != float('inf') and d[u] + w < d[v]:\n            d[v] = d[u] + w\n            changed = True\n    if not changed:\n        break\nnegative = any(d[u] != float('inf') and d[u] + w < d[v] for u, v, w in edges)\nprint('Negative Cycle' if negative else ' '.join(str(x if x != float('inf') else -1) for x in d))"),

    P("topological-sort", "Topological Sorting", "Hard", "Graphs",
        "Return a topological ordering of a directed acyclic graph using Kahn's algorithm.",
        "4 3\n0 1\n0 2\n1 3", "0 1 2 3",
        "from collections import deque\nn, m = map(int, input().split())\ng = [[] for _ in range(n)]\nindegree = [0] * n\nfor _ in range(m):\n    u, v = map(int, input().split())\n    g[u].append(v)\n    indegree[v] += 1\nq = deque(i for i in range(n) if indegree[i] == 0)\norder = []\nwhile q:\n    u = q.popleft()\n    order.append(u)\n    for v in g[u]:\n        indegree[v] -= 1\n        if indegree[v] == 0:\n            q.append(v)\nprint(*order if len(order) == n else [-1])"),

    P("course-schedule", "Course Schedule", "Hard", "Graphs",
        "Determine whether all courses can be completed given prerequisite pairs. Pair a b means b before a.",
        "4 3\n1 0\n2 1\n3 2", "True",
        "from collections import deque\nn, m = map(int, input().split())\ng = [[] for _ in range(n)]\ndegree = [0] * n\nfor _ in range(m):\n    a, b = map(int, input().split())\n    g[b].append(a)\n    degree[a] += 1\nq = deque(i for i in range(n) if degree[i] == 0)\ncount = 0\nwhile q:\n    u = q.popleft()\n    count += 1\n    for v in g[u]:\n        degree[v] -= 1\n        if degree[v] == 0:\n            q.append(v)\nprint(count == n)"),

    P("strongly-connected-components", "Strongly Connected Components", "Hard", "Graphs",
        "Count strongly connected components in a directed graph using Kosaraju's algorithm.",
        "5 5\n0 1\n1 2\n2 0\n1 3\n3 4", "3",
        "n, m = map(int, input().split())\ng = [[] for _ in range(n)]\nrg = [[] for _ in range(n)]\nfor _ in range(m):\n    u, v = map(int, input().split())\n    g[u].append(v)\n    rg[v].append(u)\nseen = set()\norder = []\ndef dfs(u):\n    seen.add(u)\n    for v in g[u]:\n        if v not in seen:\n            dfs(v)\n    order.append(u)\nfor i in range(n):\n    if i not in seen:\n        dfs(i)\nseen.clear()\ncount = 0\ndef reverse_dfs(u):\n    seen.add(u)\n    for v in rg[u]:\n        if v not in seen:\n            reverse_dfs(v)\nfor u in reversed(order):\n    if u not in seen:\n        count += 1\n        reverse_dfs(u)\nprint(count)"),

    P("minimum-spanning-tree", "Minimum Spanning Tree", "Hard", "Graphs",
        "Find the total weight of a minimum spanning tree using Kruskal's algorithm.",
        "4 5\n0 1 10\n0 2 6\n0 3 5\n1 3 15\n2 3 4", "19",
        "n, m = map(int, input().split())\nedges = [tuple(map(int, input().split())) for _ in range(m)]\nedges.sort(key=lambda x: x[2])\nparent = list(range(n))\ndef find(x):\n    if parent[x] != x:\n        parent[x] = find(parent[x])\n    return parent[x]\ntotal = 0\nused = 0\nfor u, v, w in edges:\n    a, b = find(u), find(v)\n    if a != b:\n        parent[a] = b\n        total += w\n        used += 1\nprint(total if used == n - 1 else -1)"),

    P("articulation-points", "Articulation Points", "Hard", "Graphs",
        "Find all articulation points in an undirected graph using Tarjan's algorithm.",
        "5 5\n0 1\n1 2\n2 0\n1 3\n3 4", "1 3",
        "n, m = map(int, input().split())\ng = [[] for _ in range(n)]\nfor _ in range(m):\n    u, v = map(int, input().split())\n    g[u].append(v)\n    g[v].append(u)\ndisc = [-1] * n\nlow = [0] * n\nparent = [-1] * n\npoints = set()\ntimer = 0\ndef dfs(u):\n    global timer\n    disc[u] = low[u] = timer\n    timer += 1\n    children = 0\n    for v in g[u]:\n        if disc[v] == -1:\n            parent[v] = u\n            children += 1\n            dfs(v)\n            low[u] = min(low[u], low[v])\n            if parent[u] == -1 and children > 1:\n                points.add(u)\n            if parent[u] != -1 and low[v] >= disc[u]:\n                points.add(u)\n        elif v != parent[u]:\n            low[u] = min(low[u], disc[v])\nfor i in range(n):\n    if disc[i] == -1:\n        dfs(i)\nprint(*sorted(points))"),

    P("bridges-graph", "Bridges in a Graph", "Hard", "Graphs",
        "Find all bridge edges in an undirected graph using discovery and low-link times.",
        "5 5\n0 1\n1 2\n2 0\n1 3\n3 4", "(1, 3) (3, 4)",
        "n, m = map(int, input().split())\ng = [[] for _ in range(n)]\nfor _ in range(m):\n    u, v = map(int, input().split())\n    g[u].append(v)\n    g[v].append(u)\ndisc = [-1] * n\nlow = [0] * n\nbridges = []\ntimer = 0\ndef dfs(u, parent):\n    global timer\n    disc[u] = low[u] = timer\n    timer += 1\n    for v in g[u]:\n        if v == parent:\n            continue\n        if disc[v] == -1:\n            dfs(v, u)\n            low[u] = min(low[u], low[v])\n            if low[v] > disc[u]:\n                bridges.append(tuple(sorted((u, v))))\n        else:\n            low[u] = min(low[u], disc[v])\nfor i in range(n):\n    if disc[i] == -1:\n        dfs(i, -1)\nfor edge in sorted(bridges):\n    print(edge)"),

    P("floyd-warshall", "Floyd-Warshall Algorithm", "Hard", "Graphs",
        "Compute all-pairs shortest paths in a weighted directed graph. Use 99999 for no edge.",
        "3\n0 4 99999\n99999 0 2\n3 99999 0", "0 4 6\n5 0 2\n3 7 0",
        "n = int(input())\nd = [list(map(int, input().split())) for _ in range(n)]\nfor k in range(n):\n    for i in range(n):\n        for j in range(n):\n            d[i][j] = min(d[i][j], d[i][k] + d[k][j])\nfor row in d:\n    print(*row)"),

    P("alien-dictionary", "Alien Dictionary", "Hard", "Graphs",
        "Infer character ordering from a sorted alien-language dictionary.",
        "5\nwrt\nwrf\ner\nett\nrftt", "wertf",
        "n = int(input())\nwords = [input().strip() for _ in range(n)]\ng = {ch: set() for word in words for ch in word}\ndegree = {ch: 0 for ch in g}\nvalid = True\nfor a, b in zip(words, words[1:]):\n    if len(a) > len(b) and a.startswith(b):\n        valid = False\n        break\n    for x, y in zip(a, b):\n        if x != y:\n            if y not in g[x]:\n                g[x].add(y)\n                degree[y] += 1\n            break\nq = sorted(ch for ch in g if degree[ch] == 0)\norder = []\nwhile q:\n    ch = q.pop(0)\n    order.append(ch)\n    for nxt in sorted(g[ch]):\n        degree[nxt] -= 1\n        if degree[nxt] == 0:\n            q.append(nxt)\n            q.sort()\nprint(''.join(order) if valid and len(order) == len(g) else '')"),

    P("implement-trie", "Implement a Trie", "Hard", "Tries",
        "Insert words into a Trie and answer exact-word search queries. Input: word count, words, query count, queries.",
        "3\napple\napp\nbat\n3\napp\napple\nbatman", "True\nTrue\nFalse",
        "class Node:\n    def __init__(self):\n        self.children = {}\n        self.end = False\nroot = Node()\nn = int(input())\nfor _ in range(n):\n    word = input().strip()\n    node = root\n    for ch in word:\n        node = node.children.setdefault(ch, Node())\n    node.end = True\nq = int(input())\nfor _ in range(q):\n    word = input().strip()\n    node = root\n    for ch in word:\n        if ch not in node.children:\n            node = None\n            break\n        node = node.children[ch]\n    print(bool(node and node.end))"),

    P("median-data-stream", "Find Median from Data Stream", "Hard", "Heaps",
        "After each inserted number, print the current median using two heaps.",
        "5\n1 2 3 4 5", "1\n1.5\n2\n2.5\n3",
        "import heapq\nn = int(input())\na = list(map(int, input().split()))[:n]\nsmall = []\nlarge = []\nfor x in a:\n    heapq.heappush(small, -x)\n    heapq.heappush(large, -heapq.heappop(small))\n    if len(large) > len(small):\n        heapq.heappush(small, -heapq.heappop(large))\n    if len(small) > len(large):\n        print(float(-small[0]))\n    else:\n        print((-small[0] + large[0]) / 2)"),

    P("kth-largest-stream", "Kth Largest Element in a Stream", "Hard", "Heaps",
        "For each new number, print the kth largest value seen so far, or -1 if fewer than k values exist.",
        "3\n6\n4 5 8 2 3 10", "-1\n4\n4\n4\n4\n5",
        "import heapq\nk = int(input())\nn = int(input())\na = list(map(int, input().split()))[:n]\nh = []\nfor x in a:\n    heapq.heappush(h, x)\n    if len(h) > k:\n        heapq.heappop(h)\n    print(h[0] if len(h) == k else -1)"),

    P("lru-cache", "LRU Cache Design", "Hard", "Data Structures",
        "Implement an LRU cache. Input: capacity, operation count, then GET key or PUT key value.",
        "2\n5\nPUT 1 10\nPUT 2 20\nGET 1\nPUT 3 30\nGET 2", "10\n-1",
        "from collections import OrderedDict\ncapacity = int(input())\nq = int(input())\ncache = OrderedDict()\nfor _ in range(q):\n    parts = input().split()\n    if parts[0] == 'GET':\n        key = int(parts[1])\n        if key not in cache:\n            print(-1)\n        else:\n            cache.move_to_end(key)\n            print(cache[key])\n    else:\n        key, value = int(parts[1]), int(parts[2])\n        if key in cache:\n            cache.move_to_end(key)\n        cache[key] = value\n        if len(cache) > capacity:\n            cache.popitem(last=False)"),

    P("lfu-cache", "LFU Cache Design", "Hard", "Data Structures",
        "Implement an LFU cache with least-recently-used tie breaking. Input: capacity, operation count, GET/PUT operations.",
        "2\n5\nPUT 1 10\nPUT 2 20\nGET 1\nPUT 3 30\nGET 2", "10\n-1",
        "from collections import defaultdict, OrderedDict\ncapacity = int(input())\nq = int(input())\nvalues = {}\nfreq = defaultdict(int)\nbuckets = defaultdict(OrderedDict)\nminimum = 0\ndef touch(key):\n    global minimum\n    f = freq[key]\n    del buckets[f][key]\n    if not buckets[f] and minimum == f:\n        minimum += 1\n    freq[key] += 1\n    buckets[f + 1][key] = None\nfor _ in range(q):\n    p = input().split()\n    if p[0] == 'GET':\n        key = int(p[1])\n        if key not in values:\n            print(-1)\n        else:\n            print(values[key])\n            touch(key)\n    else:\n        key, value = int(p[1]), int(p[2])\n        if capacity == 0:\n            continue\n        if key in values:\n            values[key] = value\n            touch(key)\n        else:\n            if len(values) == capacity:\n                old, _ = buckets[minimum].popitem(last=False)\n                del values[old]\n                del freq[old]\n            values[key] = value\n            freq[key] = 1\n            buckets[1][key] = None\n            minimum = 1"),

    P("segment-tree-range-sum", "Segment Tree Range Sum", "Hard", "Data Structures",
        "Build a segment tree and answer range-sum queries. Input: n, array, q, then l r queries.",
        "5\n1 3 5 7 9\n2\n1 3\n0 4", "15\n25",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nsize = 1\nwhile size < n:\n    size *= 2\ntree = [0] * (2 * size)\nfor i, x in enumerate(a):\n    tree[size + i] = x\nfor i in range(size - 1, 0, -1):\n    tree[i] = tree[2 * i] + tree[2 * i + 1]\ndef query(left, right):\n    left += size\n    right += size + 1\n    total = 0\n    while left < right:\n        if left % 2:\n            total += tree[left]\n            left += 1\n        if right % 2:\n            right -= 1\n            total += tree[right]\n        left //= 2\n        right //= 2\n    return total\nq = int(input())\nfor _ in range(q):\n    l, r = map(int, input().split())\n    print(query(l, r))"),

    P("fenwick-tree", "Fenwick Tree / Binary Indexed Tree", "Hard", "Data Structures",
        "Build a Fenwick tree and answer prefix-sum queries. Input: n, array, q, then prefix endpoints.",
        "5\n1 2 3 4 5\n3\n1\n3\n5", "1\n6\n15",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nbit = [0] * (n + 1)\ndef add(i, value):\n    i += 1\n    while i <= n:\n        bit[i] += value\n        i += i & -i\ndef prefix(i):\n    total = 0\n    i += 1\n    while i > 0:\n        total += bit[i]\n        i -= i & -i\n    return total\nfor i, x in enumerate(a):\n    add(i, x)\nq = int(input())\nfor _ in range(q):\n    print(prefix(int(input()) - 1))"),

    P("union-find-components", "Union Find / Connected Components", "Hard", "Data Structures",
        "Use Disjoint Set Union to join vertices and count connected components.",
        "5 3\n0 1\n1 2\n3 4", "2",
        "n, m = map(int, input().split())\nparent = list(range(n))\nrank = [0] * n\ndef find(x):\n    if parent[x] != x:\n        parent[x] = find(parent[x])\n    return parent[x]\ndef union(a, b):\n    a, b = find(a), find(b)\n    if a == b:\n        return\n    if rank[a] < rank[b]:\n        a, b = b, a\n    parent[b] = a\n    if rank[a] == rank[b]:\n        rank[a] += 1\nfor _ in range(m):\n    u, v = map(int, input().split())\n    union(u, v)\nprint(len({find(i) for i in range(n)}))"),

    P("minimum-refueling-stops", "Minimum Number of Refueling Stops", "Hard", "Greedy",
        "Find the minimum refueling stops needed to reach the target. Stations are position and fuel pairs.",
        "100\n10\n4\n10 60\n20 30\n30 30\n60 40", "2",
        "target = int(input())\nstart = int(input())\nn = int(input())\nstations = [tuple(map(int, input().split())) for _ in range(n)]\nimport heapq\nstations.sort()\nheap = []\nfuel = start\nposition = 0\nstops = 0\ni = 0\nwhile fuel < target:\n    while i < n and stations[i][0] <= fuel:\n        heapq.heappush(heap, -stations[i][1])\n        i += 1\n    if not heap:\n        stops = -1\n        break\n    fuel += -heapq.heappop(heap)\n    stops += 1\nprint(stops)"),

    P("jump-game-ii", "Jump Game II", "Hard", "Greedy",
        "Find the minimum number of jumps needed to reach the last array index. Print -1 if impossible.",
        "5\n2 3 1 1 4", "2",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nif n <= 1:\n    print(0)\nelse:\n    jumps = end = farthest = 0\n    for i in range(n - 1):\n        farthest = max(farthest, i + a[i])\n        if i == end:\n            if farthest == end:\n                jumps = -1\n                break\n            jumps += 1\n            end = farthest\n            if end >= n - 1:\n                break\n    print(jumps)"),

    P("candy-distribution", "Candy Distribution", "Hard", "Greedy",
        "Give each child at least one candy and more than neighbors with lower ratings. Minimize total candies.",
        "3\n1 0 2", "5",
        "n = int(input())\nr = list(map(int, input().split()))[:n]\nc = [1] * n\nfor i in range(1, n):\n    if r[i] > r[i - 1]:\n        c[i] = c[i - 1] + 1\nfor i in range(n - 2, -1, -1):\n    if r[i] > r[i + 1]:\n        c[i] = max(c[i], c[i + 1] + 1)\nprint(sum(c))"),

    P("maximum-xor-pair", "Maximum XOR of Two Numbers", "Hard", "Bit Manipulation",
        "Find the maximum XOR value obtainable from any pair of array elements.",
        "6\n3 10 5 25 2 8", "28",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nmask = answer = 0\nfor bit in range(31, -1, -1):\n    mask |= 1 << bit\n    prefixes = {x & mask for x in a}\n    candidate = answer | (1 << bit)\n    if any((candidate ^ p) in prefixes for p in prefixes):\n        answer = candidate\nprint(answer)"),

    P("count-smaller-after-self", "Count Smaller Numbers After Self", "Hard", "Sorting",
        "For each element, count how many later elements are strictly smaller.",
        "5\n5 2 6 1 3", "3 1 2 0 0",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nvalues = sorted(set(a))\nrank = {v: i + 1 for i, v in enumerate(values)}\nbit = [0] * (len(values) + 1)\ndef add(i):\n    while i < len(bit):\n        bit[i] += 1\n        i += i & -i\ndef query(i):\n    total = 0\n    while i:\n        total += bit[i]\n        i -= i & -i\n    return total\nans = []\nfor x in reversed(a):\n    r = rank[x]\n    ans.append(query(r - 1))\n    add(r)\nprint(*reversed(ans))"),

    P("reverse-pairs", "Reverse Pairs", "Hard", "Sorting",
        "Count pairs i less than j where nums[i] is greater than twice nums[j].",
        "5\n1 3 2 3 1", "2",
        "n = int(input())\na = list(map(int, input().split()))[:n]\ndef sort_count(arr):\n    if len(arr) <= 1:\n        return arr, 0\n    mid = len(arr) // 2\n    left, x = sort_count(arr[:mid])\n    right, y = sort_count(arr[mid:])\n    count = x + y\n    j = 0\n    for value in left:\n        while j < len(right) and value > 2 * right[j]:\n            j += 1\n        count += j\n    merged = []\n    i = j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            merged.append(left[i])\n            i += 1\n        else:\n            merged.append(right[j])\n            j += 1\n    return merged + left[i:] + right[j:], count\nprint(sort_count(a)[1])"),

    P("maximal-rectangle", "Maximal Rectangle in Binary Matrix", "Hard", "Dynamic Programming",
        "Find the largest rectangle containing only 1s in a binary matrix.",
        "4 5\n1 0 1 0 0\n1 0 1 1 1\n1 1 1 1 1\n1 0 0 1 0", "6",
        "rows, cols = map(int, input().split())\ngrid = [input().split() for _ in range(rows)]\nheights = [0] * cols\nbest = 0\nfor row in grid:\n    for j in range(cols):\n        heights[j] = heights[j] + 1 if row[j] == '1' else 0\n    stack = []\n    for i in range(cols + 1):\n        current = heights[i] if i < cols else 0\n        while stack and heights[stack[-1]] > current:\n            h = heights[stack.pop()]\n            left = stack[-1] if stack else -1\n            best = max(best, h * (i - left - 1))\n        stack.append(i)\nprint(best)"),

    P("sudoku-solver", "Sudoku Solver", "Hard", "Backtracking",
        "Solve a 9x9 Sudoku puzzle. Input 9 rows of digits; use 0 for empty cells.",
        "530070000\n600195000\n098000060\n800060003\n400803001\n700020006\n060000280\n000419005\n000080079", "534678912\n672195348\n198342567\n859761423\n426853791\n713924856\n961537284\n287419635\n345286179",
        "board = [list(map(int, input().strip())) for _ in range(9)]\nrows = [set() for _ in range(9)]\ncols = [set() for _ in range(9)]\nboxes = [set() for _ in range(9)]\nempty = []\nfor r in range(9):\n    for c in range(9):\n        v = board[r][c]\n        if v:\n            rows[r].add(v)\n            cols[c].add(v)\n            boxes[(r // 3) * 3 + c // 3].add(v)\n        else:\n            empty.append((r, c))\ndef solve(pos=0):\n    if pos == len(empty):\n        return True\n    r, c = empty[pos]\n    b = (r // 3) * 3 + c // 3\n    for v in range(1, 10):\n        if v not in rows[r] and v not in cols[c] and v not in boxes[b]:\n            board[r][c] = v\n            rows[r].add(v)\n            cols[c].add(v)\n            boxes[b].add(v)\n            if solve(pos + 1):\n                return True\n            rows[r].remove(v)\n            cols[c].remove(v)\n            boxes[b].remove(v)\n            board[r][c] = 0\n    return False\nif solve():\n    for row in board:\n        print(''.join(map(str, row)))\nelse:\n    print('No solution')"),

    P("word-ladder", "Word Ladder", "Hard", "Graphs",
        "Find the shortest transformation sequence length where one letter changes at a time and each word is in the dictionary.",
        "hit\ncog\n6\nhot dot dog lot log cog", "5",
        "from collections import deque, defaultdict\nbegin = input().strip()\nend = input().strip()\nn = int(input())\nwords = set(input().split())\nif end not in words:\n    print(0)\nelse:\n    patterns = defaultdict(list)\n    for word in words | {begin}:\n        for i in range(len(word)):\n            patterns[word[:i] + '*' + word[i + 1:]].append(word)\n    q = deque([(begin, 1)])\n    seen = {begin}\n    answer = 0\n    while q:\n        word, distance = q.popleft()\n        if word == end:\n            answer = distance\n            break\n        for i in range(len(word)):\n            key = word[:i] + '*' + word[i + 1:]\n            for nxt in patterns[key]:\n                if nxt not in seen:\n                    seen.add(nxt)\n                    q.append((nxt, distance + 1))\n    print(answer)"),

    P("regular-expression-matching", "Regular Expression Matching", "Hard", "Dynamic Programming",
        "Implement full-string regex matching where dot matches any character and star means zero or more of the preceding character.",
        "aab\nc*a*b", "True",
        "s = input().strip()\np = input().strip()\ndp = [[False] * (len(p) + 1) for _ in range(len(s) + 1)]\ndp[0][0] = True\nfor j in range(2, len(p) + 1):\n    if p[j - 1] == '*':\n        dp[0][j] = dp[0][j - 2]\nfor i in range(1, len(s) + 1):\n    for j in range(1, len(p) + 1):\n        if p[j - 1] == '.' or p[j - 1] == s[i - 1]:\n            dp[i][j] = dp[i - 1][j - 1]\n        elif p[j - 1] == '*' and j >= 2:\n            dp[i][j] = dp[i][j - 2]\n            if p[j - 2] == '.' or p[j - 2] == s[i - 1]:\n                dp[i][j] = dp[i][j] or dp[i - 1][j]\nprint(dp[-1][-1])"),

    P("wildcard-matching", "Wildcard Matching", "Hard", "Dynamic Programming",
        "Match an entire string against a pattern where ? matches one character and * matches any sequence.",
        "adceb\n*a*b", "True",
        "s = input().strip()\np = input().strip()\nprev = [False] * (len(p) + 1)\nprev[0] = True\nfor j in range(1, len(p) + 1):\n    prev[j] = prev[j - 1] and p[j - 1] == '*'\nfor ch in s:\n    curr = [False] * (len(p) + 1)\n    for j, token in enumerate(p, 1):\n        if token == '*':\n            curr[j] = curr[j - 1] or prev[j]\n        elif token == '?' or token == ch:\n            curr[j] = prev[j - 1]\n    prev = curr\nprint(prev[-1])"),

    P("subset-sum", "Subset Sum Problem", "Hard", "Dynamic Programming",
        "Determine whether any subset of the array adds up to the target sum.",
        "6\n3 34 4 12 5 2\n9", "True",
        "n = int(input())\na = list(map(int, input().split()))[:n]\ntarget = int(input())\npossible = {0}\nfor value in a:\n    possible |= {x + value for x in possible}\nprint(target in possible)"),

    P("gas-station-circuit", "Gas Station Circuit", "Hard", "Greedy",
        "Find the starting gas station index to complete a circular route, or -1 if impossible.",
        "5\n1 2 3 4 5\n3 4 5 1 2", "3",
        "n = int(input())\ngas = list(map(int, input().split()))[:n]\ncost = list(map(int, input().split()))[:n]\ntotal = tank = start = 0\nfor i in range(n):\n    diff = gas[i] - cost[i]\n    total += diff\n    tank += diff\n    if tank < 0:\n        start = i + 1\n        tank = 0\nprint(start if total >= 0 else -1)"),

    P("longest-consecutive-sequence", "Longest Consecutive Sequence", "Hard", "Arrays",
        "Find the length of the longest consecutive integer sequence in O(n) expected time.",
        "6\n100 4 200 1 3 2", "4",
        "n = int(input())\na = set(map(int, input().split()))\nbest = 0\nfor x in a:\n    if x - 1 not in a:\n        y = x\n        while y in a:\n            y += 1\n        best = max(best, y - x)\nprint(best)"),

    P("rotate-matrix", "Rotate Matrix 90 Degrees", "Hard", "Arrays",
        "Rotate an n by n matrix 90 degrees clockwise in place conceptually.",
        "3\n1 2 3\n4 5 6\n7 8 9", "7 4 1\n8 5 2\n9 6 3",
        "n = int(input())\na = [list(map(int, input().split())) for _ in range(n)]\nrotated = [list(row) for row in zip(*a[::-1])]\nfor row in rotated:\n    print(*row)"),

    P("search-rotated-array", "Search in Rotated Sorted Array", "Hard", "Binary Search",
        "Find the index of a target in a rotated sorted array with distinct values.",
        "7\n4 5 6 7 0 1 2\n0", "4",
        "n = int(input())\na = list(map(int, input().split()))[:n]\ntarget = int(input())\nleft, right = 0, n - 1\nanswer = -1\nwhile left <= right:\n    mid = (left + right) // 2\n    if a[mid] == target:\n        answer = mid\n        break\n    if a[left] <= a[mid]:\n        if a[left] <= target < a[mid]:\n            right = mid - 1\n        else:\n            left = mid + 1\n    else:\n        if a[mid] < target <= a[right]:\n            left = mid + 1\n        else:\n            right = mid - 1\nprint(answer)"),

    P("find-median-matrix", "Median in a Row-Wise Sorted Matrix", "Hard", "Binary Search",
        "Find the median of a matrix where each row is sorted and the total number of elements is odd.",
        "3 3\n1 3 5\n2 6 9\n3 6 9", "5",
        "r, c = map(int, input().split())\na = [list(map(int, input().split())) for _ in range(r)]\nlo = min(row[0] for row in a)\nhi = max(row[-1] for row in a)\nneed = (r * c + 1) // 2\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    count = sum(__import__('bisect').bisect_right(row, mid) for row in a)\n    if count < need:\n        lo = mid + 1\n    else:\n        hi = mid\nprint(lo)"),

    P("minimum-number-of-arrows", "Minimum Arrows to Burst Balloons", "Hard", "Greedy",
        "Find the minimum number of arrows needed to burst all intervals.",
        "4\n10 16\n2 8\n1 6\n7 12", "2",
        "n = int(input())\nintervals = [tuple(map(int, input().split())) for _ in range(n)]\nintervals.sort(key=lambda x: x[1])\narrows = 0\nposition = None\nfor start, end in intervals:\n    if position is None or start > position:\n        arrows += 1\n        position = end\nprint(arrows)"),

    P("minimum-interval-removals", "Non-overlapping Intervals", "Hard", "Greedy",
        "Find the minimum number of intervals to remove so that the remaining intervals do not overlap.",
        "4\n1 2\n2 3\n3 4\n1 3", "1",
        "n = int(input())\na = [tuple(map(int, input().split())) for _ in range(n)]\na.sort(key=lambda x: x[1])\nremoved = 0\nend = float('-inf')\nfor start, finish in a:\n    if start < end:\n        removed += 1\n    else:\n        end = finish\nprint(removed)"),

    P("merge-intervals", "Merge Overlapping Intervals", "Hard", "Intervals",
        "Merge all overlapping intervals and print the resulting disjoint intervals.",
        "4\n1 3\n2 6\n8 10\n15 18", "1 6\n8 10\n15 18",
        "n = int(input())\na = sorted(tuple(map(int, input().split())) for _ in range(n))\nmerged = []\nfor start, end in a:\n    if not merged or start > merged[-1][1]:\n        merged.append([start, end])\n    else:\n        merged[-1][1] = max(merged[-1][1], end)\nfor start, end in merged:\n    print(start, end)"),

    P("minimum-jumps-reach-end", "Minimum Jumps to Reach End", "Hard", "Greedy",
        "Find the minimum jumps to reach the last index where each value is the maximum jump length.",
        "6\n2 3 1 1 4 2", "3",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nif n <= 1:\n    print(0)\nelse:\n    jumps = 0\n    current_end = farthest = 0\n    possible = True\n    for i in range(n - 1):\n        farthest = max(farthest, i + a[i])\n        if i == current_end:\n            if farthest == current_end:\n                possible = False\n                break\n            jumps += 1\n            current_end = farthest\n            if current_end >= n - 1:\n                break\n    print(jumps if possible else -1)"),

    P("minimum-insertions-palindrome", "Minimum Insertions to Make a String Palindrome", "Hard", "Dynamic Programming",
        "Find the minimum number of character insertions needed to make a string a palindrome.",
        "mbadm", "2",
        "s = input().strip()\nt = s[::-1]\nn = len(s)\ndp = [0] * (n + 1)\nfor ch in s:\n    current = [0] * (n + 1)\n    for j in range(1, n + 1):\n        if ch == t[j - 1]:\n            current[j] = dp[j - 1] + 1\n        else:\n            current[j] = max(dp[j], current[j - 1])\n    dp = current\nprint(n - dp[n])"),

    P("longest-valid-parentheses", "Longest Valid Parentheses", "Hard", "Stacks",
        "Find the length of the longest valid parentheses substring.",
        "(()", "2",
        "s = input().strip()\nstack = [-1]\nbest = 0\nfor i, ch in enumerate(s):\n    if ch == '(':\n        stack.append(i)\n    else:\n        stack.pop()\n        if not stack:\n            stack.append(i)\n        else:\n            best = max(best, i - stack[-1])\nprint(best)"),

    P("decode-ways", "Decode Ways", "Hard", "Dynamic Programming",
        "Count ways to decode a digit string where 1 maps to A and 26 maps to Z.",
        "226", "3",
        "s = input().strip()\nif not s or s[0] == '0':\n    print(0)\nelse:\n    prev2 = prev1 = 1\n    for i in range(1, len(s)):\n        current = 0\n        if s[i] != '0':\n            current += prev1\n        if 10 <= int(s[i - 1:i + 1]) <= 26:\n            current += prev2\n        prev2, prev1 = prev1, current\n    print(prev1)"),

    P("minimum-edit-distance-advanced", "Minimum Edit Distance — Optimized", "Hard", "Dynamic Programming",
        "Calculate edit distance using a space-optimized dynamic programming approach.",
        "horse\nros", "3",
        "a = input().strip()\nb = input().strip()\nif len(a) < len(b):\n    a, b = b, a\nprev = list(range(len(b) + 1))\nfor i, ca in enumerate(a, 1):\n    curr = [i]\n    for j, cb in enumerate(b, 1):\n        if ca == cb:\n            curr.append(prev[j - 1])\n        else:\n            curr.append(1 + min(prev[j], curr[j - 1], prev[j - 1]))\n    prev = curr\nprint(prev[-1])"),

    P("kth-smallest-matrix", "Kth Smallest Element in Sorted Matrix", "Hard", "Heaps",
        "Find the kth smallest element in a matrix whose rows and columns are sorted.",
        "3 3\n1 5 9\n10 11 13\n12 13 15\n8", "13",
        "import heapq\nn, m = map(int, input().split())\na = [list(map(int, input().split())) for _ in range(n)]\nk = int(input())\nh = [(a[i][0], i, 0) for i in range(n)]\nheapq.heapify(h)\nanswer = -1\nfor _ in range(k):\n    value, r, c = heapq.heappop(h)\n    answer = value\n    if c + 1 < m:\n        heapq.heappush(h, (a[r][c + 1], r, c + 1))\nprint(answer)"),

    P("reorganize-string", "Reorganize String", "Hard", "Heaps",
        "Rearrange characters so that no two adjacent characters are equal. Print an empty string if impossible.",
        "aab", "aba",
        "from collections import Counter\nimport heapq\ns = input().strip()\nh = [(-count, ch) for ch, count in Counter(s).items()]\nheapq.heapify(h)\nresult = []\nprevious = (0, '')\nwhile h:\n    count, ch = heapq.heappop(h)\n    result.append(ch)\n    if previous[0] < 0:\n        heapq.heappush(h, previous)\n    count += 1\n    previous = (count, ch)\nprint(''.join(result) if len(result) == len(s) else '')"),

    P("shortest-common-supersequence", "Shortest Common Supersequence", "Hard", "Dynamic Programming",
        "Find the length of the shortest string that contains both input strings as subsequences.",
        "abac\ncab", "5",
        "a = input().strip()\nb = input().strip()\ndp = [0] * (len(b) + 1)\nfor i in range(len(a) + 1):\n    curr = [0] * (len(b) + 1)\n    for j in range(len(b) + 1):\n        if i == 0:\n            curr[j] = j\n        elif j == 0:\n            curr[j] = i\n        elif a[i - 1] == b[j - 1]:\n            curr[j] = 1 + dp[j - 1]\n        else:\n            curr[j] = 1 + min(dp[j], curr[j - 1])\n    dp = curr\nprint(dp[-1])"),

    P("max-product-subarray", "Maximum Product Subarray", "Hard", "Arrays",
        "Find the maximum product of a contiguous subarray.",
        "4\n2 3 -2 4", "6",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nif not a:\n    print(0)\nelse:\n    high = low = best = a[0]\n    for x in a[1:]:\n        if x < 0:\n            high, low = low, high\n        high = max(x, high * x)\n        low = min(x, low * x)\n        best = max(best, high)\n    print(best)"),

    P("minimum-size-subarray", "Minimum Size Subarray Sum", "Hard", "Sliding Window",
        "Find the minimum length of a contiguous subarray whose sum is at least the target. Print 0 if none exists.",
        "7\n2 3 1 2 4 3", "2",
        "target = int(input())\nn = int(input())\na = list(map(int, input().split()))[:n]\nleft = total = 0\nbest = n + 1\nfor right, x in enumerate(a):\n    total += x\n    while total >= target:\n        best = min(best, right - left + 1)\n        total -= a[left]\n        left += 1\nprint(best if best <= n else 0)"),

    P("find-duplicate-number", "Find the Duplicate Number", "Hard", "Arrays",
        "Find the repeated number in an array of n+1 integers using Floyd's cycle detection.",
        "5\n1 3 4 2 2", "2",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nslow = fast = a[0]\nwhile True:\n    slow = a[slow]\n    fast = a[a[fast]]\n    if slow == fast:\n        break\nslow = a[0]\nwhile slow != fast:\n    slow = a[slow]\n    fast = a[fast]\nprint(slow)"),

    P("next-permutation", "Next Permutation", "Hard", "Arrays",
        "Transform an array into its next lexicographically greater permutation. Wrap to the smallest if necessary.",
        "3\n1 2 3", "1 3 2",
        "n = int(input())\na = list(map(int, input().split()))[:n]\ni = n - 2\nwhile i >= 0 and a[i] >= a[i + 1]:\n    i -= 1\nif i >= 0:\n    j = n - 1\n    while a[j] <= a[i]:\n        j -= 1\n    a[i], a[j] = a[j], a[i]\na[i + 1:] = reversed(a[i + 1:])\nprint(*a)"),

    P("spiral-matrix", "Spiral Matrix Traversal", "Hard", "Arrays",
        "Print all matrix elements in clockwise spiral order.",
        "3 3\n1 2 3\n4 5 6\n7 8 9", "1 2 3 6 9 8 7 4 5",
        "m, n = map(int, input().split())\na = [list(map(int, input().split())) for _ in range(m)]\ntop, bottom, left, right = 0, m - 1, 0, n - 1\nresult = []\nwhile top <= bottom and left <= right:\n    result.extend(a[top][left:right + 1])\n    top += 1\n    for i in range(top, bottom + 1):\n        result.append(a[i][right])\n    right -= 1\n    if top <= bottom:\n        result.extend(a[bottom][right:left - 1:-1])\n        bottom -= 1\n    if left <= right:\n        for i in range(bottom, top - 1, -1):\n            result.append(a[i][left])\n        left += 1\nprint(*result)"),

    P("minimum-window-sort", "Shortest Unsorted Continuous Subarray", "Hard", "Arrays",
        "Find the length of the shortest continuous subarray that must be sorted to make the whole array sorted.",
        "5\n2 6 4 8 10", "3",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nleft = 0\nwhile left < n - 1 and a[left] <= a[left + 1]:\n    left += 1\nif left == n - 1:\n    print(0)\nelse:\n    right = n - 1\n    while right > 0 and a[right] >= a[right - 1]:\n        right -= 1\n    low, high = min(a[left:right + 1]), max(a[left:right + 1])\n    while left > 0 and a[left - 1] > low:\n        left -= 1\n    while right < n - 1 and a[right + 1] < high:\n        right += 1\n    print(right - left + 1)"),

    P("minimum-cost-connect-points", "Minimum Cost to Connect Points", "Hard", "Graphs",
        "Connect all points with minimum total Manhattan distance using Prim's algorithm.",
        "4\n0 0\n2 2\n3 10\n5 2", "20",
        "n = int(input())\np = [tuple(map(int, input().split())) for _ in range(n)]\nused = [False] * n\ndist = [float('inf')] * n\ndist[0] = 0\ntotal = 0\nfor _ in range(n):\n    u = min((dist[i], i) for i in range(n) if not used[i])[1]\n    used[u] = True\n    total += dist[u]\n    for v in range(n):\n        if not used[v]:\n            cost = abs(p[u][0] - p[v][0]) + abs(p[u][1] - p[v][1])\n            dist[v] = min(dist[v], cost)\nprint(total)"),

    P("minimum-number-of-swaps", "Minimum Swaps to Sort Array", "Hard", "Sorting",
        "Find the minimum number of swaps required to sort an array of distinct integers.",
        "4\n4 3 2 1", "2",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nordered = sorted((value, i) for i, value in enumerate(a))\nvisited = [False] * n\nswaps = 0\nfor i in range(n):\n    if visited[i] or ordered[i][1] == i:\n        continue\n    cycle = 0\n    j = i\n    while not visited[j]:\n        visited[j] = True\n        j = ordered[j][1]\n        cycle += 1\n    swaps += cycle - 1\nprint(swaps)"),

    P("maximum-sum-circular-subarray", "Maximum Sum Circular Subarray", "Hard", "Arrays",
        "Find the maximum subarray sum when the array is circular.",
        "3\n5 -3 5", "10",
        "n = int(input())\na = list(map(int, input().split()))[:n]\ntotal = sum(a)\nmax_end = min_end = 0\nmax_sum = float('-inf')\nmin_sum = float('inf')\nfor x in a:\n    max_end = max(x, max_end + x)\n    max_sum = max(max_sum, max_end)\n    min_end = min(x, min_end + x)\n    min_sum = min(min_sum, min_end)\nprint(max_sum if max_sum < 0 else max(max_sum, total - min_sum))"),

    P("longest-repeating-character-replacement", "Longest Repeating Character Replacement", "Hard", "Sliding Window",
        "Find the longest substring that can be made of one repeating character after at most k replacements.",
        "ABAB\n2", "4",
        "s = input().strip()\nk = int(input())\nfrom collections import defaultdict\ncount = defaultdict(int)\nleft = best = max_count = 0\nfor right, ch in enumerate(s):\n    count[ch] += 1\n    max_count = max(max_count, count[ch])\n    while right - left + 1 - max_count > k:\n        count[s[left]] -= 1\n        left += 1\n    best = max(best, right - left + 1)\nprint(best)"),

    P("minimum-number-of-coins", "Minimum Coins — Greedy and DP", "Hard", "Dynamic Programming",
        "Find the minimum number of coins needed to form an amount, using the given denominations.",
        "3\n1 3 4\n6", "2",
        "n = int(input())\ncoins = list(map(int, input().split()))[:n]\namount = int(input())\ndp = [float('inf')] * (amount + 1)\ndp[0] = 0\nfor value in range(1, amount + 1):\n    for coin in coins:\n        if coin <= value:\n            dp[value] = min(dp[value], dp[value - coin] + 1)\nprint(dp[amount] if dp[amount] != float('inf') else -1)"),

    P("word-search-board", "Word Search in a Matrix", "Hard", "Backtracking",
        "Determine whether a word exists in a character grid by moving horizontally or vertically without reusing cells.",
        "3 4\nABCE\nSFCS\nADEE\nABCCED", "True",
        "m, n = map(int, input().split())\ngrid = [list(input().strip()) for _ in range(m)]\nword = input().strip()\ndef dfs(r, c, i):\n    if i == len(word):\n        return True\n    if r < 0 or c < 0 or r >= m or c >= n or grid[r][c] != word[i]:\n        return False\n    ch = grid[r][c]\n    grid[r][c] = '#'\n    found = any(dfs(r + dr, c + dc, i + 1) for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)))\n    grid[r][c] = ch\n    return found\nprint(any(dfs(r, c, 0) for r in range(m) for c in range(n)))"),

    P("palindrome-partitioning", "Palindrome Partitioning", "Hard", "Backtracking",
        "Print all ways to partition a string so that every substring is a palindrome.",
        "aab", "['a', 'a', 'b']\n['aa', 'b']",
        "s = input().strip()\nresult = []\ndef backtrack(start, path):\n    if start == len(s):\n        result.append(path[:])\n        return\n    for end in range(start + 1, len(s) + 1):\n        part = s[start:end]\n        if part == part[::-1]:\n            backtrack(end, path + [part])\nbacktrack(0, [])\nfor item in result:\n    print(item)"),

    P("combination-sum-ii", "Combination Sum II", "Hard", "Backtracking",
        "Find unique combinations that sum to target. Each array element may be used only once.",
        "7\n10 1 2 7 6 1 5\n8", "[1, 1, 6]\n[1, 2, 5]\n[1, 7]\n[2, 6]",
        "n = int(input())\na = sorted(map(int, input().split()))[:n]\ntarget = int(input())\nresult = []\ndef backtrack(start, remaining, path):\n    if remaining == 0:\n        result.append(path[:])\n        return\n    for i in range(start, n):\n        if i > start and a[i] == a[i - 1]:\n            continue\n        if a[i] > remaining:\n            break\n        backtrack(i + 1, remaining - a[i], path + [a[i]])\nbacktrack(0, target, [])\nfor item in result:\n    print(item)"),

    P("minimum-cost-stairs", "Minimum Cost Climbing Stairs", "Hard", "Dynamic Programming",
        "Find the minimum cost to reach the top when you can climb one or two steps.",
        "3\n10 15 20", "15",
        "n = int(input())\ncost = list(map(int, input().split()))[:n]\na = b = 0\nfor i in range(2, n + 1):\n    a, b = b, min(b + cost[i - 1], a + cost[i - 2])\nprint(b)"),

    P("house-robber-ii", "House Robber II", "Hard", "Dynamic Programming",
        "Find the maximum money that can be robbed from circular houses without robbing adjacent houses.",
        "4\n2 3 2 5", "8",
        "n = int(input())\na = list(map(int, input().split()))[:n]\ndef rob(nums):\n    prev = curr = 0\n    for x in nums:\n        prev, curr = curr, max(curr, prev + x)\n    return curr\nif n == 0:\n    print(0)\nelif n == 1:\n    print(a[0])\nelse:\n    print(max(rob(a[:-1]), rob(a[1:])))"),

    P("target-sum-ways", "Target Sum Ways", "Hard", "Dynamic Programming",
        "Count the ways to assign plus or minus signs to array values to reach a target.",
        "5\n1 1 1 1 1\n3", "5",
        "n = int(input())\na = list(map(int, input().split()))[:n]\ntarget = int(input())\ndp = {0: 1}\nfor x in a:\n    nxt = {}\n    for total, count in dp.items():\n        nxt[total + x] = nxt.get(total + x, 0) + count\n        nxt[total - x] = nxt.get(total - x, 0) + count\n    dp = nxt\nprint(dp.get(target, 0))"),

    P("minimum-number-of-steps-reduce", "Integer Replacement", "Hard", "Greedy",
        "Find the minimum operations to reduce a positive integer to 1. For even divide by 2; for odd add or subtract 1.",
        "8", "3",
        "n = int(input())\nsteps = 0\nwhile n != 1:\n    if n % 2 == 0:\n        n //= 2\n    elif n == 3 or n % 4 == 1:\n        n -= 1\n    else:\n        n += 1\n    steps += 1\nprint(steps)"),

    P("maximum-depth-binary-tree", "Maximum Depth of Binary Tree", "Hard", "Trees",
        "Find the maximum depth of a binary tree represented in level order, using -1 for missing nodes.",
        "7\n1 2 3 4 5 -1 7", "3",
        "from collections import deque\nn = int(input())\na = list(map(int, input().split()))[:n]\nif not a or a[0] == -1:\n    print(0)\nelse:\n    q = deque([(0, 1)])\n    depth = 0\n    while q:\n        i, d = q.popleft()\n        depth = max(depth, d)\n        for child in (2 * i + 1, 2 * i + 2):\n            if child < n and a[child] != -1:\n                q.append((child, d + 1))\n    print(depth)"),

    P("validate-binary-search-tree", "Validate Binary Search Tree", "Hard", "Trees",
        "Validate a binary tree represented in level order. Use -1 for missing nodes; values are distinct.",
        "7\n5 3 7 2 4 6 8", "True",
        "n = int(input())\na = list(map(int, input().split()))[:n]\ndef valid(i, low, high):\n    if i >= n or a[i] == -1:\n        return True\n    if not low < a[i] < high:\n        return False\n    return valid(2 * i + 1, low, a[i]) and valid(2 * i + 2, a[i], high)\nprint(valid(0, float('-inf'), float('inf')) if a else True)"),

    P("lowest-common-ancestor-bst", "Lowest Common Ancestor in BST", "Hard", "Trees",
        "Find the lowest common ancestor of two values in a binary search tree represented in level order.",
        "7\n6 2 8 0 4 7 9\n2 8", "6",
        "n = int(input())\na = list(map(int, input().split()))[:n]\np, q = map(int, input().split())\nnode = a[0] if a else None\nwhile node is not None:\n    if p < node and q < node:\n        i = a.index(node) * 2 + 1\n    elif p > node and q > node:\n        i = a.index(node) * 2 + 2\n    else:\n        print(node)\n        break\n    if i >= n or a[i] == -1:\n        break\n    node = a[i]\nelse:\n    print(-1)\nif node is None:\n    print(-1)"),

    P("serialize-binary-tree", "Serialize Binary Tree", "Hard", "Trees",
        "Serialize a level-order binary tree representation into a compact comma-separated string.",
        "7\n1 2 3 -1 4 -1 5", "1,2,3,null,4,null,5",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nwhile a and a[-1] == -1:\n    a.pop()\nprint(','.join('null' if x == -1 else str(x) for x in a))"),

    P("reverse-nodes-k-group", "Reverse Nodes in K-Group", "Hard", "Linked Lists",
        "Reverse the elements of a linked list in groups of k. Leave the final incomplete group unchanged.",
        "7\n1 2 3 4 5 6 7\n3", "3 2 1 6 5 4 7",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nk = int(input())\nresult = []\nfor i in range(0, n, k):\n    group = a[i:i + k]\n    result.extend(group[::-1] if len(group) == k else group)\nprint(*result)"),

    P("merge-k-sorted-arrays", "Merge K Sorted Arrays", "Hard", "Heaps",
        "Merge k individually sorted arrays into one sorted array using a min heap.",
        "3\n3 1 4 7\n3 2 5 8\n2 3 9", "1 2 3 4 5 7 8 9",
        "import heapq\nk = int(input())\narrays = []\nfor _ in range(k):\n    parts = list(map(int, input().split()))\n    arrays.append(parts[1:1 + parts[0]])\nheap = []\nfor i, arr in enumerate(arrays):\n    if arr:\n        heapq.heappush(heap, (arr[0], i, 0))\nresult = []\nwhile heap:\n    value, i, j = heapq.heappop(heap)\n    result.append(value)\n    if j + 1 < len(arrays[i]):\n        heapq.heappush(heap, (arrays[i][j + 1], i, j + 1))\nprint(*result)"),

    P("minimum-window-subsequence", "Minimum Window Subsequence", "Hard", "Strings",
        "Find the shortest substring of s containing t as a subsequence. Print empty string if none exists.",
        "abcdebdde\nbde", "bcde",
        "s = input().strip()\nt = input().strip()\nbest = ''\ni = 0\nwhile i < len(s):\n    j = 0\n    while i < len(s) and j < len(t):\n        if s[i] == t[j]:\n            j += 1\n        i += 1\n    if j < len(t):\n        break\n    end = i\n    j = len(t) - 1\n    i -= 1\n    while j >= 0:\n        if s[i] == t[j]:\n            j -= 1\n        i -= 1\n    start = i + 1\n    candidate = s[start:end]\n    if not best or len(candidate) < len(best):\n        best = candidate\n    i = start + 1\nprint(best)"),

    P("minimum-number-of-operations-array", "Minimum Operations to Make Array Equal", "Hard", "Math",
        "For an array of n consecutive integers starting at 1, find operations needed to make all values equal by incrementing or decrementing one value per operation.",
        "6", "9",
        "n = int(input())\nprint((n * n) // 4)"),

    P("count-inversions", "Count Inversions in an Array", "Hard", "Sorting",
        "Count pairs i less than j where a[i] is greater than a[j] using merge sort.",
        "5\n2 4 1 3 5", "3",
        "n = int(input())\na = list(map(int, input().split()))[:n]\ndef merge_count(x):\n    if len(x) <= 1:\n        return x, 0\n    mid = len(x) // 2\n    left, c1 = merge_count(x[:mid])\n    right, c2 = merge_count(x[mid:])\n    i = j = 0\n    merged = []\n    count = c1 + c2\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            merged.append(left[i])\n            i += 1\n        else:\n            merged.append(right[j])\n            count += len(left) - i\n            j += 1\n    return merged + left[i:] + right[j:], count\nprint(merge_count(a)[1])"),

    P("maximum-frequency-stack", "Maximum Frequency Stack", "Hard", "Stacks",
        "Implement a frequency stack. For each POP, remove the most frequent value; break ties by most recent.",
        "8\nPUSH 5\nPUSH 7\nPUSH 5\nPUSH 7\nPUSH 4\nPUSH 5\nPOP\nPOP", "5\n7",
        "from collections import defaultdict\nq = int(input())\nfreq = defaultdict(int)\ngroups = defaultdict(list)\nmaximum = 0\nfor _ in range(q):\n    parts = input().split()\n    if parts[0] == 'PUSH':\n        x = int(parts[1])\n        freq[x] += 1\n        maximum = max(maximum, freq[x])\n        groups[freq[x]].append(x)\n    else:\n        if maximum:\n            x = groups[maximum].pop()\n            print(x)\n            freq[x] -= 1\n            if not groups[maximum]:\n                maximum -= 1"),

    P("minimum-remove-parentheses", "Minimum Remove to Make Valid Parentheses", "Hard", "Stacks",
        "Remove the minimum number of parentheses to make a string valid.",
        "lee(t(c)o)de)", "lee(t(c)o)de",
        "s = input()\nstack = []\nremove = set()\nfor i, ch in enumerate(s):\n    if ch == '(':\n        stack.append(i)\n    elif ch == ')':\n        if stack:\n            stack.pop()\n        else:\n            remove.add(i)\nremove.update(stack)\nprint(''.join(ch for i, ch in enumerate(s) if i not in remove))"),

    P("maximum-profit-job-scheduling", "Maximum Profit Job Scheduling", "Hard", "Dynamic Programming",
        "Select non-overlapping jobs with start, end and profit to maximize profit.",
        "3\n1 3 50\n2 4 10\n3 5 40", "90",
        "from bisect import bisect_right\nn = int(input())\njobs = sorted([tuple(map(int, input().split())) for _ in range(n)], key=lambda x: x[1])\nends = [x[1] for x in jobs]\ndp = [0] * (n + 1)\nfor i, (start, end, profit) in enumerate(jobs, 1):\n    j = bisect_right(ends, start, 0, i - 1)\n    dp[i] = max(dp[i - 1], dp[j] + profit)\nprint(dp[-1])"),

    P("minimum-number-of-swaps-brackets", "Minimum Swaps to Balance Brackets", "Hard", "Greedy",
        "Find the minimum adjacent swaps needed to balance a string containing equal numbers of '[' and ']'.",
        "6\n][][[]", "2",
        "s = list(input().strip())\nopen_count = 0\nclose_count = 0\nimbalance = 0\nswaps = 0\nfor ch in s:\n    if ch == '[':\n        open_count += 1\n        if imbalance > 0:\n            swaps += imbalance\n            imbalance -= 1\n    else:\n        close_count += 1\n        imbalance = close_count - open_count\nprint(swaps)"),

    P("longest-substring-without-repeat", "Longest Substring Without Repeating Characters", "Hard", "Sliding Window",
        "Find the length of the longest substring containing no repeated characters.",
        "abcabcbb", "3",
        "s = input().strip()\nlast = {}\nleft = best = 0\nfor right, ch in enumerate(s):\n    if ch in last and last[ch] >= left:\n        left = last[ch] + 1\n    last[ch] = right\n    best = max(best, right - left + 1)\nprint(best)"),

    P("minimum-number-of-flips-monotone", "Flip String to Monotone Increasing", "Hard", "Dynamic Programming",
        "Find the minimum flips needed to make a binary string monotone increasing.",
        "00110", "1",
        "s = input().strip()\nones = flips = 0\nfor ch in s:\n    if ch == '1':\n        ones += 1\n    else:\n        flips = min(flips + 1, ones)\nprint(flips)"),

    P("minimum-cost-tree-leaf-values", "Minimum Cost Tree From Leaf Values", "Hard", "Dynamic Programming",
        "Build a binary tree with leaf values in the given order and minimize the sum of non-leaf node products.",
        "3\n6 2 4", "32",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nstack = [float('inf')]\nanswer = 0\nfor x in a:\n    while stack[-1] <= x:\n        mid = stack.pop()\n        answer += mid * min(stack[-1], x)\n    stack.append(x)\nwhile len(stack) > 2:\n    answer += stack.pop() * stack[-1]\nprint(answer)"),

    P("maximum-sum-increasing-subsequence", "Maximum Sum Increasing Subsequence", "Hard", "Dynamic Programming",
        "Find the maximum possible sum of a strictly increasing subsequence.",
        "6\n1 101 2 3 100 4", "106",
        "n = int(input())\na = list(map(int, input().split()))[:n]\ndp = a[:]\nfor i in range(n):\n    for j in range(i):\n        if a[j] < a[i]:\n            dp[i] = max(dp[i], dp[j] + a[i])\nprint(max(dp) if dp else 0)"),

    P("minimum-number-of-taps", "Minimum Number of Taps to Water Garden", "Hard", "Greedy",
        "Find the minimum taps required to cover a garden from 0 to n. Each tap has a range.",
        "5\n3 4 1 1 0 0", "1",
        "n = int(input())\nr = list(map(int, input().split()))[:n + 1]\nintervals = [0] * (n + 1)\nfor i, x in enumerate(r):\n    left = max(0, i - x)\n    right = min(n, i + x)\n    intervals[left] = max(intervals[left], right)\nend = farthest = taps = 0\nfor i in range(n):\n    farthest = max(farthest, intervals[i])\n    if i == end:\n        if farthest <= i:\n            taps = -1\n            break\n        taps += 1\n        end = farthest\nprint(taps)"),

    P("maximum-number-of-events", "Maximum Number of Events Attended", "Hard", "Greedy",
        "Attend the maximum number of non-overlapping-day events. Each event has start and end days.",
        "4\n1 2\n2 3\n3 4\n1 2", "4",
        "import heapq\nn = int(input())\nevents = sorted(tuple(map(int, input().split())) for _ in range(n))\nheap = []\ni = day = attended = 0\nwhile i < n or heap:\n    if not heap and i < n:\n        day = max(day, events[i][0])\n    while i < n and events[i][0] <= day:\n        heapq.heappush(heap, events[i][1])\n        i += 1\n    while heap and heap[0] < day:\n        heapq.heappop(heap)\n    if heap:\n        heapq.heappop(heap)\n        attended += 1\n        day += 1\nprint(attended)"),

    P("minimum-number-of-operations-string", "Minimum Operations to Convert String", "Hard", "Strings",
        "Find the minimum insertions and deletions needed to convert one string into another using their longest common subsequence.",
        "heap\npea", "3",
        "a = input().strip()\nb = input().strip()\ndp = [0] * (len(b) + 1)\nfor x in a:\n    curr = [0] * (len(b) + 1)\n    for j, y in enumerate(b, 1):\n        if x == y:\n            curr[j] = dp[j - 1] + 1\n        else:\n            curr[j] = max(dp[j], curr[j - 1])\n    dp = curr\nlcs = dp[-1]\nprint(len(a) + len(b) - 2 * lcs)"),

    P("maximal-square", "Maximal Square", "Hard", "Dynamic Programming",
        "Find the area of the largest square containing only 1s in a binary matrix.",
        "4 5\n1 0 1 0 0\n1 0 1 1 1\n1 1 1 1 1\n1 0 0 1 0", "4",
        "m, n = map(int, input().split())\ngrid = [input().split() for _ in range(m)]\nprev = [0] * (n + 1)\nbest = 0\nfor row in grid:\n    curr = [0] * (n + 1)\n    for j in range(1, n + 1):\n        if row[j - 1] == '1':\n            curr[j] = 1 + min(prev[j], curr[j - 1], prev[j - 1])\n            best = max(best, curr[j])\n    prev = curr\nprint(best * best)"),

    P("minimum-number-of-refuels", "Minimum Refuel Stops — Optimized", "Hard", "Heaps",
        "Reach the target with minimum refueling stops using a max heap of reachable stations.",
        "100\n10\n4\n10 60\n20 30\n30 30\n60 40", "2",
        "import heapq\ntarget = int(input())\nfuel = int(input())\nn = int(input())\nstations = [tuple(map(int, input().split())) for _ in range(n)]\nstations.append((target, 0))\nheap = []\nposition = 0\nstops = 0\nfor location, amount in stations:\n    fuel -= location - position\n    while fuel < 0 and heap:\n        fuel += -heapq.heappop(heap)\n        stops += 1\n    if fuel < 0:\n        stops = -1\n        break\n    heapq.heappush(heap, -amount)\n    position = location\nprint(stops)"),

    P("maximum-distance-arrays", "Maximum Distance Between Arrays", "Hard", "Arrays",
        "Find the maximum absolute difference between values from two different sorted arrays.",
        "3\n2 1 2\n2 3 4\n2 5 6", "5",
        "n = int(input())\narrays = []\nfor _ in range(n):\n    parts = list(map(int, input().split()))\n    arrays.append(parts[1:1 + parts[0]])\nminimum = arrays[0][0]\nmaximum = arrays[0][-1]\nanswer = 0\nfor arr in arrays[1:]:\n    answer = max(answer, abs(arr[-1] - minimum), abs(maximum - arr[0]))\n    minimum = min(minimum, arr[0])\n    maximum = max(maximum, arr[-1])\nprint(answer)"),

    P("minimum-number-of-flips-matrix", "Minimum Flips to Make Binary Matrix Zero", "Hard", "Bit Manipulation",
        "Find the minimum number of cell flips needed to turn a binary matrix into all zeros. A flip toggles the selected cell and its four neighbors.",
        "2 2\n0 0\n0 1", "3",
        "from collections import deque\nm, n = map(int, input().split())\ngrid = [list(map(int, input().split())) for _ in range(m)]\nstart = tuple(x for row in grid for x in row)\nif not any(start):\n    print(0)\nelse:\n    q = deque([(start, 0)])\n    seen = {start}\n    answer = -1\n    moves = [(0,0),(1,0),(-1,0),(0,1),(0,-1)]\n    while q:\n        state, d = q.popleft()\n        for r in range(m):\n            for c in range(n):\n                nxt = list(state)\n                for dr, dc in moves:\n                    nr, nc = r + dr, c + dc\n                    if 0 <= nr < m and 0 <= nc < n:\n                        nxt[nr * n + nc] ^= 1\n                nxt = tuple(nxt)\n                if not any(nxt):\n                    answer = d + 1\n                    q.clear()\n                    break\n                if nxt not in seen:\n                    seen.add(nxt)\n                    q.append((nxt, d + 1))\n            if answer != -1:\n                break\n    print(answer)"),

    P("minimum-number-of-steps-anagram", "Minimum Steps to Make Two Strings Anagrams", "Hard", "Strings",
        "Find how many characters in the second string must be replaced to make it an anagram of the first.",
        "leetcode\npractice", "5",
        "from collections import Counter\na = input().strip()\nb = input().strip()\nca = Counter(a)\ncb = Counter(b)\nprint(sum(max(0, ca[ch] - cb[ch]) for ch in ca))"),

    P("maximum-subarray-product", "Maximum Product of Three Numbers", "Hard", "Arrays",
        "Find the maximum product of any three numbers in an integer array.",
        "5\n-10 -10 5 2 1", "500",
        "n = int(input())\na = sorted(map(int, input().split()))[:n]\nif n < 3:\n    print(-1)\nelse:\n    print(max(a[-1] * a[-2] * a[-3], a[0] * a[1] * a[-1]))"),

    P("minimum-number-of-deletions-palindrome", "Minimum Deletions to Make Palindrome", "Hard", "Dynamic Programming",
        "Find the minimum number of deletions required to make a string a palindrome.",
        "aebcbda", "2",
        "s = input().strip()\nt = s[::-1]\ndp = [0] * (len(t) + 1)\nfor ch in s:\n    curr = [0] * (len(t) + 1)\n    for j, other in enumerate(t, 1):\n        if ch == other:\n            curr[j] = dp[j - 1] + 1\n        else:\n            curr[j] = max(dp[j], curr[j - 1])\n    dp = curr\nprint(len(s) - dp[-1])"),

    P("maximum-sum-rectangle", "Maximum Sum Rectangle in a 2D Matrix", "Hard", "Dynamic Programming",
        "Find the maximum sum of any rectangular submatrix.",
        "4 5\n1 2 -1 -4 -20\n-8 -3 4 2 1\n3 8 10 1 3\n-4 -1 1 7 -6", "29",
        "m, n = map(int, input().split())\na = [list(map(int, input().split())) for _ in range(m)]\nbest = float('-inf')\nfor left in range(n):\n    temp = [0] * m\n    for right in range(left, n):\n        for r in range(m):\n            temp[r] += a[r][right]\n        current = temp[0]\n        local = temp[0]\n        for x in temp[1:]:\n            current = max(x, current + x)\n            local = max(local, current)\n        best = max(best, local)\nprint(best)"),

    P("minimum-number-of-operations-grid", "Shortest Path in Binary Matrix", "Hard", "Graphs",
        "Find the shortest path from the top-left to bottom-right in a binary grid. Eight directions are allowed; 0 is open and 1 is blocked.",
        "2 2\n0 1\n1 0", "-1",
        "from collections import deque\nn, m = map(int, input().split())\ngrid = [list(map(int, input().split())) for _ in range(n)]\nif grid[0][0] or grid[n - 1][m - 1]:\n    print(-1)\nelse:\n    q = deque([(0, 0, 1)])\n    seen = {(0, 0)}\n    answer = -1\n    while q:\n        r, c, d = q.popleft()\n        if (r, c) == (n - 1, m - 1):\n            answer = d\n            break\n        for dr in (-1, 0, 1):\n            for dc in (-1, 0, 1):\n                nr, nc = r + dr, c + dc\n                if 0 <= nr < n and 0 <= nc < m and not grid[nr][nc] and (nr, nc) not in seen:\n                    seen.add((nr, nc))\n                    q.append((nr, nc, d + 1))\n    print(answer)"),

    P("maximum-points-from-cards", "Maximum Points You Can Obtain from Cards", "Hard", "Sliding Window",
        "Choose exactly k cards from either end of an array to maximize the total score.",
        "7\n1 2 3 4 5 6 1\n3", "12",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nk = int(input())\ntotal = sum(a[:k])\nbest = total\nfor i in range(1, k + 1):\n    total += a[-i] - a[k - i]\n    best = max(best, total)\nprint(best)"),

    P("minimum-number-of-operations-to-sort", "Minimum Adjacent Swaps to Group Ones", "Hard", "Sliding Window",
        "Find the minimum swaps needed to group all 1s together in a circular binary array.",
        "7\n1 0 1 0 1 0 1", "1",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nk = sum(a)\nif k <= 1:\n    print(0)\nelse:\n    doubled = a + a\n    ones = sum(doubled[:k])\n    best = k - ones\n    for i in range(k, n + k - 1):\n        ones += doubled[i] - doubled[i - k]\n        best = min(best, k - ones)\n    print(best)"),

    P("minimum-number-of-days-eat-oranges", "Minimum Days to Eat N Oranges", "Hard", "Dynamic Programming",
        "Find the minimum days to eat n oranges. Each day eat one orange, half when divisible by 2, or two-thirds when divisible by 3.",
        "10", "4",
        "from functools import lru_cache\nn = int(input())\n@lru_cache(None)\ndef solve(x):\n    if x <= 1:\n        return x\n    return 1 + min(x % 2 + solve(x // 2), x % 3 + solve(x // 3))\nprint(solve(n))"),

    P("maximum-number-of-non-overlapping-substrings", "Maximum Number of Non-Overlapping Substrings", "Hard", "Greedy",
        "Find a maximum set of non-overlapping substrings where every character in a chosen substring appears only inside that substring.",
        "adefaddaccc", "e f addaccc",
        "s = input().strip()\nfirst = {ch: s.index(ch) for ch in set(s)}\nlast = {ch: s.rindex(ch) for ch in set(s)}\nintervals = []\nfor ch in set(s):\n    left, right = first[ch], last[ch]\n    i = left\n    valid = True\n    while i <= right:\n        if first[s[i]] < left:\n            valid = False\n            break\n        right = max(right, last[s[i]])\n        i += 1\n    if valid:\n        intervals.append((left, right))\nintervals.sort(key=lambda x: x[1])\nresult = []\nend = -1\nfor left, right in intervals:\n    if left > end:\n        result.append(s[left:right + 1])\n        end = right\nprint(*result)"),

    P("minimum-operations-to-equal-array", "Minimum Operations to Make Array Elements Equal", "Hard", "Math",
        "For an array of integers, find the minimum total increments or decrements needed to make all values equal.",
        "4\n1 2 3 4", "4",
        "n = int(input())\na = sorted(map(int, input().split()))[:n]\nif not a:\n    print(0)\nelse:\n    median = a[n // 2]\n    print(sum(abs(x - median) for x in a))"),

    P("maximum-sum-non-adjacent", "Maximum Sum of Non-Adjacent Elements", "Hard", "Dynamic Programming",
        "Find the maximum sum of elements with no two selected elements adjacent.",
        "6\n5 5 10 100 10 5", "110",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nprev2 = prev1 = 0\nfor x in a:\n    prev2, prev1 = prev1, max(prev1, prev2 + x)\nprint(prev1)"),

    P("minimum-number-of-swaps-to-balance", "Minimum Swaps to Balance Brackets — Optimized", "Hard", "Greedy",
        "Find the minimum swaps to balance a bracket string with equal opening and closing brackets.",
        "4\n][][", "1",
        "s = list(input().strip())\nimbalance = 0\nopen_left = 0\nswaps = 0\nfor ch in s:\n    if ch == '[':\n        open_left += 1\n        if imbalance > 0:\n            swaps += imbalance\n            imbalance -= 1\n    else:\n        imbalance += 1\nprint(swaps)"),

    P("minimum-cost-path", "Minimum Cost Path in Grid", "Hard", "Dynamic Programming",
        "Find the minimum path cost from the top-left to bottom-right. Moves are right, down or diagonal down-right.",
        "3 3\n1 2 3\n4 8 2\n1 5 3", "8",
        "m, n = map(int, input().split())\na = [list(map(int, input().split())) for _ in range(m)]\ndp = [[float('inf')] * n for _ in range(m)]\ndp[0][0] = a[0][0]\nfor i in range(m):\n    for j in range(n):\n        if i == 0 and j == 0:\n            continue\n        dp[i][j] = a[i][j] + min(dp[i - 1][j] if i else float('inf'), dp[i][j - 1] if j else float('inf'), dp[i - 1][j - 1] if i and j else float('inf'))\nprint(dp[-1][-1])"),

    P("minimum-number-of-operations-to-palindrome", "Minimum Operations to Make Two Strings Equal", "Hard", "Dynamic Programming",
        "Find the minimum number of deletions needed to make two strings equal by deleting characters from either string.",
        "sea\neat", "2",
        "a = input().strip()\nb = input().strip()\ndp = [0] * (len(b) + 1)\nfor x in a:\n    curr = [0] * (len(b) + 1)\n    for j, y in enumerate(b, 1):\n        if x == y:\n            curr[j] = dp[j - 1] + 1\n        else:\n            curr[j] = max(dp[j], curr[j - 1])\n    dp = curr\nprint(len(a) + len(b) - 2 * dp[-1])"),

    P("maximum-length-chain-pairs", "Maximum Length Chain of Pairs", "Hard", "Greedy",
        "Find the longest chain of pairs where each next pair starts after the previous pair ends.",
        "5\n5 24\n39 60\n15 28\n27 40\n50 90", "3",
        "n = int(input())\npairs = [tuple(map(int, input().split())) for _ in range(n)]\npairs.sort(key=lambda x: x[1])\ncount = 0\nend = float('-inf')\nfor a, b in pairs:\n    if a > end:\n        count += 1\n        end = b\nprint(count)"),

    P("minimum-number-of-platforms", "Minimum Railway Platforms", "Hard", "Sorting",
        "Find the minimum number of platforms required so that no train waits. Input arrival and departure times as integers.",
        "6\n900 940 950 1100 1500 1800\n910 1200 1120 1130 1900 2000", "3",
        "n = int(input())\narr = list(map(int, input().split()))[:n]\ndep = list(map(int, input().split()))[:n]\narr.sort()\ndep.sort()\ni = j = platforms = best = 0\nwhile i < n and j < n:\n    if arr[i] <= dep[j]:\n        platforms += 1\n        best = max(best, platforms)\n        i += 1\n    else:\n        platforms -= 1\n        j += 1\nprint(best)"),

    P("maximum-product-word-lengths", "Maximum Product of Word Lengths", "Hard", "Bit Manipulation",
        "Find the maximum product of lengths of two words that share no common letters.",
        "4\nabcw baz foo bar", "16",
        "n = int(input())\nwords = input().split()[:n]\nmasks = []\nfor word in words:\n    mask = 0\n    for ch in set(word):\n        mask |= 1 << (ord(ch) - 97)\n    masks.append(mask)\nbest = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        if masks[i] & masks[j] == 0:\n            best = max(best, len(words[i]) * len(words[j]))\nprint(best)"),

    P("minimum-number-of-operations-to-sort-array", "Minimum Operations to Make Array Strictly Increasing", "Hard", "Arrays",
        "Find the minimum increments required to make an array strictly increasing.",
        "5\n1 1 1 1 1", "10",
        "n = int(input())\na = list(map(int, input().split()))[:n]\noperations = 0\nfor i in range(1, n):\n    if a[i] <= a[i - 1]:\n        new_value = a[i - 1] + 1\n        operations += new_value - a[i]\n        a[i] = new_value\nprint(operations)"),

    P("minimum-number-of-increments-subarrays", "Minimum Increments on Subarrays to Form Target", "Hard", "Greedy",
        "Find the minimum number of subarray increment operations needed to create the target array from zeros.",
        "5\n1 2 3 2 1", "3",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nanswer = a[0] if a else 0\nfor i in range(1, n):\n    answer += max(0, a[i] - a[i - 1])\nprint(answer)"),

    P("minimum-number-of-deletions-array", "Minimum Deletions to Make Array Sorted", "Hard", "Dynamic Programming",
        "Find the minimum number of deletions required to make the array non-decreasing.",
        "6\n5 3 4 4 2 6", "2",
        "from bisect import bisect_right\nn = int(input())\na = list(map(int, input().split()))[:n]\ntails = []\nfor x in a:\n    i = bisect_right(tails, x)\n    if i == len(tails):\n        tails.append(x)\n    else:\n        tails[i] = x\nprint(n - len(tails))"),

    P("maximum-subarray-with-one-deletion", "Maximum Subarray Sum with One Deletion", "Hard", "Dynamic Programming",
        "Find the maximum subarray sum when at most one element may be deleted.",
        "5\n1 -2 0 3 -1", "4",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nkeep = a[0]\ndelete = float('-inf')\nbest = a[0]\nfor x in a[1:]:\n    delete = max(keep, delete + x)\n    keep = max(x, keep + x)\n    best = max(best, keep, delete)\nprint(best)"),

    P("minimum-number-of-operations-to-make-array-continuous", "Make Array Continuous", "Hard", "Sliding Window",
        "Find the minimum replacements needed to make an array contain n consecutive distinct values.",
        "5\n4 2 5 3 3", "1",
        "from bisect import bisect_left\nn = int(input())\na = sorted(set(map(int, input().split())))\nunique = len(a)\nbest = 0\nfor i, x in enumerate(a):\n    j = bisect_left(a, x + n)\n    best = max(best, j - i)\nprint(n - best)"),

    P("minimum-number-of-operations-to-make-string", "Minimum Window Operations on String", "Hard", "Strings",
        "Find the minimum number of deletions required to make all characters in a string unique.",
        "aaabbbcc", "3",
        "from collections import Counter\ncounts = sorted(Counter(input().strip()).values(), reverse=True)\nused = set()\nremoved = 0\nfor count in counts:\n    while count > 0 and count in used:\n        count -= 1\n        removed += 1\n    if count:\n        used.add(count)\nprint(removed)"),

    P("maximum-number-of-coins", "Maximum Coins from Piles", "Hard", "Dynamic Programming",
        "Choose exactly k coins from piles to maximize total value. Each pile is given top to bottom.",
        "2\n2 1 100\n3 2 3 4\n2", "101",
        "n = int(input())\npiles = []\nfor _ in range(n):\n    parts = list(map(int, input().split()))\n    piles.append(parts[1:1 + parts[0]])\nk = int(input())\ndp = [0] * (k + 1)\nfor pile in piles:\n    prefix = [0]\n    for x in pile:\n        prefix.append(prefix[-1] + x)\n    new = dp[:]\n    for used in range(k + 1):\n        for take in range(1, min(len(pile), used) + 1):\n            new[used] = max(new[used], dp[used - take] + prefix[take])\n    dp = new\nprint(dp[k])"),

    P("minimum-number-of-operations-to-make-array-equal", "Minimum Moves to Equal Array Elements", "Hard", "Math",
        "Find the minimum moves to make all array elements equal when one move increments n-1 elements by one.",
        "4\n1 2 3", "3",
        "n = int(input())\na = list(map(int, input().split()))[:n]\nprint(sum(a) - min(a) * n if a else 0)")
];

/* -------------------- STATE -------------------- */

let currentProblem = problems[0];
let completedProblems = loadProgress();
let isExecuting = false;

/* -------------------- HELPERS -------------------- */

function $(id) {
    return document.getElementById(id);
}

function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value ?? "";
}

function showToast(message, type = "info") {
    const container = $("toastContainer");
    if (!container) {
        console.log(message);
        return;
    }

    const toast = document.createElement("div");
    toast.className = `coding-toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    window.setTimeout(() => toast.remove(), 3500);
}

function loadProgress() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        const validIds = new Set(problems.map(problem => problem.id));
        return new Set(
            (Array.isArray(saved) ? saved : []).filter(id => validIds.has(id))
        );
    } catch (error) {
        console.warn("Could not load coding progress:", error);
        return new Set();
    }
}

function saveProgress() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...completedProblems]));
    } catch (error) {
        console.warn("Could not save coding progress:", error);
    }
    updateProgress();
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function normalizeDifficulty(value) {
    return String(value || "Easy").toLowerCase() === "hard"
        ? "Difficult"
        : value || "Easy";
}

function getCurrentCode() {
    return $("codeEditor")?.value ?? "";
}

function getCurrentInput() {
    return $("terminalInput")?.value ?? "";
}

/* -------------------- PROBLEM LIST -------------------- */

function renderProblems() {
    const list = $("problemList");
    if (!list) return;

    const search = ($("problemSearch")?.value || "").toLowerCase().trim();
    const category = $("categoryFilter")?.value || "all";
    const difficulty = $("difficultyFilter")?.value || "all";

    const filtered = problems.filter(problem => {
        const matchesSearch =
            problem.title.toLowerCase().includes(search) ||
            problem.description.toLowerCase().includes(search) ||
            problem.category.toLowerCase().includes(search);

        const matchesCategory =
            category === "all" || problem.category === category;

        const matchesDifficulty =
            difficulty === "all" ||
            normalizeDifficulty(problem.difficulty).toLowerCase() ===
                difficulty.toLowerCase();

        return matchesSearch && matchesCategory && matchesDifficulty;
    });

    list.innerHTML = "";

    if (!filtered.length) {
        list.innerHTML =
            '<div class="empty-problems">No problems match your filters.</div>';
        return;
    }

    filtered.forEach(problem => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "problem-item";
        item.dataset.problemId = problem.id;

        if (currentProblem?.id === problem.id) item.classList.add("active");
        if (completedProblems.has(problem.id)) item.classList.add("completed");

        item.innerHTML = `
            <span class="problem-item-main">
                <span class="problem-item-title">${escapeHTML(problem.title)}</span>
                <span class="problem-item-category">${escapeHTML(problem.category)}</span>
            </span>
            <span class="problem-item-meta">
                <span class="difficulty-badge ${escapeHTML(problem.difficulty.toLowerCase())}">
                    ${escapeHTML(normalizeDifficulty(problem.difficulty))}
                </span>
                ${completedProblems.has(problem.id) ? '<span aria-label="Completed">✓</span>' : ""}
            </span>
        `;

        item.addEventListener("click", () => openProblem(problem.id));
        list.appendChild(item);
    });
}

function populateCategoryFilter() {
    const select = $("categoryFilter");
    if (!select) return;

    const currentValue = select.value || "all";
    const categories = [...new Set(problems.map(p => p.category))].sort();

    select.innerHTML = '<option value="all">All Categories</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });

    if ([...select.options].some(option => option.value === currentValue)) {
        select.value = currentValue;
    }
}

function ensureDifficultyFilter() {
    if ($("difficultyFilter")) return;

    const category = $("categoryFilter");
    if (!category?.parentElement) return;

    const select = document.createElement("select");
    select.id = "difficultyFilter";
    select.setAttribute("aria-label", "Filter by difficulty");
    select.innerHTML = `
        <option value="all">All Difficulties</option>
        <option value="Easy">Easy</option>
        <option value="Medium">Medium</option>
        <option value="Difficult">Difficult</option>
    `;

    select.style.maxWidth = "100%";
    select.style.marginTop = "8px";
    category.insertAdjacentElement("afterend", select);
    select.addEventListener("change", renderProblems);
}

/* -------------------- OPEN A PROBLEM -------------------- */

function openProblem(problemId) {
    const problem = problems.find(item => item.id === problemId);
    if (!problem) return;

    currentProblem = problem;

    setText("problemNumber", `Problem ${problems.indexOf(problem) + 1}`);
    setText("problemTitle", problem.title);
    setText("problemDifficulty", normalizeDifficulty(problem.difficulty));
    setText("problemCategory", problem.category);
    setText("problemDescription", problem.description);
    setText("exampleInput", problem.exampleInput || "(No input required)");
    setText("exampleOutput", problem.exampleOutput);

    const editor = $("codeEditor");
    if (editor) {
        editor.value = problem.starter;
        updateLineNumbers();
        updateCursorPosition();
    }

    const inputBox = $("terminalInput");
    if (inputBox) inputBox.value = "";

    clearOutput();
    renderProblems();
    updateProgress();

    const number = $("problemNumber");
    if (number) number.dataset.problemId = problem.id;
}

/* -------------------- EDITOR -------------------- */

function updateLineNumbers() {
    const editor = $("codeEditor");
    const lineNumbers = $("lineNumbers");
    if (!editor || !lineNumbers) return;

    const count = Math.max(1, editor.value.split("\n").length);
    lineNumbers.textContent = Array.from(
        { length: count },
        (_, index) => index + 1
    ).join("\n");

    lineNumbers.scrollTop = editor.scrollTop;
}

function updateCursorPosition() {
    const editor = $("codeEditor");
    if (!editor) return;

    const textBeforeCursor = editor.value.slice(0, editor.selectionStart);
    const lines = textBeforeCursor.split("\n");

    setText(
        "cursorPosition",
        `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`
    );
}

function resetCurrentCode() {
    if (!currentProblem || !$("codeEditor")) return;

    $("codeEditor").value = currentProblem.starter;
    updateLineNumbers();
    updateCursorPosition();
    showToast("Starter code restored.", "success");
}

/* -------------------- INPUT PANEL -------------------- */

function toggleInputPanel() {
    const panel = $("terminalInputPanel");
    if (!panel) {
        showToast("Input panel was not found in the HTML.", "error");
        return;
    }

    panel.hidden = !panel.hidden;

    const icon = $("inputToggleIcon");
    if (icon) {
        icon.className = panel.hidden
            ? "fa-solid fa-chevron-down"
            : "fa-solid fa-chevron-up";
    }

    $("inputToggle")?.setAttribute("aria-expanded", String(!panel.hidden));
}

/* -------------------- OUTPUT PANEL -------------------- */

function showOutputPanel() {
    const panel = $("outputPanel");
    if (panel) panel.hidden = false;
}

function clearOutput() {
    const consoleBox = $("outputConsole");
    if (consoleBox) {
        consoleBox.innerHTML = `
            <div class="console-welcome">
                <div class="console-welcome-icon">
                    <i class="fa-solid fa-terminal"></i>
                </div>
                <strong>Your output will appear here</strong>
                <p>Write your program above and click <b>Run Code</b>.</p>
            </div>
            <pre id="outputResult" hidden></pre>
        `;
    }

    setText("executionStatus", "Ready");
    setText("executionMessage", "Ready when you are.");
    setText("executionTime", "—");
    setText("testSummary", "Your test results will appear here.");
    setText("testStatus", "Waiting");
    setText("testCasesContainer", "");

    const tests = $("testsResult");
    if (tests) tests.hidden = true;

    showOutputPanel();
}

function displayOutput(output, isError = false) {
    const consoleBox = $("outputConsole");
    if (!consoleBox) return;

    let resultBox = $("outputResult");

    if (!resultBox) {
        consoleBox.innerHTML = '<pre id="outputResult"></pre>';
        resultBox = $("outputResult");
    }

    resultBox.hidden = false;
    resultBox.textContent =
        output === undefined || output === null || output === ""
            ? "(No output)"
            : String(output);

    resultBox.classList.toggle("output-error", isError);
    showOutputPanel();
}

function readServerOutput(data) {
    if (typeof data === "string") return data;
    if (!data || typeof data !== "object") {
        return data == null ? "" : String(data);
    }

    if (data.error) {
        return typeof data.error === "string"
            ? data.error
            : JSON.stringify(data.error, null, 2);
    }

    if (data.stderr) return data.stderr;
    if (data.output !== undefined && data.output !== null) return data.output;
    if (data.stdout !== undefined && data.stdout !== null) return data.stdout;

    if (data.result !== undefined && data.result !== null) {
        return typeof data.result === "string"
            ? data.result
            : JSON.stringify(data.result, null, 2);
    }

    if (data.message) return data.message;
    return JSON.stringify(data, null, 2);
}

/* -------------------- REQUEST PAYLOAD -------------------- */

function buildPayload(action) {
    return {
        problem_id: currentProblem?.id || "custom-code",
        problem_title: currentProblem?.title || "Custom Python Program",
        category: currentProblem?.category || "Custom",
        difficulty: currentProblem?.difficulty || "Easy",
        language: $("languageSelect")?.value || "python",
        code: getCurrentCode(),
        input: getCurrentInput(),
        action
    };
}

/* -------------------- RUN / SUBMIT CODE -------------------- */

async function executeCode(action = "run") {
    if (isExecuting) return;

    const code = getCurrentCode();

    if (!code.trim()) {
        displayOutput("Please write your program before running it.", true);
        showToast("Your code editor is empty.", "error");
        return;
    }

    const runButton = $("runCodeBtn");
    const submitButton = $("submitCodeBtn");

    isExecuting = true;

    if (runButton) {
        runButton.disabled = true;
        runButton.dataset.originalText = runButton.innerHTML;
        runButton.textContent = "Running...";
    }

    if (submitButton) submitButton.disabled = true;

    setText("executionStatus", "Running");
    setText("executionMessage", "Sending your code to the Python server...");
    displayOutput("Executing your program...");

    const startTime = performance.now();

    try {
        const response = await fetch(API_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json, application/x-ndjson, text/plain"
            },
            credentials: "same-origin",
            body: JSON.stringify(buildPayload(action))
        });

        const rawText = await response.text();
        let result = null;

        if (rawText.trim()) {
            try {
                result = JSON.parse(rawText);
            } catch {
                const events = rawText
                    .split(/\r?\n/)
                    .map(line => line.trim())
                    .filter(Boolean)
                    .map(line => {
                        try {
                            return JSON.parse(line);
                        } catch {
                            return null;
                        }
                    })
                    .filter(Boolean);

                result = events.length
                    ? combineStreamEvents(events)
                    : { output: rawText };
            }
        }

        if (!response.ok) {
            throw new Error(
                result ? readServerOutput(result) :
                rawText || `Server returned HTTP ${response.status}.`
            );
        }

        if (!result) {
            throw new Error("The server returned an empty response.");
        }

        const output = readServerOutput(result);
        const failed =
            Boolean(result.error) ||
            result.success === false ||
            result.status === "error" ||
            result.status === "failed";

        displayOutput(output, failed);

        const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
        setText("executionTime", `${elapsed}s`);
        setText("executionStatus", failed ? "Error" : "Finished");
        setText(
            "executionMessage",
            failed ? "Your program returned an error." :
                "Program execution completed."
        );

        if (result.tests || result.test_results || result.testResults) {
            displayTests(result);
        }

        if (action === "submit" && !failed && currentProblem) {
            completedProblems.add(currentProblem.id);
            saveProgress();
            renderProblems();
            showToast("Challenge completed successfully.", "success");
        } else if (!failed) {
            showToast("Program executed successfully.", "success");
        } else {
            showToast("Check the output for the error.", "error");
        }

    } catch (error) {
        console.error("Coding Practice execution error:", error);

        displayOutput(
            error.message || "Unable to execute your code. Check that Flask is running.",
            true
        );

        setText("executionStatus", "Failed");
        setText("executionMessage", "Could not complete the request.");
        showToast("Execution failed. Check your Flask terminal.", "error");

    } finally {
        isExecuting = false;

        if (runButton) {
            runButton.disabled = false;
            runButton.innerHTML =
                runButton.dataset.originalText || '<i class="fa-solid fa-play"></i> Run Code';
        }

        if (submitButton) submitButton.disabled = false;
    }
}

function combineStreamEvents(events) {
    let output = "";
    let error = "";
    let finalData = {};

    for (const event of events) {
        finalData = { ...finalData, ...event };

        if (event.type === "token" && event.token !== undefined) {
            output += event.token;
        } else if (event.type === "token" && event.content !== undefined) {
            output += event.content;
        }

        if (event.type === "error") {
            error = event.error || event.message || "Execution failed.";
        }

        if (event.output !== undefined) output = event.output;
        if (event.stdout !== undefined) output = event.stdout;
    }

    return error
        ? { ...finalData, error }
        : { ...finalData, output };
}

/* -------------------- TEST RESULTS -------------------- */

function displayTests(data) {
    const tests = data.tests || data.test_results || data.testResults;
    const container = $("testCasesContainer");
    const panel = $("testsResult");

    if (!Array.isArray(tests)) return;
    if (panel) panel.hidden = false;

    const passed = tests.filter(test =>
        test.passed === true ||
        test.status === "passed" ||
        test.status === "success"
    ).length;

    setText("testSummary", `${passed} / ${tests.length} tests passed`);
    setText("testStatus", passed === tests.length ? "Passed" : "Some tests failed");

    if (!container) return;
    container.innerHTML = "";

    tests.forEach((test, index) => {
        const passedTest =
            test.passed === true ||
            test.status === "passed" ||
            test.status === "success";

        const card = document.createElement("div");
        card.className = `test-case ${passedTest ? "passed" : "failed"}`;

        const heading = document.createElement("strong");
        heading.textContent =
            `Test ${index + 1}: ${passedTest ? "Passed" : "Failed"}`;
        card.appendChild(heading);

        const details = document.createElement("pre");
        details.textContent = [
            test.message || "",
            test.input !== undefined ? `Input: ${test.input}` : "",
            test.expected !== undefined ? `Expected: ${test.expected}` : "",
            test.actual !== undefined ? `Actual: ${test.actual}` : "",
            test.error !== undefined ? `Error: ${test.error}` : ""
        ].filter(Boolean).join("\n");

        card.appendChild(details);
        container.appendChild(card);
    });
}

/* -------------------- PROGRESS -------------------- */

function updateProgress() {
    const total = problems.length;

    setText("problemCount", String(total));
    setText("libraryCount", String(total));
    setText("completedCount", String(completedProblems.size));

    if (currentProblem) {
        setText(
            "currentDifficulty",
            normalizeDifficulty(currentProblem.difficulty)
        );
    }

    const footerText = document.querySelector(".explorer-footer span:last-child");
    if (footerText) {
        footerText.textContent = `${total} Python & DSA programs`;
    }

    const heroDescription = document.querySelector(".hero-description");
    if (heroDescription) {
        heroDescription.textContent =
            `Master Python programming and Data Structures & Algorithms through ${total} carefully selected coding challenges, placement questions and technical interview problems.`;
    }
}

/* -------------------- COPY OUTPUT -------------------- */

async function copyOutput() {
    const output =
        $("outputResult")?.textContent ||
        $("outputConsole")?.textContent ||
        "";

    if (!output.trim()) {
        showToast("There is no output to copy.", "info");
        return;
    }

    try {
        await navigator.clipboard.writeText(output);
        showToast("Output copied.", "success");
    } catch {
        const temporary = document.createElement("textarea");
        temporary.value = output;
        temporary.style.position = "fixed";
        temporary.style.opacity = "0";
        document.body.appendChild(temporary);
        temporary.select();

        const copied = document.execCommand("copy");
        temporary.remove();

        showToast(
            copied ? "Output copied." : "Could not copy output.",
            copied ? "success" : "error"
        );
    }
}

/* -------------------- EVENT LISTENERS -------------------- */

function bindEvents() {
    $("runCodeBtn")?.addEventListener("click", () => executeCode("run"));
    $("submitCodeBtn")?.addEventListener("click", () => executeCode("submit"));
    $("resetCodeBtn")?.addEventListener("click", resetCurrentCode);
    $("clearOutputBtn")?.addEventListener("click", clearOutput);
    $("copyOutputBtn")?.addEventListener("click", copyOutput);
    $("inputToggle")?.addEventListener("click", toggleInputPanel);

    $("problemSearch")?.addEventListener("input", renderProblems);
    $("categoryFilter")?.addEventListener("change", renderProblems);
    $("difficultyFilter")?.addEventListener("change", renderProblems);

    const editor = $("codeEditor");

    if (editor) {
        editor.addEventListener("input", updateLineNumbers);
        editor.addEventListener("click", updateCursorPosition);
        editor.addEventListener("keyup", updateCursorPosition);
        editor.addEventListener("scroll", updateLineNumbers);

        editor.addEventListener("keydown", event => {
            if (event.key === "Tab") {
                event.preventDefault();
                const start = editor.selectionStart;
                const end = editor.selectionEnd;
                editor.setRangeText("    ", start, end, "end");
                updateLineNumbers();
                updateCursorPosition();
            }

            if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                event.preventDefault();
                executeCode("run");
            }
        });
    }

    $("terminalInput")?.addEventListener("keydown", event => {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            event.preventDefault();
            executeCode("run");
        }
    });
}

/* -------------------- INITIALIZE -------------------- */

function initializeCodingPractice() {
    populateCategoryFilter();
    ensureDifficultyFilter();
    bindEvents();
    renderProblems();
    updateProgress();

    if (currentProblem) {
        openProblem(currentProblem.id);
    }

    const inputPanel = $("terminalInputPanel");
    if (inputPanel) inputPanel.hidden = false;

    console.log(
        `EduVision AI Coding Practice initialized: ${problems.length} challenges.`
    );
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeCodingPractice,
        { once: true }
    );
} else {
    initializeCodingPractice();
}
