import sys

def main():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    
    n = int(input_data[0])
    target = int(input_data[1])
    
    nums = []
    for i in range(2, 2 + n):
        nums.append(int(input_data[i]))
        
    num_map = {}
    
    for i in range(n):
        current_num = nums[i]
        complement = target - current_num
        
        if complement in num_map:
            print(f"{num_map[complement]} {i}")
            return
            
        num_map[current_num] = i

if __name__ == '__main__':
    main()