import sys

def main():
    raw_input_str = sys.stdin.readline()
    cleaned_chars = []
    for char in raw_input_str:
        if char.isalnum():
            cleaned_chars.append(char.lower())
    filtered_str = "".join(cleaned_chars)
    reversed_str = filtered_str[::-1]
    if filtered_str == reversed_str:
        print("YES")
    else:
        print("NO")

if __name__ == "__main__":
    main()