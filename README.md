# TUU-CodeAgent

Trợ lý lập trình thông minh dành cho sinh viên, gồm một **tiện ích mở rộng Chrome** (giao diện) và một **máy chủ Express** (backend). Đề tài NCKH sinh viên, Trường Đại học Công đoàn, Khoa Công nghệ và Kỹ thuật.

Tính năng chính:

- Phân tích yêu cầu bài toán và sinh mã nguồn bằng Gemini (C++, Python, Java, JavaScript), trả lời dạng streaming.
- Tự sửa các lỗi thường gặp của mã do AI sinh ra (`repairCpp`, `normalizeJava`) và cho AI tự sửa khi biên dịch lỗi.
- Kiểm tra lỗi bằng cách **biên dịch thật** rồi nhờ AI tìm lỗi; có console "Chạy thử" nhập dữ liệu từng dòng.
- Giải thích mã từng dòng và trợ lý hỏi đáp (AI Tutor).
- Giao diện sáng/tối, tiếng Việt/tiếng Anh.

## Cấu trúc thư mục

```
backend/     Máy chủ Express: /api/generate, /api/generate-stream, /api/chat, /api/judge0/*
extension/   Tiện ích Chrome (Manifest V3): app.html, js/, css/
```

## Cài đặt và chạy

Yêu cầu: **Node.js 18 trở lên**, trình duyệt Chrome.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # trên Windows: copy .env.example .env
```

Mở file `.env` vừa tạo và điền giá trị (xem bảng bên dưới), rồi chạy:

```bash
npm run dev
```

Khi thấy dòng `Backend chạy tại http://localhost:3000` là máy chủ đã sẵn sàng. Kiểm tra nhanh: mở `http://localhost:3000/api/health`, sẽ thấy `{"ok":true}`. (Mở `http://localhost:3000/` báo "Cannot GET /" là bình thường, máy chủ chỉ có các đường `/api`.)

| Biến trong `.env` | Ý nghĩa |
|---|---|
| `GEMINI_API_KEY` | Khóa Gemini, lấy miễn phí tại Google AI Studio. Bắt buộc. |
| `ONLINECOMPILER_KEY` | Khóa OnlineCompiler.io để biên dịch và chạy thử mã. Cần cho Module 3 (Kiểm tra và sửa lỗi, Chạy thử). |
| `ALLOWED_ORIGINS` | Danh sách nguồn được gọi API, ngăn cách bằng dấu phẩy, ví dụ `chrome-extension://<id-extension>`. |
| `ALLOW_NO_ORIGIN` | Mặc định cho phép yêu cầu không có Origin (tiện khi phát triển). Đặt `false` nếu đưa máy chủ ra mạng công khai. |
| `PORT` | Cổng chạy, mặc định 3000. |

**Không đưa file `.env` lên GitHub.** Kho đã có `.gitignore` để chặn file này.

### 2. Tiện ích Chrome

1. Mở `chrome://extensions`.
2. Bật **Developer mode** (Chế độ nhà phát triển).
3. Bấm **Load unpacked** và chọn thư mục `extension`.
4. Bấm biểu tượng TUU-CodeAgent trên thanh công cụ để mở ứng dụng. Backend phải đang chạy ở `http://localhost:3000`.

Id của extension hiện ở thẻ extension trong `chrome://extensions`; điền vào `ALLOWED_ORIGINS` dạng `chrome-extension://<id>`.

## Chạy thử mã (Module 3)

Phần biên dịch và chạy thử đi qua đường `/api/judge0/*` của backend. Phiên bản hiện tại nhận yêu cầu theo kiểu Judge0 và chuyển sang dịch vụ **OnlineCompiler.io** (file `backend/onlineCompiler.js`). Một số nhãn trên giao diện vẫn ghi "Judge0" và "GCC 11" do để lại từ phiên bản trước.

## Benchmark

`backend/benchmark.mjs` đo tỉ lệ biên dịch và tỉ lệ qua test case trên 50 bài toán với 4 ngôn ngữ (danh sách ở `backend/problems.json`):

```bash
cd backend
node benchmark.mjs problems.json --langs cpp,python,java,js --concurrency 4
```

Kết quả trong các thư mục `out*`: lần chạy đầu tỉ lệ bài đạt 85,0%, sau hai hàm xử lý mã là 96,0%, sau khi cho AI tự sửa là 98,5%. Báo cáo chi tiết nằm trong báo cáo đề tài.

Lưu ý: `benchmark.mjs` dùng đường `/api/judge0/submissions/batch`. Cầu nối OnlineCompiler.io chưa hỗ trợ đường này. Để chạy lại benchmark, cần trỏ backend về một máy chủ Judge0 đầy đủ.

## Nhóm thực hiện

Tô Phương Linh (nhóm trưởng), Nguyễn Diệu Châu, Trần Minh Nguyệt, lớp CN1A. Người hướng dẫn: Lê Minh Tuấn.
