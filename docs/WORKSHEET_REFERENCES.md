# Tham khảo: các dạng bài từ phiếu bài tập

Ngày 2026-12-08 bố mẹ gửi 36 phiếu bài tập in làm mẫu cho các dạng bài tiếp theo
(đợt 1: phiếu 1–16, đợt 2: phiếu 17–32, đợt 3: phiếu 33–36; bộ tham khảo đã đủ).
File này ghi lại **dạng bài, phạm vi số và cách chuyển sang app**. Ảnh gốc
không được đưa vào kho: kho công khai, còn ảnh là tài liệu của người khác
(Cô Bích, twistynoodle.com, FunMazeLand.com, thuvienchoimahoc.com ghi
“KHÔNG được bán”, myhomeschoolmath.com, funmom.tistory.com và grade1to6.com ghi
“All rights reserved”, worksheetfun.com, eduaakar.blogspot.com, liveworksheets.com,
mojoomi.com, dreamstime). Nội dung trong app phải tự viết theo dạng
bài, không chép số liệu hay hình vẽ của phiếu.

Cột **Trong app** cho biết dạng câu hỏi hiện có (`types.ts`) đã làm được chưa.

## 1. So sánh số: chọn số

| # | Phiếu | Dạng bài | Phạm vi | Trong app |
|---|---|---|---|---|
| 1 | Colour the biggest number | Một hàng 4 số, tô số **lớn nhất** | 1–10, 11–19, 20–41 | `single_choice` với 4 thẻ số. Chưa có bài này. |
| 2 | Circle the smaller number | Một hàng 3 số, khoanh số **bé nhất** | 11–21 | `single_choice`. Cần số đến 20. |
| 3 | Color the carrot with the larger number | Cặp 2 số, tô số **lớn hơn** | 1–10 | `single_choice` 2 thẻ số. Hỏi thẳng “số nào lớn hơn”, dễ hơn chọn dấu, hợp làm bước trước mục 2. |
| 4 | Color the light with the smaller number | Cặp 2 số, tô số **bé hơn** | 1–10 | Như trên, hỏi chiều “bé hơn”. |

Gợi ý nâng độ khó: đổi chiều câu hỏi xen kẽ (lớn nhất / bé nhất) trong cùng bài;
các số gần nhau (17, 18, 19) khó hơn số xa nhau (11, 19); số hai chữ số có cùng
hàng chục (23, 25, 24, 21) bắt bé nhìn hàng đơn vị.

## 2. So sánh số: điền dấu >, <, =

| # | Phiếu | Dạng bài | Phạm vi | Trong app |
|---|---|---|---|---|
| 28 | Cá sấu > < = (twistynoodle) | `a ○ b`, cá sấu há miệng về phía số lớn | 0–9, có số 0 | Đã có: `compare` trong `advanced.ts` (chọn dấu cho `a ? b`), hiện chỉ có 5 câu, số 3–9. |
| 29 | Xe tải | `a ○ b` trong thùng xe | 1–5 | Như trên. Phạm vi nhỏ, hợp làm bài mở đầu dễ (L2). |
| 30 | Greater than, less than or equal to | `a ○ b` | 1–10 | Như trên. |
| 31 | Membandingkan bilangan (cá sấu) | `a ○ b` | 2–19 | Như trên, cần thêm câu với số 11–19. |

Việc cần làm: thêm một bài luyện dấu riêng (hiện `compare` chỉ nằm rải rác trong
bài Nâng cao), có số 0, có cặp bằng nhau, rồi lên số đến 20. Hình cá sấu há
miệng là cách nhớ quen thuộc; gợi ý hiện tại (“Miệng dấu > mở về phía số lớn”)
có thể đổi thành “Cá sấu há miệng về phía số lớn hơn” nếu có hình cá sấu.

## 3. Số chẵn, số lẻ

| # | Phiếu | Dạng bài | Phạm vi | Trong app |
|---|---|---|---|---|
| 32 | Odd and Even (Grade 1) | Mỗi ô 2 số, khoanh số **chẵn** | 1–9 | Chưa có khái niệm chẵn/lẻ. `single_choice` 2 thẻ số, hoặc `multi_select` “Chọn tất cả số chẵn” trong 6 số. |
| 33 | Circle the number that is even | Như #32 | 1–25 | Như trên, bản khó hơn với số hai chữ số (chỉ cần nhìn chữ số cuối). |

Phiếu ghi “Grade 1”, khó hơn các mục khác. Nên dạy bằng hình trước: “xếp đôi
các quả táo, có thừa quả nào không?” (`choose` với nhóm hình), sau đó mới
dùng số.

## 3b. Số liền trước, liền sau, ở giữa

| # | Phiếu | Dạng bài | Phạm vi | Trong app |
|---|---|---|---|---|
| 34 | After, Before & Between | Ba cột: số liền sau, số liền trước, số ở giữa | 11–20 | Một phần: `between` trong `advanced.ts` hỏi “Số nào lớn hơn a và bé hơn b?” (2 câu, số đến 8). Chưa có câu liền trước / liền sau. |
| 35 | Write the missing number (Before / After / Between) | Như #34 | 0–10, có số 0 | Như trên. Phạm vi nhỏ, hợp bài mở đầu. |
| 36 | Write the missing number in each column | Như #34 | 3–31, có qua chục (29 _ 31, _ 30, 9 _) | Như trên. Câu qua chục (19 → 20, 29 → 30) là khó nhất, để L3–L4. |

Làm bằng `single_choice` với 3 thẻ số, câu hỏi hiện trên thẻ dạng `12, ?` /
`?, 13` / `16, ?, 18` (giống cách `bond` hiện “6 = 4 + ?”). Phương án sai nên là
số lệch 1 về phía kia (hỏi liền sau 12 thì có 11) và số lệch 2. Nên trộn ba kiểu
trong cùng bài, vì bé hay nhầm “trước” với “sau”.

## 4. Cộng, trừ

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

## 5. Quy luật hình

| # | Phiếu | Dạng bài | Trong app |
|---|---|---|---|
| 24 | Tìm quy luật và hoàn thành mẫu | 8 ô: vài ô đầu tô màu, các ô sau chỉ có viền hình; bé tô màu tiếp. Quy luật AB, ABBA, ABC, ABCA. | `pattern` (hàm `pattern` trong `expansion.ts`). Điểm mới: **hình đã cho sẵn, bé chỉ chọn màu**, và phải điền 4–5 ô liền. |
| 26 | What comes next? | 6 hình, điền 2 hình tiếp. AB, ABC, AAABC, ABCC, AABBA. | `pattern` với 2 ô trống: đã làm được. Nên thêm các quy luật dài AAB, ABB, AABB, ABCC. |
| 27 | Complete the Pattern | 4 hình, điền 2 hình. AB, AABB, ABBA, AABA, ABCA. | Như trên. Chỉ 4 hình mẫu cho quy luật 4 phần tử là khó (bé chưa thấy hết một vòng); để ở mức L3–L4. |

`pattern` lặp lại `unit` nên làm được mọi quy luật trên, chỉ cần soạn thêm câu.
Mức khó tăng dần: AB → ABC → AAB/ABB → AABB/ABBA → ít hình mẫu hơn, nhiều ô trống hơn.

## 6. Xếp tranh theo thứ tự câu chuyện

| # | Phiếu | Câu chuyện 4 tranh |
|---|---|---|
| 20 | Thả diều | Chơi thả diều → diều mắc cây, bạn trèo lên → bạn ngã, đau → nằm giường, tay bó bột |
| 21 | Giặt đồ | Cho đồ vào máy giặt → phơi → là (ủi) → gấp đồ |
| 22 | Dọn đồ chơi | Đồ chơi bừa trên thảm → cất gấu bông vào thùng → cất tiếp → thảm sạch, thùng đầy |
| 23 | Làm bánh mì kẹp | Hai lát bánh → phết bơ, mứt → thêm phô mai, rau → úp lại thành bánh |
| 25 | Trồng hoa | Chậu, đất, hạt → gieo hạt → tưới nước → hoa nở |

Trong app: dạng `ordering` đã có, và bài Nâng cao “Nề nếp bốn bước” (st-adv) đã
xếp việc buổi sáng / buổi tối theo thứ tự. Thiếu: **tranh vẽ từng bước**. Hiện
mỗi bước chỉ là một hình nhỏ, nên các câu chuyện có nhiều trạng thái của cùng một
vật (hạt → mầm → hoa; bánh → bánh kẹp) làm được bằng hình có sẵn, còn chuyện có
người và cảm xúc (thả diều, ngã) cần tranh vẽ riêng.

Truyện thả diều còn dạy an toàn (không trèo cây); khi làm nên thêm câu hỏi
“Bạn nên làm gì khi diều mắc cây?” với đáp án “Nhờ người lớn”.

## 7. Toán tư duy: cân

| # | Phiếu | Dạng bài | Trong app |
|---|---|---|---|
| 10 | Toán tư duy Cân nặng (táo/cam, chuối/lê) | Cân thăng bằng: 1 A = 2 B. Hỏi: 2 A = mấy B? Chọn 1 trong 3 nhóm hình. | `single_choice`, phương án là nhóm hình. Cần **hình cái cân** mới trong `VisualView`. |
| 11 | Toán tư duy Cân nặng (gấu/khủng long/robot) | Bắc cầu: gấu = khủng long, khủng long = 2 robot. Hỏi gấu = mấy robot? | Như trên, hai cân làm dữ kiện. Bài khó nhất trong bộ. |
| 12 | Math Game (cân lệch) | Cân nghiêng về bên nặng; cân thăng bằng là bằng nhau. Nối mỗi cân với vật đặt lên đĩa còn trống. | `matching`, cũng cần hình cái cân ở trạng thái thăng bằng / nghiêng trái / nghiêng phải. |

Đây là dạng **mới** đáng làm nhất: luyện suy luận, không cần đọc chữ. Việc cần
làm: thêm một loại hình `scale` (đĩa trái, đĩa phải, trạng thái nghiêng) vào
`VisualView`, rồi dùng lại `single_choice` / `matching`, không cần loại câu hỏi mới.

## 8. Tìm điểm khác nhau

| # | Phiếu | Dạng bài |
|---|---|---|
| 13 | Tìm điểm khác nhau (cổng trường mầm non, tranh nét) | Hai tranh, tìm 10 điểm khác |
| 14 | Spot the differences (sân chơi) | Hai tranh màu đơn giản, khoảng 6 điểm khác (chim, hoa, cờ, mây, mặt trời, xe tải, hòn đá) |
| 15 | Find the 10 differences (công viên) | Hai tranh màu nhiều chi tiết, 10 điểm khác (màu áo, mũ, cầu trượt, cặp sách…) |

**Chưa làm được** với các dạng hiện có: cần một loại câu hỏi mới để bé chạm
vào vùng trên tranh, kèm tranh vẽ riêng có toạ độ các điểm khác. Bản nhỏ làm
được ngay bằng `multi_select`: hai lưới 3×3 hình (emoji/hình có sẵn), hỏi
“Chọn những ô khác với bảng trên”. Bắt đầu với 2–3 điểm khác, sau đó tăng dần.

## 9. Mê cung

| # | Phiếu | Dạng bài | Cỡ |
|---|---|---|---|
| 16 | Gà mẹ tìm gà con | Từ góc trên trái đến góc dưới phải | khoảng 16×20 ô |
| 17 | Cua về bãi biển | Lối vào trên, lối ra dưới | khoảng 30×30 ô |
| 18 | Sâu về nhà nấm | Từ góc trên trái đến góc dưới phải | khoảng 25×30 ô |
| 19 | Mặt trời gặp mặt trăng | Khung hình bậc thang, nhiều ngõ cụt ngắn | khoảng 30×35 ô |

**Chưa làm được**: cần loại câu hỏi mới (lưới ô, bé chạm/kéo từng bước) và một
bộ sinh mê cung có đúng một lời giải. Cả bốn phiếu đều quá lớn cho màn hình và
ngón tay của bé; bản đầu nên 5×5, tăng dần đến khoảng 9×9. Phiếu mẫu cho thấy
hai ý hay giữ lại: nhân vật ở lối vào, đích là “nhà” của nhân vật.

## Thứ tự đề xuất

1. **Dùng ngay dạng sẵn có, chỉ thêm bài**:
   - chọn số lớn nhất / bé nhất (mục 1)
   - bài luyện dấu >, <, = riêng, số 0–20 (mục 2)
   - cộng/trừ trong 10, cộng trừ hai bước trong 20 (mục 4)
   - quy luật dài hơn: AAB, ABB, AABB, ABBA, ABCC (mục 5)
   - xếp thứ tự trồng cây, làm bánh bằng hình có sẵn (mục 6)
2. **Số liền trước, liền sau, ở giữa** đến 20, rồi qua chục đến 31 (mục 3b);
   **số chẵn, số lẻ** bằng hình trước, số sau (mục 3).
3. **Cái cân**: một loại hình mới, dùng lại dạng câu hỏi cũ (mục 7).
4. **Tranh truyện 4 bước** có nhân vật: cần vẽ tranh (mục 6).
5. **Tìm điểm khác** (bản lưới hình trước), rồi **mê cung**: cần loại câu hỏi mới (mục 8, 9).

## Đã đưa vào app (đợt 5, D-062)

Bốn kỹ năng “Luyện theo phiếu” (`src/data/demo/worksheets.ts`), mỗi kỹ năng đứng
ngay trước kỹ năng Nâng cao của thế giới đó; số liệu và hình do app tự soạn.

| Thế giới | Kỹ năng | Bài | Từ mục |
|---|---|---|---|
| Vương Quốc Số | So sánh và thứ tự số | Số nào lớn hơn? · Lớn nhất, bé nhất · Dấu lớn, bé, bằng · Trước, sau, ở giữa · Số chẵn, số lẻ | 1, 2, 3, 3b |
| Vương Quốc Số | Cộng trừ theo phiếu | Phép cộng trong 10 · Phép trừ trong 10 · Cộng trừ hai bước | 4 |
| Lâu Đài IQ | Quy luật theo phiếu | Hình gì tiếp theo? · Tô màu theo mẫu · Quy luật số | 5 |
| Đảo Tiếng Anh | Maths in English | Bigger or smaller? · Before, after, between · Even, plus, take away | 1, 2, 3, 3b, 4, 5 (tiếng Anh) |

## Đã đưa vào app (đợt 6, D-063)

Bốn dạng còn lại, có tranh vẽ mới và loại câu hỏi mới “mê cung”
(`src/data/demo/puzzles.ts`, `src/data/demo/maze.ts`).

| Thế giới | Kỹ năng | Bài | Từ mục |
|---|---|---|---|
| Lâu Đài IQ | Cái cân thần kỳ | Bên nào nặng hơn? · Đĩa trống cần mấy? · Cân bắc cầu | 7 |
| Lâu Đài IQ | Mê cung | Mê cung nhỏ (3×3, 4×4) · Mê cung lớn (5×5, 6×6) | 9 |
| Vườn Trí Nhớ | Tìm điểm khác nhau | Một điểm khác · Nhiều điểm khác | 8 |
| Thị Trấn Đến Trường | Kể chuyện theo tranh | Cây hoa và bánh mì · Gà con ra đời | 6 |

Khác với phiếu giấy: tìm điểm khác dùng hai bảng tranh ô vuông (không phải
một bức tranh vẽ lại); mê cung đi bằng cách chạm từng ô, không vẽ nét tự do;
truyện tranh dùng ba câu chuyện tự vẽ (trồng hoa, làm bánh mì kẹp, gà nở),
chưa có thả diều.
