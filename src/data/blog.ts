import type { BlogCategory, BlogPost } from "@/types";

export const BLOG_CATEGORIES: BlogCategory[] = [
  "Phân tích thị trường",
  "Blog cá nhân",
  "Kiến thức Trading",
  "Tin hệ sinh thái",
];

export const defaultBlogPosts: BlogPost[] = [
  {
    id: "blog-xauusd-structure",
    slug: "goc-nhin-cau-truc-vang-xauusd-va-ky-luat-quan-ly-von",
    title: "Góc nhìn cấu trúc Vàng (XAUUSD) & Kỷ luật quản lý vốn khi thị trường ra tin mạnh",
    excerpt:
      "Cách nhận diện vùng thanh khoản trước các bản tin CPI/Non-Farm và lý do việc giữ kỷ luật khối lượng quan trọng hơn cố gắng đoán đỉnh đáy.",
    content: `Thị trường Vàng (XAUUSD) luôn có biên độ dao động lớn mỗi khi bước vào tuần có các bản tin kinh tế quan trọng từ Mỹ như CPI, PPI, FOMC hay Non-Farm Payrolls.

## 1. Hiểu bản chất quét thanh khoản trước tin
Trước thời điểm công bố tin khoảng 15–30 phút, spread thường giãn nhẹ và giá hay xuất hiện các nhịp quét hai đầu để kích hoạt lệnh dừng lỗ của đám đông. Nếu vào lệnh theo cảm tính ở vùng giữa biên độ, rủi ro bị quét SL là rất cao.

## 2. Nguyên tắc giao dịch kỷ luật từ Mr Leo
- Luôn kiểm tra Lịch kinh tế đầu ngày để đánh dấu các khung giờ tin đỏ (High Impact) của USD.
- Không tăng đột biến khối lượng (lot) để gỡ lệnh sau một chuỗi cắt lỗ.
- Ưu tiên chờ nến đóng cửa xác nhận cấu trúc rõ ràng sau khi nhịp biến động đầu tiên hạ nhiệt.
- Kết hợp tối ưu chi phí giao dịch qua Backcom để giảm áp lực phí spread/commission về dài hạn.

## 3. Lời kết
Giao dịch bền vững là cuộc chơi xác suất và quản trị rủi ro. Hãy coi mỗi lệnh giao dịch là một phần của kế hoạch dài hạn thay vì đặt cược tất tay vào một tin tức duy nhất.`,
    category: "Phân tích thị trường",
    coverImage: "/images/brand/og-cover.png",
    authorName: "Mr Leo",
    tags: ["XAUUSD", "Phân tích Vàng", "Quản lý vốn"],
    readTimeMinutes: 4,
    featured: true,
    isPublished: true,
    publishedAt: "2026-12-08T08:00:00.000Z",
    updatedAt: "2026-12-08T08:00:00.000Z",
  },
  {
    id: "blog-tam-su-trader-ky-luat",
    slug: "nhat-ky-mr-leo-vi-sao-trader-giao-dich-deu-can-toi-uu-chi-phi",
    title: "Nhật ký Mr Leo: Vì sao trader giao dịch đều đặn cần tối ưu chi phí Backcom từ ngày đầu?",
    excerpt:
      "Chia sẻ thực tế về bài toán chi phí giao dịch sau 1 năm: đôi khi sự khác biệt giữa tài khoản hòa vốn và tài khoản có lợi nhuận lại nằm ở chính phần phí bạn bỏ quên.",
    content: `Rất nhiều anh em mới bước vào thị trường chỉ tập trung đi tìm một phương pháp vào lệnh tỷ lệ thắng thật cao mà ít khi ngồi cộng lại tổng chi phí spread và commission đã trả cho sàn sau 6 tháng hoặc 1 năm.

## Con số thực tế ít ai để ý
Giả sử mỗi ngày bạn giao dịch trung bình 2 lot Vàng hoặc Forex, một tháng (22 phiên) tổng khối lượng là 44 lot. Nếu không kết nối nhận hoàn phí Backcom, toàn bộ phần hoa hồng đối tác mặc định sẽ nằm lại phía sàn. Ngược lại, khi liên kết đúng hệ thống minh bạch, khoản hoàn phí tích lũy hàng tuần/hàng tháng trở thành một lớp đệm tâm lý và tài chính cực kỳ giá trị.

## Triết lý xây dựng hệ sinh thái Backcom Mr Leo
- Minh bạch tuyệt đối: không giữ tiền, không yêu cầu mật khẩu tài khoản giao dịch.
- Không chỉ hoàn phí, mà còn đồng hành bằng công cụ Indicator, Robot EA và cộng đồng trao đổi kỷ luật.
- Tập trung vào giá trị dài hạn cho từng thành viên thay vì chạy theo lợi nhuận ngắn hạn.`,
    category: "Blog cá nhân",
    coverImage: "/images/brand/og-cover.png",
    authorName: "Mr Leo",
    tags: ["Blog cá nhân", "Backcom", "Tâm lý Trading"],
    readTimeMinutes: 3,
    featured: false,
    isPublished: true,
    publishedAt: "2026-12-06T09:30:00.000Z",
    updatedAt: "2026-12-06T09:30:00.000Z",
  },
];
