# Tham khảo: các dạng bài từ phiếu bài tập

Bố mẹ gửi 16 phiếu bài tập in (ngày 2026-12-08) làm mẫu cho các dạng bài tiếp theo.
File này ghi lại **dạng bài, phạm vi số và cách chuyển sang app**. Ảnh gốc
không được đưa vào kho: kho công khai, còn ảnh là tài liệu của người khác
(Cô Bích, twistynoodle.com, FunMazeLand.com, thuvienchoimahoc.com ghi
“KHÔNG được bán”, dreamstime). Nội dung trong app phải tự viết theo dạng bài,
không chép số liệu hay hình vẽ của phiếu.

Cột **Trong app** cho biết dạng câu hỏi hiện có (`types.ts`) đã làm được chưa.

## 1. So sánh số

| # | Phiếu | Dạng bài | Phạm vi | Trong app |
|---|---|---|---|---|
| 1 | Colour the biggest number | Một hàng 4 số, tô số **lớn nhất** | 1–10, 11–19, 20–41 | `single_choice` với 4 thẻ số. Chưa có: `compare` trong `advanced.ts` là chọn dấu >, <, = cho 2 số đến 10, không phải chọn số lớn nhất. |
| 2 | Circle the smaller number | Một hàng 3 số, khoanh số **bé nhất** | 11–21 | `single_choice`. Cần số đến 20. |
| 3 | Color the carrot with the larger number | Cặp 2 số, tô số **lớn hơn** | 1–10 | `single_choice` 2 thẻ số. Gần với `compare` (chọn dấu) nhưng hỏi thẳng “số nào lớn hơn”, dễ hơn cho bé mới học. |
| 4 | Color the light with the smaller number | Cặp 2 số, tô số **bé hơn** | 1–10 | Như trên, hỏi chiều “bé hơn”. |

Gợi ý nâng độ khó: đổi chiều câu hỏi xen kẽ (lớn nhất / bé nhất) trong cùng bài;
các số gần nhau (17, 18, 19) khó hơn số xa nhau (11, 19); số hai chữ số có cùng
hàng chục (23, 25, 24, 21) bắt bé nhìn hàng đơn vị.

## 2. Cộng, trừ

| # | Phiếu | Dạng bài | Phạm vi | Trong app |
|---|---|---|---|---|
| 5 | Bài tập Toán (xanh dương) | `a + b = ?`, 30 phép | tổng ≤ 10, có `+ 0` | `single_choice` với phép tính hiện trên thẻ (`glyphFontSize` đã xử lý chữ dài). |
| 6 | Bài tập Toán (xanh lá) | `a − b = ?`, 30 phép | trong 10, có `− 0` và `7 − 7` | Như trên. Hiện chỉ có `bond` (“6 = 4 + ?”) và vài câu `twoStep`; chưa có bài luyện trừ riêng. |
| 7 | ADDITION – Let’s add and learn | 45 phép cộng | tổng ≤ 10 | Như #5. Dạng luyện nhiều, hợp một bài “luyện nhanh” 8–10 câu. |
| 8 | Subtract (trang 55) | `a − b − c = ?` | số đầu 11–20, kết quả ≥ 0 | `twoStep` đã tính được `a − b − c`, nhưng nội dung hiện tại chỉ dùng số đến 10. Cần thêm câu với số đến 20. |
| 9 | MATEMATIKA | `a ± b ± c = ?` | các số ≤ 9, kết quả ≤ 12 | `twoStep` (đã có câu “3 + 2 − 1”). Thêm nhiều câu hơn. |

Lưu ý khi tự sinh đề:
- Kết quả và mọi bước trung gian phải **≥ 0**. Phiếu #9 có câu `6 − 2 − 8`
  ra số âm, là lỗi của phiếu; không đưa dạng này vào app.
- Phương án sai nên là kết quả của lỗi hay gặp: lệch 1 (đếm thiếu/thừa), làm
  ngược phép (cộng thay vì trừ), chỉ làm bước đầu.
- `+ 0`, `− 0`, `a − a` là câu riêng để bé hiểu số 0, không phải câu dễ ngẫu nhiên.

## 3. Toán tư duy: cân

| # | Phiếu | Dạng bài | Trong app |
|---|---|---|---|
| 10 | Toán tư duy Cân nặng (táo/cam, chuối/lê) | Cân thăng bằng: 1 A = 2 B. Hỏi: 2 A = mấy B? Chọn 1 trong 3 nhóm hình. | `single_choice`, phương án là nhóm hình. Cần **hình cái cân** mới trong `VisualView`. |
| 11 | Toán tư duy Cân nặng (gấu/khủng long/robot) | Bắc cầu: gấu = khủng long, khủng long = 2 robot. Hỏi gấu = mấy robot? | Như trên, hai cân làm dữ kiện. Bài khó nhất trong bộ. |
| 12 | Math Game (cân lệch) | Cân nghiêng về bên nặng; cân thăng bằng là bằng nhau. Nối mỗi cân với vật đặt lên đĩa còn trống. | `matching`, cũng cần hình cái cân ở trạng thái thăng bằng / nghiêng trái / nghiêng phải. |

Đây là dạng **mới** đáng làm nhất: luyện suy luận, không cần đọc chữ. Việc cần
làm: thêm một loại hình `scale` (đĩa trái, đĩa phải, trạng thái nghiêng) vào
`VisualView`, rồi dùng lại `single_choice` / `matching`, không cần loại câu hỏi mới.

## 4. Tìm điểm khác nhau

| # | Phiếu | Dạng bài |
|---|---|---|
| 13 | Tìm điểm khác nhau (cổng trường mầm non, tranh nét) | Hai tranh, tìm 10 điểm khác |
| 14 | Spot the differences (sân chơi) | Hai tranh màu đơn giản, khoảng 6 điểm khác (chim, hoa, cờ, mây, mặt trời, xe tải, hòn đá) |
| 15 | Find the 10 differences (công viên) | Hai tranh màu nhiều chi tiết, 10 điểm khác (màu áo, mũ, cầu trượt, cặp sách…) |

**Chưa làm được** với các dạng hiện có: cần một loại câu hỏi mới để bé chạm
vào vùng trên tranh, kèm tranh vẽ riêng có toạ độ các điểm khác. Bản nhỏ làm
được ngay bằng `multi_select`: hai lưới 3×3 hình (emoji/hình có sẵn), hỏi
“Chọn những ô khác với bảng trên”. Bắt đầu với 2–3 điểm khác, sau đó tăng dần.

## 5. Mê cung

| # | Phiếu | Dạng bài |
|---|---|---|
| 16 | Mê cung gà mẹ – gà con | Vẽ đường từ gà mẹ đến gà con |

**Chưa làm được**: cần loại câu hỏi mới (lưới ô, bé chạm/kéo từng bước) và một
bộ sinh mê cung có đúng một lời giải. Phiếu mẫu là mê cung khoảng 16×20 ô, quá
lớn cho màn hình bé; bản đầu nên 5×5 đến 7×7 ô.

## Thứ tự đề xuất

1. **Dùng ngay dạng sẵn có**: so sánh 3–4 số đến 20, cộng/trừ trong 10, trừ và
   cộng trừ hai bước trong 20. Chỉ cần thêm bài, không cần code giao diện mới.
2. **Cái cân**: một loại hình mới, dùng lại dạng câu hỏi cũ.
3. **Tìm điểm khác** (bản lưới hình trước), rồi **mê cung**: cần loại câu hỏi mới.

Chưa mục nào ở trên được làm trong app; đây là tài liệu tham khảo cho các đợt sau.
