import sys

def main():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    n = int(input_data[0])
    nums = [int(x) for x in input_data[1:]]
    
    insert_pos = 0
    for i in range(n):
        if nums[i] != 0:
            nums[insert_pos] = nums[i]
            insert_pos += 1
            
    while insert_pos < n:
        nums[insert_pos] = 0
        insert_pos += 1
        
    print(" ".join(str(x) for x in nums))

if __name__ == '__main__':
    main()