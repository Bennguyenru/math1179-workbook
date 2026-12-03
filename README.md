# MATH1179 Workbook: tài liệu ôn tập tương tác

> **Đây là tài liệu ôn tập** cho học phần MATH1179 *Mathematics for Computer Science* (University of Greenwich). Toàn bộ bài tập trong workbook được chuyển sang một trang web để bạn điền đáp án trực tiếp, xem gợi ý và tự kiểm tra kết quả ngay trên trình duyệt.

**Mở trang ôn tập:** https://bennguyenru.github.io/math1179-workbook/

## Giới thiệu

Workbook gốc (Dr Yvonne Fryer, September 2025) là bản PDF để in ra và viết tay. Bản web này giữ nguyên nội dung 12 chương và thêm ba thứ mà bản giấy không có: bộ chấm tự động cho từng ý, gợi ý cách làm khi bạn bí, và lời giải chi tiết bằng tiếng Việt kèm hình minh họa (biểu đồ Venn, đồ thị hàm số, cây nhị phân, cây khung nhỏ nhất, biểu đồ thống kê). Đề bài giữ tiếng Anh như workbook để bạn quen với thuật ngữ khi đi thi.

Các chương: Sets, Numbers, Algebra, Logic (mệnh đề và vị từ), Relations and Functions, Trigonometry, Pattern Matching and Unification, Vectors and Matrices, Graph Theory, Algorithms, Data and Statistics, Probability, cùng một trang công thức tra cứu nhanh.

## Cách sử dụng

Mở đường link ở trên, đọc trang Giới thiệu rồi chọn chương ở cột bên trái. Tự làm từng câu, sau đó nhấn Enter hoặc bấm **Kiểm tra**. Ý đúng tô xanh, ý sai tô đỏ kèm lý do (sai định dạng, thiếu nghiệm, sai kích thước ma trận...). Bấm **Gợi ý** khi cần hướng đi, **Hiện đáp án** khi muốn đối chiếu. Những câu cần vẽ hình hoặc trả lời bằng lời có đáp án mẫu để bạn tự chấm.

Bộ chấm hiểu nhiều cách viết tương đương. Ô logic so sánh bảng chân trị, nên `p ∨ q` và `~(~p & ~q)` đều được tính đúng. Ô công thức thử biểu thức của bạn tại nhiều giá trị, nên `0.2(S − 6000)` và `0.2S − 1200` đều đúng. Các câu về đồ thị như walk, cây khung, cây khung nhỏ nhất được kiểm tra bằng thuật toán, nên mọi đáp án hợp lệ đều được chấp nhận.

| Loại đáp án | Ví dụ cách nhập |
|---|---|
| Phân số, hỗn số | `6/7`, `2 6/7` |
| Lũy thừa của 10 | `4.62×10^16`, `4.62e16` |
| Có π hoặc căn | `7π/6`, `7pi/6`, `-1/√3` |
| Tập hợp | `{1, 3, 5}`, `∅` |
| Logic | `¬p ∧ q`, `~p & q`, `p -> q` |
| Ma trận (theo hàng) | `1 2; 3 4` |
| Phép tính không thực hiện được | `impossible` |
| Cạnh hoặc walk trong đồ thị | `ab, bc, ce` hoặc `a, f, e` |

Thanh **Ký hiệu** ở cuối trang chèn nhanh ∪ ∩ ∅ ∈ ¬ ∧ → π √ vào ô đang gõ. Tiến độ được lưu trong trình duyệt (localStorage), không gửi đi đâu.

Muốn dùng không cần mạng, tải file `index.html` về và mở bằng trình duyệt là chạy (chỉ phông chữ cần mạng, thiếu mạng sẽ dùng phông hệ thống).

## Bài kiểm tra thử (35 đề)

MATH1179 có hai bài đánh giá, cả hai làm online trên Moodle và chấm tự động; qua môn khi tổng điểm từ 40 trở lên. Mục **Bài kiểm tra** trên trang mô phỏng hai bài này, ưu tiên bài cuối kỳ:

| Bài | Trọng số | Đề thử | Phạm vi | Thời gian |
|---|---|---|---|---|
| Coursework 2 (cuối kỳ) | 60% | 20 đề × 25 câu | Toàn bộ 12 chương | 1 giờ |
| Coursework 1 (đã thi) | 40% | 15 đề × 15 câu | Sets, Numbers, Algebra, Logic, Functions | 2 giờ |

Thông số Coursework 2 lấy theo mô tả trên Moodle: 25 câu trong 1 giờ, chỉ được làm một lần, được dùng Moodle, ghi chú và máy tính. Người đã thi Coursework 1 thật nhận xét đề thật khó hơn bộ đề ôn tập cũ khoảng 20%, nên đề cuối kỳ thử được làm khó hơn tương ứng. Khoảng 70% số câu lấy từ bộ sinh câu nhiều bước. Trắc nghiệm có 5 phương án thay vì 4, phần lớn câu tính toán phải tự gõ đáp án, và trung bình mỗi câu chỉ có khoảng 2,4 phút.

Các dạng khó bám theo ví dụ trong notes của module (Part 1 và Part 2):

* Sets: Venn ba tập với câu hỏi "đúng một" hoặc "đúng hai", và rút gọn bằng luật tập hợp.
* Numbers: số bù hai 8 bit, phép tính trộn nhiều cơ số, nghịch đảo modulo.
* Algebra: công thức nghiệm với nghiệm vô tỉ, đổi chủ ngữ công thức có căn và lũy thừa.
* Logic: phân loại tautology, suy luận ba tiền đề bằng lời, rút gọn mạch logic, lượng từ hai biến.
* Functions: hàm ngược của hàm phân thức, hợp của quan hệ, phương trình mũ.
* Trigonometry: phương trình lượng giác bậc hai, định lý sin và cos, viên phân lớn.
* Pattern Matching and Unification: unification lồng nhau.
* Vectors and Matrices: tổ hợp phép biến hình, phép quay góc bất kỳ, ma trận suy biến.
* Graph Theory: phân biệt walk, trail và path, từng bước Kruskal, đếm walk bằng A³.
* Algorithms: đếm phép tính T(n), bài người bán hàng (n!), bậc độ lớn, máy Turing, từng bước tìm kiếm nhị phân.
* Data and Statistics: độ lệch chuẩn của dữ liệu nhóm và từ Σx, Σx², các loại dữ liệu.
* Probability: xác suất có điều kiện từ bảng, rút không hoàn lại, ít nhất một lần, Bayes.

Hai tập notes 2021-22 còn có Sequences and Series, Complex Numbers và Calculus. Workbook 2025-26 không có ba chương này nên đề thử không đưa vào.

Trang làm bài theo bố cục quiz quen thuộc. Mỗi trang một câu, có khung thông tin và nút đánh dấu câu, bảng điều hướng kèm đồng hồ đếm ngược. Trước khi nộp có trang tóm tắt; sau khi nộp có trang xem lại gồm điểm quy về thang 100, kết quả theo chương, đáp án đúng và lời giải. Hết giờ bài tự nộp.

Mỗi đề được sinh từ một seed cố định nên ai mở cũng thấy cùng bộ câu hỏi. `tests/exams.test.js` kiểm tra đủ 725 câu của 35 đề: đáp án chuẩn phải được chấm đúng, đáp án sai phải bị chấm sai, không có phương án trùng, và mỗi đề phải đúng phân bổ chương cùng số câu từng dạng.

## Lưu ý quan trọng

Đây **không phải tài liệu chính thức** của University of Greenwich và không thay thế workbook, bài giảng trên Moodle hay hướng dẫn của giảng viên. Đáp án và lời giải do người biên soạn tự làm và đã được kiểm tra bằng máy, nhưng vẫn có thể còn sai sót. Nếu bạn thấy chỗ nào chưa đúng, hãy mở một [Issue](../../issues). Hãy dùng trang để tự luyện, không dùng để chép đáp án nộp bài.

Một số điểm cần biết khi ôn: câu 10 chương 5 dựa vào ví dụ trong bài giảng nên trang chỉ ghi cách làm; câu 12(ii) chương 4 được đọc theo hình là dây rẽ nhánh xuất phát từ p; câu 7 chương 12 có số liệu không nhất quán trong đề và lời giải có ghi chú điều này.

## Cấu trúc mã nguồn

Trang là một file HTML tự chứa, không cần thư viện ngoài. Mã nguồn tách thành các phần trong `src/`:

| File | Nội dung |
|---|---|
| `src/head.html` | Tiêu đề, CSS (sáng/tối), khung giao diện |
| `src/engine.js` | Bộ phân tích biểu thức số, logic, tập hợp, ma trận và hàm chấm điểm |
| `src/svg.js` | Vẽ hình minh họa cho lời giải (đồ thị, Venn, cây, biểu đồ) |
| `src/data0.js` | Hàm dựng các loại câu hỏi |
| `src/data1.js` ... `data3.js` | Nội dung 12 chương: đề, gợi ý, đáp án, lời giải |
| `src/formulae.js` | Trang công thức và trang giới thiệu |
| `src/exam.js` | Bộ sinh 35 đề thi thử (seed cố định), gồm bộ câu khó cho đề cuối kỳ, đáp án và phương án nhiễu |
| `src/exam-ui.js` | Trang làm bài: đồng hồ, điều hướng, nộp bài, xem lại |
| `src/ui.js` | Hiển thị, chấm điểm, lưu tiến độ |

Build và kiểm thử (cần Node.js 18 trở lên):

```bash
npm run build   # ghép src/ thành index.html
npm test        # build rồi chạy ba bộ kiểm thử
```

`tests/answers.test.js` đưa đáp án chuẩn của toàn bộ 490 ý workbook qua bộ chấm để chắc chắn không có ý nào bị chấm sai. `tests/inputs.test.js` thử các cách nhập thực tế của sinh viên, gồm cả những cách nhập phải bị từ chối (ví dụ viết `0.6` khi đề yêu cầu phân số).

Để sửa nội dung một câu, mở file `src/dataN.js` của chương đó, sửa rồi chạy `npm test`.

## Bản quyền

Đề bài trích từ workbook MATH1179 thuộc bản quyền của University of Greenwich và được dùng ở đây cho mục đích ôn tập, phi thương mại. Nếu bạn là chủ sở hữu nội dung và muốn gỡ, vui lòng mở Issue, kho sẽ được gỡ ngay.

Phần mã nguồn (bộ chấm, giao diện, công cụ build) phát hành theo giấy phép MIT, xem `LICENSE`.
