def generateParenthesis(n: int) -> list[str]:
    result = []
    def backtrack(current: str, open_count: int, close_count: int):
        if len(current) == 2 * n:
            result.append(current)
            return
        if open_count < n:
            backtrack(current + '(', open_count + 1, close_count)
        if close_count < open_count:
            backtrack(current + ')', open_count, close_count + 1)
    backtrack("", 0, 0)
    return result

if __name__ == '__main__':
    import sys
    input_data = sys.stdin.read().strip()
    if input_data:
        n = int(input_data)
        ans = generateParenthesis(n)
        for s in ans:
            print(s)