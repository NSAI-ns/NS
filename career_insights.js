/**
 * ============================================================================
 * NS AI — BỘ DỮ LIỆU TRI THỨC NGHỀ NGHIỆP DÙNG CHUNG (CAREER INSIGHTS DATA)
 * Cung cấp thông tin chuẩn hóa 5 khối cho 24 nhóm ngành đào tạo chính quy:
 *   1. Khối xét tuyển & Cảnh báo môn học cốt lõi
 *   2. Trường đào tạo thế mạnh & Lời khuyên đề án tuyển sinh
 *   3. Bản chất đào tạo, tiến trình năm học, công cụ thực tế & kỹ năng trọng tâm
 *   4. Cái giá phải trả (Đúng 3 áp lực / mặt trái thực tế không né tránh)
 *   5. Mức lương tham khảo (Mới ra trường vs Sau 5-8 năm) & Hệ số tăng trưởng
 *
 * Tương thích 100% giữa Giao diện Kết quả (UI) và Chatbot Hướng nghiệp (NS AI).
 * Gán vào window.CAREER_INSIGHTS_DATA để tương thích với chế độ chạy trực tiếp file://.
 * ============================================================================
 */

(function () {
    'use strict';

    const CAREER_INSIGHTS = {
        "Công nghệ thông tin & Lập trình phần mềm": {
            id: "cntt",
            name: "Công nghệ thông tin & Lập trình phần mềm",
            combos: [
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPrimary: true },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Mở rộng", isPrimary: false },
                { code: "D07", subjects: "Toán · Hóa học · Tiếng Anh", tag: "Dự phòng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPopular: true },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPopular: true },
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Mở rộng", isPopular: false },
                { combo: "D07", subjects: "Toán · Hóa học · Tiếng Anh", tag: "Dự phòng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Toán & tư duy logic",
            coreSubjectAlert: {
                subject: "Toán học (Tư duy logic & Giải thuật)",
                reason: "Nền tảng Toán rời rạc và Giải thuật rất nặng. Học yếu Toán sẽ khó tiếp cận lập trình nâng cao và tối ưu hệ thống."
            },
            schoolAdvice: {
                abilityFit: "💡 Chọn trường VỪA SỨC (-1.5đ)",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 – 4.5 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Nhập môn", desc: "Toán cao cấp, Nhập môn lập trình (C/C++), Tiếng Anh chuyên ngành." },
                    { year: "Năm 2", stage: "Cơ sở ngành & Công cụ", desc: "Cấu trúc dữ liệu & Giải thuật, OOP, Cơ sở dữ liệu SQL, Mạng máy tính." },
                    { year: "Năm 3", stage: "Chuyên sâu & Đồ án", desc: "Phát triển Web/Mobile, Kiến trúc phần mềm, DevOps, Đồ án nhóm." },
                    { year: "Năm 4-5", stage: "Thực tập & Khóa luận", desc: "Thực tập doanh nghiệp (OJT 6 tháng), Khóa luận tốt nghiệp và đi làm." }
                ],
                plainExplanation: "Lập trình web, app, dữ liệu lớn bằng Python, JS, SQL, Git.",
                tools: ["VS Code", "Git/GitHub", "Python", "JavaScript/TypeScript", "Docker", "PostgreSQL", "React/Node.js", "Postman"],
                skills: [
                    { icon: "🧩", name: "Tư duy giải thuật" },
                    { icon: "💻", name: "Clean Code" },
                    { icon: "🤝", name: "Làm việc nhóm" },
                    { icon: "🌐", name: "Tiếng Anh IT" }
                ]
            },
            harshRealities: [
                { icon: "⏰", title: "Cày đêm sửa lỗi và trực dự án gấp.", desc: "Cày đêm sửa lỗi và trực dự án gấp." },
                { icon: "🔄", title: "Công nghệ đổi mới nhanh, phải tự học liên tục.", desc: "Công nghệ đổi mới nhanh, phải tự học liên tục." },
                { icon: "🩺", title: "Ngồi máy tính nhiều, dễ đau lưng mỏi mắt.", desc: "Ngồi máy tính nhiều, dễ đau lưng mỏi mắt." }
            ],
            salary: {
                entry: "9 – 15 Triệu / tháng",
                experienced: "30 – 50 Triệu / tháng",
                multiplier: "×3.2",
                note: "⚠️ Chỉ tham khảo: tùy công ty và kỹ năng",
                entryBarPercent: 35,
                expBarPercent: 90
            },
            closingQuestion: "Điểm Toán và tư duy logic của bạn hiện có đạt từ 7.5 trở lên để tự tin cày thuật toán mỗi ngày không?"
        },

        "Khoa học máy tính & Trí tuệ nhân tạo (AI)": {
            id: "cs_ai",
            name: "Khoa học máy tính & Trí tuệ nhân tạo (AI)",
            combos: [
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPrimary: true },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPopular: true },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPopular: true },
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Điểm Toán trên 8.0",
            coreSubjectAlert: {
                subject: "Toán cao cấp (Đại số tuyến tính & Xác suất)",
                reason: "Mô hình Machine Learning và Deep Learning xây dựng trên ma trận. Hổng Toán chỉ dừng ở mức cài thư viện có sẵn."
            },
            schoolAdvice: {
                abilityFit: "💡 Điểm chuẩn rất cao, cần dự phòng",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 – 5 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Toán nâng cao", desc: "Đại số tuyến tính, Giải tích đa biến, Xác suất thống kê, Python căn bản." },
                    { year: "Năm 2", stage: "Cơ sở KHMT & Dữ liệu", desc: "Cấu trúc dữ liệu nâng cao, Toán rời rạc, Cơ sở dữ liệu NoSQL, Xử lý dữ liệu lớn." },
                    { year: "Năm 3", stage: "Chuyên sâu AI & Học máy", desc: "Machine Learning, Deep Learning, Xử lý ảnh số (CV), Xử lý ngôn ngữ tự nhiên (NLP)." },
                    { year: "Năm 4-5", stage: "Nghiên cứu & Khóa luận", desc: "Huấn luyện mô hình LLM/GenAI, Nghiên cứu R&D, Viết bài báo khoa học và thực tập." }
                ],
                plainExplanation: "Nghiên cứu mô hình học máy, dữ liệu lớn bằng PyTorch, TensorFlow.",
                tools: ["Python", "PyTorch", "TensorFlow", "Jupyter", "Scikit-Learn", "HuggingFace", "CUDA", "Pandas/NumPy"],
                skills: [
                    { icon: "🤖", name: "Mô hình AI" },
                    { icon: "📊", name: "Toán giải thuật" },
                    { icon: "🧠", name: "Học sâu" },
                    { icon: "🔬", name: "Thị giác máy" }
                ]
            },
            harshRealities: [
                { icon: "🧮", title: "Toán cao cấp và giải thuật cực kỳ nặng.", desc: "Toán cao cấp và giải thuật cực kỳ nặng." },
                { icon: "💸", title: "Thiếu tài nguyên GPU mạnh để thử nghiệm mô hình.", desc: "Thiếu tài nguyên GPU mạnh để thử nghiệm mô hình." },
                { icon: "⚡", title: "Cạnh tranh toàn cầu từ nhân tài quốc tế.", desc: "Cạnh tranh toàn cầu từ nhân tài quốc tế." }
            ],
            salary: {
                entry: "12 – 20 Triệu / tháng",
                experienced: "45 – 80 Triệu / tháng",
                multiplier: "×3.8",
                note: "⚠️ Chỉ tham khảo: tùy năng lực và dự án",
                entryBarPercent: 40,
                expBarPercent: 95
            },
            closingQuestion: "Điểm Toán và tư duy Đại số/Xác suất của bạn có đủ vững (trên 8.0) để theo đuổi giải thuật AI không?"
        },

        "Kinh tế / Quản trị kinh doanh & Marketing": {
            id: "qtkd_mkt",
            name: "Kinh tế / Quản trị kinh doanh & Marketing",
            combos: [
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPrimary: true },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Nhiều trường ĐH Kinh tế", isPrimary: false },
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPrimary: false },
                { code: "D07", subjects: "Toán · Hóa học · Tiếng Anh", tag: "Mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPopular: true },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPopular: true },
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Nhạy thị trường & giỏi Tiếng Anh",
            coreSubjectAlert: {
                subject: "Tiếng Anh & Tư duy phân tích số liệu",
                reason: "Chiến dịch tiếp thị số và case study quốc tế đều bằng tiếng Anh; thiếu ngoại ngữ sẽ rất khó thăng tiến quản lý."
            },
            schoolAdvice: {
                abilityFit: "💡 Chọn trường có đối tác doanh nghiệp",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Kinh tế vi mô", desc: "Kinh tế vi mô, vĩ mô, Pháp luật đại cương, Tiếng Anh thương mại." },
                    { year: "Năm 2", stage: "Cơ sở ngành & Marketing", desc: "Nguyên lý Marketing, Quản trị học, Hành vi người tiêu dùng, Nghiên cứu thị trường." },
                    { year: "Năm 3", stage: "Chuyên sâu & Chiến dịch", desc: "Digital Marketing, Quản trị chuỗi giá trị, Brand Management, Chạy chiến dịch giả lập." },
                    { year: "Năm 4", stage: "Thực tập & Khóa luận", desc: "Thực tập tại phòng Marketing/Sales doanh nghiệp, Đồ án kinh doanh tốt nghiệp." }
                ],
                plainExplanation: "Quản trị doanh nghiệp, chạy quảng cáo số qua Meta Ads, Google Ads.",
                tools: ["Excel nâng cao", "PowerBI", "Google Analytics", "Meta Ads Manager", "Canva", "HubSpot CRM", "TikTok Ads"],
                skills: [
                    { icon: "📈", name: "Quảng cáo Ads" },
                    { icon: "📊", name: "Phân tích Data" },
                    { icon: "🤝", name: "Chốt hợp đồng" },
                    { icon: "✍️", name: "Nội dung viral" }
                ]
            },
            harshRealities: [
                { icon: "🎯", title: "Áp lực doanh số KPI hàng tuần căng thẳng.", desc: "Áp lực doanh số KPI hàng tuần căng thẳng." },
                { icon: "📉", title: "Chi phí quảng cáo tăng, tài khoản dễ bị khóa.", desc: "Chi phí quảng cáo tăng, tài khoản dễ bị khóa." },
                { icon: "🌪️", title: "Thị hiếu khách hàng thay đổi nhanh chóng mặt.", desc: "Thị hiếu khách hàng thay đổi nhanh chóng mặt." }
            ],
            salary: {
                entry: "7 – 12 Triệu / tháng",
                experienced: "25 – 45 Triệu / tháng",
                multiplier: "×3.5",
                note: "⚠️ Chỉ tham khảo: hoa hồng theo doanh số bán",
                entryBarPercent: 30,
                expBarPercent: 85
            },
            closingQuestion: "Điểm Tiếng Anh hoặc Toán của bạn có đạt từ 7.5 trở lên để tự tin đọc tài liệu thị trường quốc tế không?"
        },

        "Tài chính - Ngân hàng & Kế toán - Kiểm toán": {
            id: "tc_kt",
            name: "Tài chính - Ngân hàng & Kế toán - Kiểm toán",
            combos: [
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPrimary: true },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Nhiều trường xét tuyển", isPrimary: false },
                { code: "D07", subjects: "Toán · Hóa học · Tiếng Anh", tag: "Mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPopular: true },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Khối kinh tế ưu tiên", isPopular: true },
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Toán & cẩn trọng số",
            coreSubjectAlert: {
                subject: "Toán học & Tính cẩn trọng với số liệu",
                reason: "Báo cáo tài chính yêu cầu chính xác 100%. Tính cách hấp tấp, sợ bảng tính Excel sẽ rất áp lực khi làm việc."
            },
            schoolAdvice: {
                abilityFit: "💡 Chọn trường có chứng chỉ ACCA",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Kinh tế học", desc: "Toán cao cấp, Kinh tế vi mô/vĩ mô, Nguyên lý kế toán căn bản." },
                    { year: "Năm 2", stage: "Cơ sở ngành & Thuế", desc: "Kế toán tài chính, Luật thuế, Thị trường tài chính, Tài chính doanh nghiệp." },
                    { year: "Năm 3", stage: "Chuyên sâu & Kiểm toán", desc: "Kiểm toán căn bản, Thẩm định giá, Định giá chứng khoán, Phần mềm kế toán MISA/SAP." },
                    { year: "Năm 4", stage: "Thực tập & Khóa luận", desc: "Thực tập tại công ty kiểm toán Big 4 hoặc ngân hàng, Hoàn thiện khóa luận." }
                ],
                plainExplanation: "Phân tích tài chính, báo cáo thuế bằng Excel, SAP, Python tài chính.",
                tools: ["Excel Advanced", "MISA", "SAP ERP", "PowerBI", "Bloomberg Terminal", "SPSS", "Python tài chính"],
                skills: [
                    { icon: "📊", name: "Báo cáo thuế" },
                    { icon: "⚖️", name: "Kiểm soát vốn" },
                    { icon: "💻", name: "Phần mềm ERP" },
                    { icon: "💹", name: "Định giá vốn" }
                ]
            },
            harshRealities: [
                { icon: "⚖️", title: "Trách nhiệm pháp lý lớn, một số sai đền nặng.", desc: "Trách nhiệm pháp lý lớn, một số sai đền nặng." },
                { icon: "⏳", title: "Mùa quyết toán thuế làm việc kiệt sức xuyên đêm.", desc: "Mùa quyết toán thuế làm việc kiệt sức xuyên đêm." },
                { icon: "🤖", title: "AI tự động hóa dần các tác vụ cơ bản.", desc: "AI tự động hóa dần các tác vụ cơ bản." }
            ],
            salary: {
                entry: "8 – 13 Triệu / tháng",
                experienced: "28 – 45 Triệu / tháng",
                multiplier: "×3.2",
                note: "⚠️ Chỉ tham khảo: tăng mạnh khi có CFA",
                entryBarPercent: 32,
                expBarPercent: 88
            },
            closingQuestion: "Điểm Toán và độ cẩn trọng với số liệu của bạn có tự tin đạt trên 7.5 để tránh mọi sai sót kế toán không?"
        },

        "Y khoa / Dược học & Khoa học sức khỏe": {
            id: "y_duoc",
            name: "Y khoa / Dược học & Khoa học sức khỏe",
            combos: [
                { code: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Tổ hợp truyền thống số 1", isPrimary: true },
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Xét tuyển ngành Dược / Y sinh", isPrimary: false },
                { code: "D07", subjects: "Toán · Hóa học · Tiếng Anh", tag: "Mở rộng", isPrimary: false },
                { code: "B08", subjects: "Toán · Sinh học · Tiếng Anh", tag: "Chương trình tiên tiến", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Tổ hợp cốt lõi", isPopular: true },
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Ngành Dược / Y sinh", isPopular: false },
                { combo: "D07", subjects: "Toán · Hóa học · Tiếng Anh", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Học lực Sinh - Hóa giỏi",
            coreSubjectAlert: {
                subject: "Sinh học & Hóa học (Giải phẫu & Dược lý)",
                reason: "Hàng nghìn trang giáo trình giải phẫu, dược lý và sinh lý bệnh. Bắt buộc có trí nhớ tốt và sự kiên trì phi thường."
            },
            schoolAdvice: {
                abilityFit: "💡 Điểm chuẩn cực cao từ 26–28.5đ",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "6 NĂM (Bác sĩ) / 5 NĂM (Dược sĩ)",
                timeline: [
                    { year: "Năm 1-2", stage: "Đại cương & Giải phẫu cơ bản", desc: "Giải phẫu học thực hành, Sinh lý học, Hóa sinh, Vi sinh - Ký sinh trùng." },
                    { year: "Năm 3", stage: "Tiền lâm sàng & Bệnh học", desc: "Triệu chứng học, Dược lý học, Đi lâm sàng bệnh viện buổi sáng, học lý thuyết buổi chiều." },
                    { year: "Năm 4-5", stage: "Lâm sàng chuyên khoa", desc: "Nội khoa, Ngoại khoa, Sản khoa, Nhi khoa; Trực đêm cấp cứu tại bệnh viện." },
                    { year: "Năm 6", stage: "Thực tập tốt nghiệp", desc: "Thực tập toàn diện tại các viện tuyến đầu, Thi tốt nghiệp lâm sàng & Lý thuyết quốc gia." }
                ],
                plainExplanation: "Khám bệnh lâm sàng, giải phẫu người và kê đơn qua bệnh án số.",
                tools: ["Ống nghe y tế", "Hệ thống Bệnh án điện tử (EMR)", "Mô hình phẫu thuật 3D", "Dược thư Quốc gia", "Máy đo điện tim ECG", "Phần mềm chẩn đoán PACS"],
                skills: [
                    { icon: "🩺", name: "Khám lâm sàng" },
                    { icon: "🔬", name: "Đọc xét nghiệm" },
                    { icon: "🩹", name: "Sơ cấp cứu" },
                    { icon: "❤️", name: "Giao tiếp y đức" }
                ]
            },
            harshRealities: [
                { icon: "📚", title: "Học 6 năm đại học cộng 18 tháng thực hành.", desc: "Học 6 năm đại học cộng 18 tháng thực hành." },
                { icon: "🌙", title: "Trực đêm bệnh viện dày đặc và áp lực sinh mạng.", desc: "Trực đêm bệnh viện dày đặc và áp lực sinh mạng." },
                { icon: "⏳", title: "Thu nhập những năm đầu nội trú khá khiêm tốn.", desc: "Thu nhập những năm đầu nội trú khá khiêm tốn." }
            ],
            salary: {
                entry: "7 – 11 Triệu / tháng",
                experienced: "35 – 70 Triệu / tháng",
                multiplier: "×4.5",
                note: "⚠️ Chỉ tham khảo: tăng cao khi mở phòng khám",
                entryBarPercent: 28,
                expBarPercent: 92
            },
            closingQuestion: "Học lực Sinh - Hóa của bạn hiện có đủ sức đạt 25-28 điểm để theo học khối ngành Y Dược không?"
        },

        "Điều dưỡng & Kỹ thuật Y sinh": {
            id: "dieu_duong",
            name: "Điều dưỡng & Kỹ thuật Y sinh",
            combos: [
                { code: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Phổ biến", isPrimary: true },
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Kỹ thuật y sinh", isPrimary: false },
                { code: "D07", subjects: "Toán · Hóa học · Tiếng Anh", tag: "Mở rộng", isPrimary: false },
                { code: "B08", subjects: "Toán · Sinh học · Tiếng Anh", tag: "Điều dưỡng quốc tế", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Phổ biến", isPopular: true },
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Thể lực tốt & giàu nhân ái",
            coreSubjectAlert: {
                subject: "Sinh học & Tinh thần phụng sự",
                reason: "Chăm sóc bệnh nhân cần nền tảng sinh lý tốt cùng đức tính cẩn trọng, kiên nhẫn và chịu khó trước mọi ca bệnh."
            },
            schoolAdvice: {
                abilityFit: "💡 Điểm chuẩn vừa sức, từ 19–23đ",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Giải phẫu", desc: "Giải phẫu sinh lý, Vi sinh, Đạo đức y khoa, Giao tiếp trong y tế." },
                    { year: "Năm 2", stage: "Kỹ thuật điều dưỡng cơ bản", desc: "Quy trình chăm sóc, Tiêm truyền, Sơ cứu cấp cứu, Kiểm soát nhiễm khuẩn." },
                    { year: "Năm 3", stage: "Chăm sóc chuyên khoa", desc: "Điều dưỡng Nội - Ngoại - Sản - Nhi, Vận hành máy theo dõi bệnh nhân (Monitor)." },
                    { year: "Năm 4", stage: "Thực tập toàn diện", desc: "Thực tập trực ca tại các bệnh viện lớn, Hoàn thành báo cáo tốt nghiệp." }
                ],
                plainExplanation: "Chăm sóc bệnh nhân, theo dõi máy thở và lấy mẫu xét nghiệm.",
                tools: ["Máy Monitor theo dõi sinh hiệu", "Bơm tiêm điện", "Máy thở", "Hệ thống quản lý điều dưỡng EMR", "Dụng cụ chăm sóc vết thương"],
                skills: [
                    { icon: "💉", name: "Tiêm truyền" },
                    { icon: "🫀", name: "Chỉ số sinh tồn" },
                    { icon: "🤝", name: "Chăm sóc bệnh" },
                    { icon: "📋", name: "Hồ sơ bệnh án" }
                ]
            },
            harshRealities: [
                { icon: "🏃", title: "Chạy ca đêm liên tục, áp lực thể lực nặng nề.", desc: "Chạy ca đêm liên tục, áp lực thể lực nặng nề." },
                { icon: "🩹", title: "Nguy cơ phơi nhiễm bệnh truyền nhiễm tại viện.", desc: "Nguy cơ phơi nhiễm bệnh truyền nhiễm tại viện." },
                { icon: "😢", title: "Thường xuyên đối mặt nỗi đau mất mát người bệnh.", desc: "Thường xuyên đối mặt nỗi đau mất mát người bệnh." }
            ],
            salary: {
                entry: "7 – 10 Triệu / tháng",
                experienced: "18 – 30 Triệu / tháng",
                multiplier: "×2.5",
                note: "⚠️ Chỉ tham khảo: làm việc nước ngoài lương cao",
                entryBarPercent: 28,
                expBarPercent: 75
            },
            closingQuestion: "Học lực môn Sinh học và sức bền học tập của bạn có đủ vững để hoàn thành chương trình Điều dưỡng không?"
        },

        "Kỹ thuật / Cơ điện tử & Tự động hóa": {
            id: "cd_tdh",
            name: "Kỹ thuật / Cơ điện tử & Tự động hóa",
            combos: [
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPrimary: true },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPrimary: false },
                { code: "C01", subjects: "Toán · Vật lí · Ngữ văn", tag: "Mở rộng", isPrimary: false },
                { code: "D07", subjects: "Toán · Hóa học · Tiếng Anh", tag: "Mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Cốt lõi khối Kỹ thuật", isPopular: true },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPopular: true },
                { combo: "C01", subjects: "Toán · Vật lí · Ngữ văn", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Toán, Lý & lập trình",
            coreSubjectAlert: {
                subject: "Vật lý (Cơ học & Điện học) & Toán",
                reason: "Chế tạo robot và dây chuyền cần hiểu sâu về cân bằng lực, truyền động cơ khí và giải thuật lập trình PLC."
            },
            schoolAdvice: {
                abilityFit: "💡 Ưu tiên trường có xưởng thực hành",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4.5 – 5 NĂM (Kỹ sư)",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Toán - Lý", desc: "Toán cao cấp, Vật lý đại cương, Vẽ kỹ thuật, Nhập môn ngành Cơ điện tử." },
                    { year: "Năm 2", stage: "Cơ sở cơ học & Điện tử", desc: "Sức bền vật liệu, Nguyên lý máy, Mạch điện - Điện tử, Lập trình C cho vi điều khiển." },
                    { year: "Năm 3", stage: "Tự động hóa & Khí nén", desc: "Lập trình PLC, Hệ thống khí nén thủy lực, Cảm biến công nghiệp, Robot học." },
                    { year: "Năm 4-5", stage: "Đồ án & Thực tập nhà máy", desc: "Thiết kế dây chuyền SCADA/MES, Chế tạo tay máy robot, Thực tập tại nhà máy FDI." }
                ],
                plainExplanation: "Thiết kế robot, lập trình PLC và dây chuyền qua AutoCAD, SolidWorks.",
                tools: ["AutoCAD", "SolidWorks", "Siemens TIA Portal", "MATLAB/Simulink", "Altium Designer", "LabVIEW", "Arduino/STM32"],
                skills: [
                    { icon: "🤖", name: "Lập trình PLC" },
                    { icon: "📐", name: "Bản vẽ 3D" },
                    { icon: "⚡", name: "Lắp mạch điện" },
                    { icon: "🏭", name: "Vận hành máy" }
                ]
            },
            harshRealities: [
                { icon: "🏭", title: "Môi trường nhà máy nhiều tiếng ồn và dầu mỡ.", desc: "Môi trường nhà máy nhiều tiếng ồn và dầu mỡ." },
                { icon: "🔧", title: "Sửa chữa máy móc khẩn cấp khi dây chuyền dừng.", desc: "Sửa chữa máy móc khẩn cấp khi dây chuyền dừng." },
                { icon: "📚", title: "Phải nắm vững cả cơ khí, điện tử và phần mềm.", desc: "Phải nắm vững cả cơ khí, điện tử và phần mềm." }
            ],
            salary: {
                entry: "8 – 14 Triệu / tháng",
                experienced: "25 – 45 Triệu / tháng",
                multiplier: "×3.0",
                note: "⚠️ Chỉ tham khảo: kỹ sư lành nghề lương tốt",
                entryBarPercent: 32,
                expBarPercent: 86
            },
            closingQuestion: "Điểm Toán - Vật lý của bạn có đạt từ 7.5 trở lên để tự tin học Cơ điện tử và lập trình PLC không?"
        },

        "Điện - Điện tử & Năng lượng tái tạo": {
            id: "dien_dt",
            name: "Điện - Điện tử & Năng lượng tái tạo",
            combos: [
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPrimary: true },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPopular: true },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPopular: true }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Toán & Vật lý điện",
            coreSubjectAlert: {
                subject: "Vật lý (Điện học & Mạch điện) & Toán",
                reason: "Khái niệm dòng điện xoay chiều và sóng điện từ trừu tượng, đòi hỏi tư duy giải tích và tích phân vi phân tốt."
            },
            schoolAdvice: {
                abilityFit: "💡 Ngành vi mạch cạnh tranh điểm cao",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4.5 – 5 NĂM (Kỹ sư)",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Toán - Lý", desc: "Toán cao cấp, Vật lý đại cương (Phần Điện - Từ), Cơ sở kỹ thuật điện." },
                    { year: "Năm 2", stage: "Mạch điện & Điện tử cơ bản", desc: "Lý thuyết mạch điện, Kỹ thuật điện tử tương tự & số, Vi xử lý, An toàn điện." },
                    { year: "Năm 3", stage: "Hệ thống điện & Năng lượng xanh", desc: "Điện tử công suất, Hệ thống điện pin mặt trời & điện gió, Trạm biến áp, Lưới điện thông minh." },
                    { year: "Năm 4-5", stage: "Thiết kế & Tốt nghiệp", desc: "Thiết kế trạm điện/hệ thống điện công nghiệp, Thực tập tại EVN/doanh nghiệp năng lượng." }
                ],
                plainExplanation: "Thiết kế chip bán dẫn, vi mạch điện tử bằng Cadence, MATLAB, Verilog.",
                tools: ["MATLAB", "ETAP", "Altium Designer", "PSCAD", "AutoCAD Electrical", "PVsyst (Năng lượng mặt trời)", "Multisim"],
                skills: [
                    { icon: "💻", name: "Thiết kế VLSI" },
                    { icon: "📡", name: "Xử lý tín hiệu" },
                    { icon: "🔌", name: "Đo kiểm mạch" },
                    { icon: "🔬", name: "Bán dẫn FPGA" }
                ]
            },
            harshRealities: [
                { icon: "🔬", title: "Quy trình thiết kế vi mạch cực kỳ tỉ mỉ khắt khe.", desc: "Quy trình thiết kế vi mạch cực kỳ tỉ mỉ khắt khe." },
                { icon: "💰", title: "Một lỗi thiết kế chip trả giá hàng triệu đô la.", desc: "Một lỗi thiết kế chip trả giá hàng triệu đô la." },
                { icon: "🌐", title: "Đòi hỏi tiếng Anh chuyên ngành để đọc tài liệu chuẩn.", desc: "Đòi hỏi tiếng Anh chuyên ngành để đọc tài liệu chuẩn." }
            ],
            salary: {
                entry: "8 – 14 Triệu / tháng",
                experienced: "26 – 45 Triệu / tháng",
                multiplier: "×3.0",
                note: "⚠️ Chỉ tham khảo: kỹ sư vi mạch lương cao",
                entryBarPercent: 32,
                expBarPercent: 86
            },
            closingQuestion: "Điểm môn Vật lý (phần Điện học) và Toán của bạn có đạt từ 7.5 trở lên để giải các bài toán mạch điện không?"
        },

        "Kiến trúc & Thiết kế nội thất": {
            id: "kt_nt",
            name: "Kiến trúc & Thiết kế nội thất",
            combos: [
                { code: "V00", subjects: "Toán · Vật lí · Vẽ mỹ thuật", tag: "Xét tuyển khối Kiến trúc", isPrimary: true },
                { code: "H00", subjects: "Ngữ văn · Hình họa · Bố cục màu", tag: "Khối năng khiếu mỹ thuật", isPrimary: false },
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Mở rộng", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Thiết kế nội thất mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "V00", subjects: "Toán · Vật lí · Vẽ mỹ thuật", tag: "Khối tuyển sinh chính", isPopular: true },
                { combo: "H00", subjects: "Ngữ văn · Hình họa · Bố cục màu", tag: "Khối năng khiếu", isPopular: true },
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Năng khiếu Vẽ & tư duy khối",
            coreSubjectAlert: {
                subject: "Vẽ mỹ thuật & Cảm nhận không gian 3D",
                reason: "Cần luyện thi vẽ chì tĩnh vật và bố cục không gian tại các lớp mỹ thuật chuyên nghiệp từ 6–12 tháng trước kỳ thi."
            },
            schoolAdvice: {
                abilityFit: "💡 Cần luyện thi Vẽ mỹ thuật sớm",
                admissionNotice: "📌 Tra môn thi năng khiếu từng trường"
            },
            curriculum: {
                duration: "5 NĂM (Kiến trúc sư) / 4 NĂM (Nội thất)",
                timeline: [
                    { year: "Năm 1", stage: "Mỹ thuật cơ bản & Hình khối", desc: "Hình họa vẽ chì, Bố cục tạo hình, Lịch sử kiến trúc thế giới, Cơ sở tạo hình kiến trúc." },
                    { year: "Năm 2", stage: "Đồ án kiến trúc nhà ở", desc: "Nguyên lý thiết kế nhà ở, Vật liệu xây dựng, Vẽ phối cảnh trên AutoCAD & SketchUp." },
                    { year: "Năm 3", stage: "Công trình công cộng & Nội thất", desc: "Thiết kế trường học, bảo tàng, Chiếu sáng nội thất, Dựng hình 3Ds Max & Render V-Ray." },
                    { year: "Năm 4-5", stage: "Đô thị & Đồ án tốt nghiệp", desc: "Quy hoạch đô thị, Cấu tạo kiến trúc chuyên sâu, Bảo vệ đồ án tốt nghiệp trước hội đồng." }
                ],
                plainExplanation: "Thiết kế không gian sống, dựng phối cảnh 3D qua Revit, SketchUp.",
                tools: ["AutoCAD", "SketchUp", "3Ds Max", "Revit BIM", "Photoshop", "Lumion / Enscape", "Corona Render"],
                skills: [
                    { icon: "✏️", name: "Phác thảo ý tưởng" },
                    { icon: "🏛️", name: "Phối cảnh 3D" },
                    { icon: "📐", name: "Bổ kỹ thuật" },
                    { icon: "🎨", name: "Phối màu nội thất" }
                ]
            },
            harshRealities: [
                { icon: "🌙", title: "Cày đêm làm đồ án kiến trúc và nộp bài thi.", desc: "Cày đêm làm đồ án kiến trúc và nộp bài thi." },
                { icon: "😤", title: "Áp lực sửa bản vẽ liên tục theo ý khách hàng.", desc: "Áp lực sửa bản vẽ liên tục theo ý khách hàng." },
                { icon: "🏗️", title: "Phải trực tiếp ra giám sát hiện trường bụi bặm.", desc: "Phải trực tiếp ra giám sát hiện trường bụi bặm." }
            ],
            salary: {
                entry: "8 – 13 Triệu / tháng",
                experienced: "28 – 55 Triệu / tháng",
                multiplier: "×3.5",
                note: "⚠️ Chỉ tham khảo: dự án ngoài thu nhập tốt",
                entryBarPercent: 30,
                expBarPercent: 90
            },
            closingQuestion: "Năng khiếu Hình họa và tư duy Toán - Lý của bạn có tự tin đạt điểm sàn năng khiếu ngành Kiến trúc không?"
        },

        "Xây dựng & Quản lý dự án": {
            id: "xd_da",
            name: "Xây dựng & Quản lý dự án",
            combos: [
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPrimary: true },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Xét tuyển kỹ thuật", isPrimary: false },
                { code: "C01", subjects: "Toán · Vật lí · Ngữ văn", tag: "Mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPopular: true },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Toán & Vật lý cơ",
            coreSubjectAlert: {
                subject: "Toán & Vật lý cơ học (Kết cấu công trình)",
                reason: "Mọi công trình cao tầng đều phải tính toán chính xác tải trọng gió, động đất để đảm bảo an toàn tuyệt đối."
            },
            schoolAdvice: {
                abilityFit: "💡 Điểm chuẩn vừa sức, từ 18–23đ",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4.5 – 5 NĂM (Kỹ sư)",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Vẽ xây dựng", desc: "Toán cao cấp, Vật lý cơ học, Vẽ kỹ thuật xây dựng, Trắc địa thực địa." },
                    { year: "Năm 2", stage: "Cơ học công trình & Vật liệu", desc: "Sức bền vật liệu, Cơ học kết cấu, Vật liệu xây dựng, Địa chất công trình." },
                    { year: "Năm 3", stage: "Kết cấu Bê tông & Thép", desc: "Kết cấu bê tông cốt thép, Kết cấu thép, Nền móng công trình, Dự toán chi phí." },
                    { year: "Năm 4-5", stage: "Quản lý thi công & Tốt nghiệp", desc: "Tổ chức thi công, An toàn lao động, Quản lý dự án Primavera/MS Project, Bảo vệ đồ án." }
                ],
                plainExplanation: "Tính kết cấu bê tông, bóc tách dự toán qua AutoCAD, SAP2000, BIM.",
                tools: ["AutoCAD", "ETABS (Tính kết cấu)", "SAP2000", "Revit Structure", "MS Project", "Safe", "Phần mềm Dự toán G8"],
                skills: [
                    { icon: "🏢", name: "Tính kết cấu" },
                    { icon: "📊", name: "Lập dự toán" },
                    { icon: "📐", name: "Giám sát xây dựng" },
                    { icon: "🏗️", name: "Tiến độ dự án" }
                ]
            },
            harshRealities: [
                { icon: "☀️", title: "Phơi nắng mưa tại công trường xây dựng khắc nghiệt.", desc: "Phơi nắng mưa tại công trường xây dựng khắc nghiệt." },
                { icon: "🚗", title: "Thường xuyên đi công tác xa nhà theo công trình.", desc: "Thường xuyên đi công tác xa nhà theo công trình." },
                { icon: "💸", title: "Rủi ro chậm thanh toán công nợ từ chủ đầu tư.", desc: "Rủi ro chậm thanh toán công nợ từ chủ đầu tư." }
            ],
            salary: {
                entry: "8 – 13 Triệu / tháng",
                experienced: "25 – 45 Triệu / tháng",
                multiplier: "×3.0",
                note: "⚠️ Chỉ tham khảo: chỉ huy trưởng lương cao",
                entryBarPercent: 30,
                expBarPercent: 86
            },
            closingQuestion: "Điểm Toán và Vật lý cơ học của bạn có đạt từ 7.0 trở lên để tính toán kết cấu công trình an toàn không?"
        },

        "Nông nghiệp công nghệ cao & Công nghệ thực phẩm": {
            id: "nn_tp",
            name: "Nông nghiệp công nghệ cao & Công nghệ thực phẩm",
            combos: [
                { code: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Phổ biến", isPrimary: true },
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Khối kỹ thuật thực phẩm", isPrimary: false },
                { code: "D07", subjects: "Toán · Hóa học · Tiếng Anh", tag: "Mở rộng", isPrimary: false },
                { code: "B08", subjects: "Toán · Sinh học · Tiếng Anh", tag: "Mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Khối xét tuyển chính", isPopular: true },
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Hóa & Sinh thực nghiệm",
            coreSubjectAlert: {
                subject: "Hóa học & Sinh học vi sinh",
                reason: "Chế biến và bảo quản thực phẩm dựa hoàn toàn vào phản ứng sinh hóa và kiểm soát vi sinh vật gây hại."
            },
            schoolAdvice: {
                abilityFit: "💡 Chọn trường có phòng vi sinh chuẩn",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Hóa học đại cương", desc: "Hóa vô cơ, Hóa hữu cơ, Sinh học đại cương, Toán cao cấp." },
                    { year: "Năm 2", stage: "Hóa sinh & Vi sinh thực phẩm", desc: "Hóa sinh học thực phẩm, Vi sinh vật học, Quá trình & Thiết bị công nghệ thực phẩm." },
                    { year: "Năm 3", stage: "Công nghệ chế biến chuyên sâu", desc: "Công nghệ chế biến sữa, thịt, đồ hộp, đồ uống lên men, Hệ thống quản lý chất lượng HACCP/ISO 22000." },
                    { year: "Năm 4", stage: "R&D sản phẩm & Khóa luận", desc: "Phát triển sản phẩm mới (R&D), Đánh giá cảm quan thực phẩm, Thực tập tại nhà máy chế biến." }
                ],
                plainExplanation: "Nghiên cứu công thức thực phẩm, kiểm định chất lượng qua ISO, HACCP.",
                tools: ["Máy sắc ký lỏng HPLC", "Máy đo pH/độ nhớt", "Phần mềm quản lý chất lượng QA/QC", "Hệ thống tưới tự động IoT", "Thiết bị thanh trùng UHT"],
                skills: [
                    { icon: "🧪", name: "Phân tích hóa lý" },
                    { icon: "🍞", name: "Công thức mới" },
                    { icon: "📋", name: "An toàn HACCP" },
                    { icon: "🏭", name: "Máy chế biến" }
                ]
            },
            harshRealities: [
                { icon: "🥽", title: "Làm việc phòng lạnh và tiếp xúc hóa chất kiểm nghiệm.", desc: "Làm việc phòng lạnh và tiếp xúc hóa chất kiểm nghiệm." },
                { icon: "🌾", title: "Môi trường làm việc xa trung tâm các thành phố lớn.", desc: "Môi trường làm việc xa trung tâm các thành phố lớn." },
                { icon: "⏱️", title: "Áp lực hạn sử dụng và hư hỏng nguyên liệu tươi.", desc: "Áp lực hạn sử dụng và hư hỏng nguyên liệu tươi." }
            ],
            salary: {
                entry: "7 – 11 Triệu / tháng",
                experienced: "22 – 38 Triệu / tháng",
                multiplier: "×2.8",
                note: "⚠️ Chỉ tham khảo: chuyên gia R&D lương rất tốt",
                entryBarPercent: 28,
                expBarPercent: 78
            },
            closingQuestion: "Học lực môn Hóa học và Sinh học của bạn có đạt từ 7.0 trở lên để làm chủ công nghệ thực phẩm không?"
        },

        "Môi trường & Khoa học bền vững": {
            id: "mt_bn",
            name: "Môi trường & Khoa học bền vững",
            combos: [
                { code: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Phổ biến", isPrimary: true },
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Kỹ thuật môi trường", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Quản lý môi trường", isPrimary: false },
                { code: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Khối xét tuyển chính", isPopular: true },
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Sinh, Hóa & quan trắc",
            coreSubjectAlert: {
                subject: "Sinh học sinh thái & Hóa học môi trường",
                reason: "Hiểu rõ vòng tuần hoàn vật chất và quy chuẩn xả thải để thiết kế hệ thống xử lý nước và kiểm kê carbon."
            },
            schoolAdvice: {
                abilityFit: "💡 Chọn trường có ngành môi trường tốt",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Sinh thái học", desc: "Hóa học đại cương, Sinh thái học căn bản, Khí tượng thủy văn, Bản đồ GIS." },
                    { year: "Năm 2", stage: "Hóa học môi trường & Phân tích", desc: "Hóa phân tích môi trường, Độc chất học, Vi sinh vật môi trường, Lấy mẫu hiện trường." },
                    { year: "Năm 3", stage: "Công nghệ xử lý chất thải", desc: "Kỹ thuật xử lý nước thải, Xử lý khí thải, Quản lý chất thải rắn, Báo cáo ĐTM (Đánh giá tác động)." },
                    { year: "Năm 4", stage: "Kinh tế tuần hoàn & Khóa luận", desc: "Tín chỉ carbon, Kiểm kê khí nhà kính, Tiêu chuẩn ESG, Thực tập tại các sở ban ngành hoặc doanh nghiệp." }
                ],
                plainExplanation: "Đánh giá tác động môi trường, xử lý nước thải qua GIS, trắc địa.",
                tools: ["ArcGIS / QGIS", "Máy đo khí đa chỉ tiêu", "Máy quang phổ hấp thụ nguyên tử AAS", "AutoCAD môi trường", "Phần mềm tính toán phát thải GHG"],
                skills: [
                    { icon: "💧", name: "Trạm xử lý nước" },
                    { icon: "🌍", name: "Báo cáo môi trường" },
                    { icon: "🧪", name: "Quan trắc khí" },
                    { icon: "☀️", name: "Năng lượng xanh" }
                ]
            },
            harshRealities: [
                { icon: "🏭", title: "Lấy mẫu nước thải, rác thải tại hiện trường ô nhiễm.", desc: "Lấy mẫu nước thải, rác thải tại hiện trường ô nhiễm." },
                { icon: "📜", title: "Hồ sơ pháp lý môi trường rất phức tạp rườm rà.", desc: "Hồ sơ pháp lý môi trường rất phức tạp rườm rà." },
                { icon: "📉", title: "Một số doanh nghiệp còn xem nhẹ đầu tư xử lý thải.", desc: "Một số doanh nghiệp còn xem nhẹ đầu tư xử lý thải." }
            ],
            salary: {
                entry: "7 – 11 Triệu / tháng",
                experienced: "20 – 35 Triệu / tháng",
                multiplier: "×2.8",
                note: "⚠️ Chỉ tham khảo: chứng chỉ ESG tăng mạnh",
                entryBarPercent: 28,
                expBarPercent: 76
            },
            closingQuestion: "Điểm Sinh học hoặc Hóa học của bạn có đạt từ 7.0 trở lên để nghiên cứu sinh thái và xử lý môi trường không?"
        },

        "Luật / Ngoại giao & Khoa học xã hội": {
            id: "luat_ng",
            name: "Luật / Ngoại giao & Khoa học xã hội",
            combos: [
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPrimary: true },
                { code: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Khối xét tuyển truyền thống", isPrimary: false },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Luật thương mại quốc tế", isPrimary: false },
                { code: "D14", subjects: "Ngữ văn · Lịch sử · Tiếng Anh", tag: "Mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPopular: true },
                { combo: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Phổ biến", isPopular: true },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Văn & tư duy phản biện",
            coreSubjectAlert: {
                subject: "Ngữ văn & Tư duy ngôn ngữ logic",
                reason: "Một từ ngữ mơ hồ trong hợp đồng có thể gây tranh chấp kéo dài và thiệt hại tài chính rất lớn cho thân chủ."
            },
            schoolAdvice: {
                abilityFit: "💡 Chọn trường luật mở rộng cơ hội",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Lý luận Nhà nước", desc: "Lý luận chung về Nhà nước & Pháp luật, Lịch sử nhà nước pháp luật, Triết học Mác - Lênin." },
                    { year: "Năm 2", stage: "Các ngành luật cơ bản", desc: "Luật Dân sự, Luật Hình sự, Luật Hành chính, Luật Đất đai, Tiếng Anh pháp lý." },
                    { year: "Năm 3", stage: "Luật kinh tế & Tố tụng", desc: "Luật Doanh nghiệp, Luật Thương mại quốc tế, Luật Tố tụng dân sự/hình sự, Kỹ năng soạn thảo hợp đồng." },
                    { year: "Năm 4", stage: "Thực hành phiên tòa & Thực tập", desc: "Tham gia diễn án phiên tòa giả định (Moot Court), Thực tập tại văn phòng luật sư hoặc tòa án." }
                ],
                plainExplanation: "Nghiên cứu văn bản pháp luật, soạn hợp đồng thương mại và tranh tụng.",
                tools: ["Cơ sở dữ liệu Văn bản Pháp luật (Thư viện Pháp luật)", "Hệ thống Quản lý án điện tử", "Phần mềm so sánh hợp đồng", "LexisNexis"],
                skills: [
                    { icon: "📜", name: "Soạn hợp đồng" },
                    { icon: "⚖️", name: "Tranh tụng tòa án" },
                    { icon: "🔍", name: "Thẩm định luật" },
                    { icon: "🗣️", name: "Hòa giải tranh chấp" }
                ]
            },
            harshRealities: [
                { icon: "📖", title: "Phải đọc và học thuộc lượng điều luật khổng lồ.", desc: "Phải đọc và học thuộc lượng điều luật khổng lồ." },
                { icon: "⚖️", title: "Sai sót một câu từ trong hợp đồng gây thiệt hại lớn.", desc: "Sai sót một câu từ trong hợp đồng gây thiệt hại lớn." },
                { icon: "⏳", title: "Cần nhiều năm tích lũy uy tín để có khách hàng lớn.", desc: "Cần nhiều năm tích lũy uy tín để có khách hàng lớn." }
            ],
            salary: {
                entry: "7 – 12 Triệu / tháng",
                experienced: "25 – 50 Triệu / tháng",
                multiplier: "×3.5",
                note: "⚠️ Chỉ tham khảo: luật sư giỏi thu nhập cao",
                entryBarPercent: 30,
                expBarPercent: 88
            },
            closingQuestion: "Học lực môn Ngữ văn hoặc Tiếng Anh của bạn có đạt từ 7.5 trở lên để đọc hiểu và phân tích điều luật không?"
        },

        "Công an & Quân đội": {
            id: "ca_qd",
            name: "Công an & Quân đội",
            combos: [
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Khối Kỹ thuật nghiệp vụ", isPrimary: true },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Xét tuyển rộng rãi", isPrimary: false },
                { code: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Nghiệp vụ An ninh - Cảnh sát", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Một số ngành đào tạo", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Khối Kỹ thuật nghiệp vụ", isPopular: true },
                { combo: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Nghiệp vụ Cảnh sát", isPopular: true },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Một số ngành", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Chuẩn lý lịch & thể lực",
            coreSubjectAlert: {
                subject: "Sức khỏe loại 1 & Kỷ luật thép",
                reason: "Kiểm tra thể lực khắt khe (chạy, co tay xà đơn) và thẩm tra lý lịch gia đình 3 đời đạt chuẩn chính trị."
            },
            schoolAdvice: {
                abilityFit: "💡 Cần qua sơ tuyển tại địa phương",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 – 5 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Huấn luyện tân binh & Điều lệnh", desc: "Điều lệnh đội ngũ, Bắn súng quân dụng, Bơi vũ trang, Võ thuật CAND/Quân đội." },
                    { year: "Năm 2", stage: "Kiến thức pháp luật & Nghiệp vụ cơ bản", desc: "Pháp luật đại cương, Lý luận nghiệp vụ, Bảo vệ an ninh quốc gia, Chiến thuật chiến đấu." },
                    { year: "Năm 3", stage: "Nghiệp vụ chuyên ngành", desc: "Trinh sát điều tra tội phạm, Kỹ thuật hình sự, Quản lý hành chính về trật tự xã hội." },
                    { year: "Năm 4-5", stage: "Thực tập đơn vị chiến đấu", desc: "Thực tập tại Công an các tỉnh/thành phố hoặc các quân đoàn, Hoàn thành đồ án tốt nghiệp." }
                ],
                plainExplanation: "Huấn luyện quân sự, điều lệnh, nghiệp vụ điều tra và bảo vệ an ninh.",
                tools: ["Vũ khí quân dụng tiêu chuẩn", "Thiết bị giám sát an ninh", "Hệ thống trích xuất dữ liệu camera", "Phương tiện thông tin tác chiến liên lạc"],
                skills: [
                    { icon: "🎯", name: "Bắn súng võ thuật" },
                    { icon: "🛡️", name: "Chỉ huy tác chiến" },
                    { icon: "🔍", name: "Nghiệp vụ trinh sát" },
                    { icon: "⚖️", name: "Thực thi pháp luật" }
                ]
            },
            harshRealities: [
                { icon: "🎖️", title: "Kỷ luật thép, tuyệt đối chấp hành mệnh lệnh cấp trên.", desc: "Kỷ luật thép, tuyệt đối chấp hành mệnh lệnh cấp trên." },
                { icon: "🏕️", title: "Trực đơn vị dài ngày, ít thời gian bên gia đình.", desc: "Trực đơn vị dài ngày, ít thời gian bên gia đình." },
                { icon: "⚠️", title: "Đối mặt hiểm nguy và tội phạm nguy hiểm tuyến đầu.", desc: "Đối mặt hiểm nguy và tội phạm nguy hiểm tuyến đầu." }
            ],
            salary: {
                entry: "8 – 12 Triệu / tháng",
                experienced: "20 – 35 Triệu / tháng",
                multiplier: "×2.5",
                note: "⚠️ Chỉ tham khảo: được bao cấp toàn diện",
                entryBarPercent: 30,
                expBarPercent: 80
            },
            closingQuestion: "Thể lực và điểm các môn tổ hợp xét tuyển của bạn có tự tin vượt qua vòng sơ tuyển lực lượng vũ trang không?"
        },

        "Sư phạm & Quản lý giáo dục": {
            id: "sp_gd",
            name: "Sư phạm & Quản lý giáo dục",
            combos: [
                { code: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Sư phạm Xã hội", isPrimary: true },
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Sư phạm Tự nhiên", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Sư phạm Ngoại ngữ / Tiểu học", isPrimary: false },
                { code: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Sư phạm Hóa - Sinh", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPopular: true },
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Sư phạm Tự nhiên", isPopular: true },
                { combo: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Sư phạm Xã hội", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi chuyên môn & tâm huyết dạy",
            coreSubjectAlert: {
                subject: "Môn chuyên ngành & Kỹ năng sư phạm",
                reason: "Không chỉ giỏi chuyên môn mà cần am hiểu tâm lý học đường để dẫn dắt và tạo cảm hứng học tập cho học sinh."
            },
            schoolAdvice: {
                abilityFit: "💡 Miễn 100% học phí sư phạm",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Tâm lý học lứa tuổi", desc: "Tâm lý học sư phạm, Giáo dục học đại cương, Nhập môn chuyên ngành đào tạo." },
                    { year: "Năm 2", stage: "Kiến thức chuyên ngành sâu", desc: "Các học phần chuyên môn sâu môn học, Ứng dụng công nghệ thông tin trong dạy học." },
                    { year: "Năm 3", stage: "Phương pháp giảng dạy & Thực hành", desc: "Lý luận dạy học bộ môn, Thiết kế giáo án (Kế hoạch bài dạy), Tập giảng dạy thử nghiệm." },
                    { year: "Năm 4", stage: "Thực tập sư phạm tại trường phổ thông", desc: "Thực tập chủ nhiệm và giảng dạy thực tế tại trường THPT/THCS, Khóa luận tốt nghiệp." }
                ],
                plainExplanation: "Thiết kế giáo án, giảng dạy tích cực bằng PowerPoint, Canva, công cụ số.",
                tools: ["Canva for Education", "Kahoot! / Quizizz", "Google Classroom", "MS PowerPoint nâng cao", "Phần mềm mô phỏng thí nghiệm ảo"],
                skills: [
                    { icon: "📚", name: "Thiết kế giáo án" },
                    { icon: "🗣️", name: "Kỹ năng giảng dạy" },
                    { icon: "🧠", name: "Tâm lý học sinh" },
                    { icon: "💻", name: "Công nghệ dạy học" }
                ]
            },
            harshRealities: [
                { icon: "📋", title: "Áp lực hồ sơ sổ sách, thi đua và chấm thi.", desc: "Áp lực hồ sơ sổ sách, thi đua và chấm thi." },
                { icon: "🗣️", title: "Áp lực lớn từ phụ huynh và kỳ vọng xã hội.", desc: "Áp lực lớn từ phụ huynh và kỳ vọng xã hội." },
                { icon: "💰", title: "Lương khởi điểm theo ngạch nhà nước còn khá khiêm tốn.", desc: "Lương khởi điểm theo ngạch nhà nước còn khá khiêm tốn." }
            ],
            salary: {
                entry: "6 – 9 Triệu / tháng",
                experienced: "18 – 35 Triệu / tháng",
                multiplier: "×2.5",
                note: "⚠️ Chỉ tham khảo: dạy trường quốc tế lương cao",
                entryBarPercent: 25,
                expBarPercent: 75
            },
            closingQuestion: "Học lực môn chuyên ngành bạn muốn dạy (Toán, Văn, Anh...) hiện có đạt mức Giỏi (trên 8.0) không?"
        },

        "Tâm lý học & Dịch vụ tham vấn / Xã hội": {
            id: "tl_xh",
            name: "Tâm lý học & Dịch vụ tham vấn / Xã hội",
            combos: [
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPrimary: true },
                { code: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Tâm lý lâm sàng", isPrimary: false },
                { code: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Mở rộng", isPrimary: false },
                { code: "D14", subjects: "Ngữ văn · Lịch sử · Tiếng Anh", tag: "Mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPopular: true },
                { combo: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Tâm lý học đường", isPopular: false },
                { combo: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giàu thấu cảm & biết lắng nghe",
            coreSubjectAlert: {
                subject: "Ngữ văn (Thấu cảm) & Sinh học thần kinh",
                reason: "Lắng nghe không phán xét và phân tích các triệu chứng rối loạn lo âu, trầm cảm dựa trên cơ sở khoa học."
            },
            schoolAdvice: {
                abilityFit: "💡 Chọn trường đào tạo sâu lâm sàng",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Lịch sử tâm lý", desc: "Tâm lý học đại cương, Giải phẫu sinh lý thần kinh, Lịch sử các trường phái tâm lý." },
                    { year: "Năm 2", stage: "Tâm lý phát triển & Xã hội", desc: "Tâm lý học phát triển lứa tuổi, Tâm lý học xã hội, Tâm lý học nhân cách, Thống kê SPSS." },
                    { year: "Năm 3", stage: "Chẩn đoán & Trắc nghiệm tâm lý", desc: "Tâm bệnh học, Kỹ thuật trắc nghiệm tâm lý (WISC, WAIS, MMPI), Kỹ năng tham vấn cơ bản." },
                    { year: "Năm 4", stage: "Thực hành trị liệu & Khóa luận", desc: "Tham vấn tâm lý học đường/lâm sàng, Thực tập tại bệnh viện tâm thần hoặc trung tâm trị liệu." }
                ],
                plainExplanation: "Tham vấn tâm lý, đánh giá hành vi qua thang đo DSM-5 chuẩn hóa.",
                tools: ["Bộ trắc nghiệm WISC/WAIS", "Thang đo trầm cảm Beck/DASS-21", "Bộ bài trị liệu cảm xúc", "SPSS", "Mô hình phòng trị liệu cát"],
                skills: [
                    { icon: "👂", name: "Lắng nghe thấu cảm" },
                    { icon: "🧠", name: "Trắc nghiệm tâm lý" },
                    { icon: "🤝", name: "Trị liệu hành vi" },
                    { icon: "🧘", name: "Tư vấn tâm lý" }
                ]
            },
            harshRealities: [
                { icon: "🌧️", title: "Dễ bị lây nhiễm cảm xúc tiêu cực từ thân chủ.", desc: "Dễ bị lây nhiễm cảm xúc tiêu cực từ thân chủ." },
                { icon: "📜", title: "Đòi hỏi bằng thạc sĩ và số giờ thực hành giám sát.", desc: "Đòi hỏi bằng thạc sĩ và số giờ thực hành giám sát." },
                { icon: "⏳", title: "Thị trường tư vấn tâm lý tại Việt Nam còn non trẻ.", desc: "Thị trường tư vấn tâm lý tại Việt Nam còn non trẻ." }
            ],
            salary: {
                entry: "7 – 11 Triệu / tháng",
                experienced: "22 – 40 Triệu / tháng",
                multiplier: "×2.8",
                note: "⚠️ Chỉ tham khảo: chuyên gia tư vấn lương cao",
                entryBarPercent: 28,
                expBarPercent: 78
            },
            closingQuestion: "Học lực môn Ngữ văn và khả năng thấu cảm ngôn từ của bạn có tự tin để theo đuổi ngành Tâm lý học không?"
        },

        "Truyền thông / Báo chí & Quan hệ công chúng (PR)": {
            id: "tt_pr",
            name: "Truyền thông / Báo chí & Quan hệ công chúng (PR)",
            combos: [
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPrimary: true },
                { code: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Khối xét tuyển truyền thống", isPrimary: false },
                { code: "D14", subjects: "Ngữ văn · Lịch sử · Tiếng Anh", tag: "Nhiều trường KHXH&NV", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPopular: true },
                { combo: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Phổ biến", isPopular: true },
                { combo: "D14", subjects: "Ngữ văn · Lịch sử · Tiếng Anh", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Văn, Anh & nhạy tin",
            coreSubjectAlert: {
                subject: "Ngữ văn (Viết lách) & Tiếng Anh",
                reason: "Soạn thảo thông cáo báo chí và xử lý khủng hoảng truyền thông đòi hỏi khả năng làm chủ ngôn ngữ tinh tế."
            },
            schoolAdvice: {
                abilityFit: "💡 Báo chí và Nhân văn điểm cao",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Lý luận truyền thông", desc: "Lý thuyết truyền thông đại chúng, Xã hội học truyền thông, Nhập môn Báo chí & PR." },
                    { year: "Năm 2", stage: "Kỹ năng sáng tạo nội dung", desc: "Viết tin/bài báo, Kỹ thuật chụp ảnh báo chí, Biên tập video ngắn, Tổ chức họp báo." },
                    { year: "Năm 3", stage: "Chiến dịch PR & Quản trị khủng hoảng", desc: "Lập kế hoạch chiến dịch PR, Quan hệ với báo giới, Quản trị khủng hoảng truyền thông mạng xã hội." },
                    { year: "Năm 4", stage: "Thực tập Agency & Khóa luận", desc: "Thực tập tại cơ quan báo chí hoặc PR Agency, Hoàn thành đồ án chiến dịch truyền thông." }
                ],
                plainExplanation: "Sản xuất tin tức, viết bài PR, tổ chức sự kiện qua Premiere, TikTok.",
                tools: ["CapCut / Premiere Pro", "Canva", "Social Listening Tools (Buzzmetrics, Younet)", "Mailchimp", "WordPress CMS"],
                skills: [
                    { icon: "✍️", name: "Viết bài PR" },
                    { icon: "🎤", name: "Tổ chức sự kiện" },
                    { icon: "🛡️", name: "Xử lý khủng hoảng" },
                    { icon: "🎬", name: "Sản xuất video" }
                ]
            },
            harshRealities: [
                { icon: "🏃", title: "Săn tin tức chạy deadline cả ngày lẫn đêm không ngừng.", desc: "Săn tin tức chạy deadline cả ngày lẫn đêm không ngừng." },
                { icon: "🔥", title: "Áp lực khủng hoảng truyền thông bùng nổ bất cứ lúc nào.", desc: "Áp lực khủng hoảng truyền thông bùng nổ bất cứ lúc nào." },
                { icon: "💸", title: "Nhuận bút báo chí truyền thống hiện nay đang giảm sút.", desc: "Nhuận bút báo chí truyền thống hiện nay đang giảm sút." }
            ],
            salary: {
                entry: "8 – 13 Triệu / tháng",
                experienced: "25 – 48 Triệu / tháng",
                multiplier: "×3.2",
                note: "⚠️ Chỉ tham khảo: PR Manager doanh nghiệp lương cao",
                entryBarPercent: 30,
                expBarPercent: 88
            },
            closingQuestion: "Điểm môn Ngữ văn hoặc Tiếng Anh của bạn có đạt từ 7.5 trở lên để tự tin sáng tạo nội dung truyền thông không?"
        },

        "Thiết kế đồ họa / Mỹ thuật số & Đa phương tiện": {
            id: "tk_dh",
            name: "Thiết kế đồ họa / Mỹ thuật số & Đa phương tiện",
            combos: [
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Thiết kế đồ họa số", isPrimary: true },
                { code: "V00", subjects: "Toán · Vật lí · Vẽ mỹ thuật", tag: "Xét tuyển năng khiếu", isPrimary: false },
                { code: "H00", subjects: "Ngữ văn · Hình họa · Bố cục màu", tag: "Khối mỹ thuật", isPrimary: false },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Multimedia / UI-UX", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPopular: true },
                { combo: "H00", subjects: "Ngữ văn · Hình họa · Bố cục màu", tag: "Khối năng khiếu", isPopular: true },
                { combo: "V00", subjects: "Toán · Vật lí · Vẽ mỹ thuật", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Thẩm mỹ & gu thị giác",
            coreSubjectAlert: {
                subject: "Tư duy thẩm mỹ & Bộ công cụ thiết kế số",
                reason: "Biến yêu cầu trừu tượng của khách hàng thành sản phẩm hình ảnh có giá trị thẩm mỹ và tính ứng dụng cao."
            },
            schoolAdvice: {
                abilityFit: "💡 Chuẩn bị Portfolio tác phẩm tự vẽ",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Mỹ thuật cơ bản & Nguyên lý thị giác", desc: "Hình họa chì, Bánh xe màu sắc, Bố cục thị giác, Nghệ thuật chữ (Typography)." },
                    { year: "Năm 2", stage: "Bộ công cụ Adobe & Thiết kế 2D", desc: "Thành thạo Photoshop, Illustrator, Thiết kế nhận diện thương hiệu (Logo, Bao bì)." },
                    { year: "Năm 3", stage: "Giao diện số UI/UX & Đa phương tiện", desc: "Thiết kế ứng dụng di động trên Figma, Kỹ xảo chuyển động After Effects, Dựng video." },
                    { year: "Năm 4", stage: "Xây dựng Portfolio & Tốt nghiệp", desc: "Xây dựng đồ án thương hiệu hoàn chỉnh, Thực tập tại Design Agency, Bảo vệ Portfolio." }
                ],
                plainExplanation: "Thiết kế thương hiệu, giao diện số bằng Figma, Photoshop, Illustrator.",
                tools: ["Adobe Photoshop", "Adobe Illustrator", "Figma", "After Effects", "Premiere Pro", "Blender 3D", "Wacom"],
                skills: [
                    { icon: "🎨", name: "Thiết kế UI/UX" },
                    { icon: "✨", name: "Đồ họa Motion" },
                    { icon: "🖌️", name: "Nhận diện thương hiệu" },
                    { icon: "📦", name: "Thiết kế bao bì" }
                ]
            },
            harshRealities: [
                { icon: "😤", title: "Bị yêu cầu chỉnh sửa bản thiết kế hàng chục lần.", desc: "Bị yêu cầu chỉnh sửa bản thiết kế hàng chục lần." },
                { icon: "🤖", title: "Áp lực cạnh tranh lớn từ các công cụ AI vẽ ảnh.", desc: "Áp lực cạnh tranh lớn từ các công cụ AI vẽ ảnh." },
                { icon: "🌙", title: "Thường xuyên thức đêm render video và hoàn thiện đồ án.", desc: "Thường xuyên thức đêm render video và hoàn thiện đồ án." }
            ],
            salary: {
                entry: "8 – 14 Triệu / tháng",
                experienced: "25 – 45 Triệu / tháng",
                multiplier: "×3.0",
                note: "⚠️ Chỉ tham khảo: dự án ngoài thu nhập tốt",
                entryBarPercent: 32,
                expBarPercent: 86
            },
            closingQuestion: "Năng khiếu thẩm mỹ thị giác và điểm môn Văn/Anh của bạn có đạt từ 7.0 trở lên để theo ngành Thiết kế không?"
        },

        "Âm nhạc, Biểu diễn & Nghệ thuật sân khấu": {
            id: "am_nhac",
            name: "Âm nhạc, Biểu diễn & Nghệ thuật sân khấu",
            combos: [
                { code: "N00", subjects: "Ngữ văn · Năng khiếu Âm nhạc 1 · Năng khiếu Âm nhạc 2", tag: "Xét tuyển Nhạc viện", isPrimary: true },
                { code: "S00", subjects: "Ngữ văn · Năng khiếu Sân khấu 1 · Năng khiếu Sân khấu 2", tag: "Sân khấu Điện ảnh", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Quản lý văn hóa nghệ thuật", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "N00", subjects: "Ngữ văn · Năng khiếu Âm nhạc 1 · Năng khiếu Âm nhạc 2", tag: "Khối Nhạc viện", isPopular: true },
                { combo: "S00", subjects: "Ngữ văn · Năng khiếu Sân khấu 1 · Năng khiếu Sân khấu 2", tag: "Khối Sân khấu Điện ảnh", isPopular: true }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Năng khiếu âm nhạc & nhạc cảm",
            coreSubjectAlert: {
                subject: "Năng khiếu thẩm âm & Biểu cảm sân khấu",
                reason: "Môn thi năng khiếu có barem chấm điểm rất khắt khe, đòi hỏi kỹ thuật vững vàng và bản lĩnh sân khấu tốt."
            },
            schoolAdvice: {
                abilityFit: "💡 Thi môn năng khiếu trực tiếp",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 – 5 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Kỹ thuật cơ bản & Ký xướng âm", desc: "Ký xướng âm, Hòa âm căn bản, Kỹ thuật thanh nhạc/nhạc cụ cơ bản, Lịch sử âm nhạc." },
                    { year: "Năm 2", stage: "Phát triển kỹ năng biểu diễn", desc: "Thanh nhạc nâng cao, Kỹ xảo biểu cảm hình thể, Hòa tấu thính phòng, Tiếng nói sân khấu." },
                    { year: "Năm 3", stage: "Phong cách chuyên sâu & Sáng tác", desc: "Xử lý tác phẩm kinh điển, Sản xuất âm nhạc số (DAW), Diễn xuất trước ống kính." },
                    { year: "Năm 4-5", stage: "Chương trình báo cáo & Tốt nghiệp", desc: "Dựng vở diễn tốt nghiệp hoặc tổ chức Recital hòa nhạc độc tấu trước hội đồng giám khảo." }
                ],
                plainExplanation: "Xướng âm, hòa thanh, phối khí và dựng phim qua Cubase, Logic Pro.",
                tools: ["FL Studio / Logic Pro", "Micro thu âm condenser", "Đàn Piano / Nhạc cụ chuyên ngành", "Bàn mixer âm thanh", "Ableton Live"],
                skills: [
                    { icon: "🎹", name: "Hòa âm phối khí" },
                    { icon: "🎤", name: "Thanh nhạc sân khấu" },
                    { icon: "🎬", name: "Chỉ đạo diễn xuất" },
                    { icon: "🎧", name: "Thu âm sản xuất" }
                ]
            },
            harshRealities: [
                { icon: "🎭", title: "Thu nhập bấp bênh khi chưa tạo dựng được tên tuổi.", desc: "Thu nhập bấp bênh khi chưa tạo dựng được tên tuổi." },
                { icon: "⏳", title: "Cạnh tranh vị trí diễn xuất khốc liệt từng vai diễn nhỏ.", desc: "Cạnh tranh vị trí diễn xuất khốc liệt từng vai diễn nhỏ." },
                { icon: "💸", title: "Chi phí đầu tư nhạc cụ và trang phục rất tốn kém.", desc: "Chi phí đầu tư nhạc cụ và trang phục rất tốn kém." }
            ],
            salary: {
                entry: "5 – 10 Triệu / tháng (Không cố định)",
                experienced: "20 – 60+ Triệu / tháng",
                multiplier: "×3.5",
                note: "⚠️ Chỉ tham khảo: thu nhập theo cát-xê biểu diễn",
                entryBarPercent: 25,
                expBarPercent: 85
            },
            closingQuestion: "Năng khiếu thẩm âm và điểm môn Ngữ văn của bạn có tự tin để thi đỗ vào các trường Nghệ thuật không?"
        },

        "Thể thao & Khoa học vận động": {
            id: "tt_vd",
            name: "Thể thao & Khoa học vận động",
            combos: [
                { code: "T00", subjects: "Toán · Ngữ văn · Năng khiếu TDTT", tag: "Xét tuyển trường Thể thao", isPrimary: true },
                { code: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Y học thể thao", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Quản lý kinh doanh thể thao", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "T00", subjects: "Toán · Ngữ văn · Năng khiếu TDTT", tag: "Khối tuyển sinh chính", isPopular: true },
                { combo: "B00", subjects: "Toán · Hóa học · Sinh học", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Thể lực vượt trội & bền bỉ",
            coreSubjectAlert: {
                subject: "Thể lực đỉnh cao & Sinh lý vận động",
                reason: "Kiểm tra năng khiếu thể thao gồm chạy cự ly, bật cao và các bài test phản xạ vận động chuyên biệt."
            },
            schoolAdvice: {
                abilityFit: "💡 Thi năng khiếu chạy và bật xa",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Sinh lý thể thao", desc: "Giải phẫu học hệ vận động, Sinh lý học thể thao, Điền kinh cơ bản, Bơi lội." },
                    { year: "Năm 2", stage: "Nguyên lý huấn luyện & Dinh dưỡng", desc: "Lý luận và phương pháp giáo dục thể chất, Dinh dưỡng thể thao, Sơ cứu chấn thương." },
                    { year: "Năm 3", stage: "Chuyên sâu môn thể thao & Y học phục hồi", desc: "Huấn luyện chuyên sâu (Bóng đá/Bóng rổ/Cầu lông/Fitness), Phục hồi chức năng vận động." },
                    { year: "Năm 4", stage: "Thực tập huấn luyện & Tốt nghiệp", desc: "Thực tập huấn luyện tại các CLB thể thao hoặc trường học, Bảo vệ khóa luận tốt nghiệp." }
                ],
                plainExplanation: "Huấn luyện thể chất, phục hồi chấn thương qua máy đo InBody, Polar.",
                tools: ["Đồng hồ bấm giờ thể thao", "Máy đo nhịp tim Polar", "Thiết bị phân tích cơ thể InBody", "Dây kháng lực & Tạ chuẩn Olympic", "Dụng cụ vật lý trị liệu"],
                skills: [
                    { icon: "🏋️", name: "Giáo án thể lực" },
                    { icon: "🩹", name: "Sơ cứu thể thao" },
                    { icon: "🥗", name: "Dinh dưỡng vận động" },
                    { icon: "🏆", name: "Chiến thuật thi đấu" }
                ]
            },
            harshRealities: [
                { icon: "⏳", title: "Tuổi nghề vận động viên đỉnh cao kết thúc khá sớm.", desc: "Tuổi nghề vận động viên đỉnh cao kết thúc khá sớm." },
                { icon: "🩹", title: "Nguy cơ chấn thương khớp và dây chằng đeo bám.", desc: "Nguy cơ chấn thương khớp và dây chằng đeo bám." },
                { icon: "🥇", title: "Thu nhập phụ thuộc nhiều vào huy chương thi đấu đạt được.", desc: "Thu nhập phụ thuộc nhiều vào huy chương thi đấu đạt được." }
            ],
            salary: {
                entry: "7 – 10 Triệu / tháng",
                experienced: "20 – 40 Triệu / tháng",
                multiplier: "×2.5",
                note: "⚠️ Chỉ tham khảo: PT dạy kèm thu nhập tốt",
                entryBarPercent: 26,
                expBarPercent: 78
            },
            closingQuestion: "Tố chất thể lực đỉnh cao và điểm các môn văn hóa của bạn có đủ điều kiện trúng tuyển ngành Thể thao không?"
        },

        "Du lịch / Quản trị khách sạn & Dịch vụ F&B": {
            id: "dl_ks",
            name: "Du lịch / Quản trị khách sạn & Dịch vụ F&B",
            combos: [
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPrimary: true },
                { code: "D14", subjects: "Ngữ văn · Lịch sử · Tiếng Anh", tag: "Du lịch văn hóa", isPrimary: false },
                { code: "D15", subjects: "Ngữ văn · Địa lí · Tiếng Anh", tag: "Địa lý du lịch", isPrimary: false },
                { code: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Hướng dẫn viên du lịch", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPopular: true },
                { combo: "D14", subjects: "Ngữ văn · Lịch sử · Tiếng Anh", tag: "Mở rộng", isPopular: false },
                { combo: "C00", subjects: "Ngữ văn · Lịch sử · Địa lí", tag: "Phổ biến", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Tiếng Anh & mến khách",
            coreSubjectAlert: {
                subject: "Tiếng Anh giao tiếp & Sự mến khách (Hospitality)",
                reason: "Đòi hỏi phản xạ tiếng Anh tự nhiên và kỹ năng ứng biến khéo léo trước mọi tình huống của khách."
            },
            schoolAdvice: {
                abilityFit: "💡 Chọn trường thực tập 5 sao",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Địa lý du lịch", desc: "Địa lý du lịch Việt Nam & thế giới, Văn hóa ẩm thực, Tiếng Anh du lịch căn bản." },
                    { year: "Năm 2", stage: "Nghiệp vụ buồng phòng & Lễ tân", desc: "Nghiệp vụ tiền sảnh (Front Office), Quản trị buồng phòng (Housekeeping), Nghiệp vụ nhà hàng (F&B)." },
                    { year: "Năm 3", stage: "Quản trị lữ hành & Sự kiện", desc: "Thiết kế tour du lịch, Điều hành tour lữ hành, Tổ chức sự kiện MICE, Quản trị doanh thu khách sạn." },
                    { year: "Năm 4", stage: "Thực tập quản trị khách sạn", desc: "Thực tập quản lý tại các resort/khách sạn 4-5 sao quốc tế, Hoàn thành báo cáo tốt nghiệp." }
                ],
                plainExplanation: "Quản trị tiền sảnh, điều hành tour và buồng phòng bằng Opera PMS, Amadeus.",
                tools: ["Hệ thống đặt phòng Opera PMS / Fidelio", "Amadeus / Sabre (Hệ thống vé máy bay)", "POS nhà hàng", "MS Excel doanh thu", "TripAdvisor / OTA Platforms"],
                skills: [
                    { icon: "🛎️", name: "Lễ tân khách sạn" },
                    { icon: "🗺️", name: "Hướng dẫn tour" },
                    { icon: "🍷", name: "Quản trị ẩm thực" },
                    { icon: "🌐", name: "Giao tiếp quốc tế" }
                ]
            },
            harshRealities: [
                { icon: "🎉", title: "Làm việc ngày lễ Tết khi mọi người đi chơi.", desc: "Làm việc ngày lễ Tết khi mọi người đi chơi." },
                { icon: "🏃", title: "Đứng liên tục 8 tiếng và chịu áp lực khách phàn nàn.", desc: "Đứng liên tục 8 tiếng và chịu áp lực khách phàn nàn." },
                { icon: "🌊", title: "Dễ bị ảnh hưởng tiêu cực trước biến động kinh tế.", desc: "Dễ bị ảnh hưởng tiêu cực trước biến động kinh tế." }
            ],
            salary: {
                entry: "7 – 11 Triệu / tháng",
                experienced: "22 – 40 Triệu / tháng",
                multiplier: "×3.0",
                note: "⚠️ Chỉ tham khảo: chưa tính tiền tip dịch vụ",
                entryBarPercent: 28,
                expBarPercent: 82
            },
            closingQuestion: "Khả năng giao tiếp Tiếng Anh của bạn hiện có đạt từ 7.0 hoặc tương đương IELTS 5.5+ để phục vụ du khách không?"
        },

        "Ngôn ngữ học & Biên phiên dịch quốc tế": {
            id: "nn_pd",
            name: "Ngôn ngữ học & Biên phiên dịch quốc tế",
            combos: [
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPrimary: true },
                { code: "D14", subjects: "Ngữ văn · Lịch sử · Tiếng Anh", tag: "Nhiều trường ngoại ngữ", isPrimary: false },
                { code: "D15", subjects: "Ngữ văn · Địa lí · Tiếng Anh", tag: "Mở rộng", isPrimary: false },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Khối xét tuyển mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Môn Ngoại ngữ nhân hệ số 2", isPopular: true },
                { combo: "D14", subjects: "Ngữ văn · Lịch sử · Tiếng Anh", tag: "Mở rộng", isPopular: false },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Ngoại ngữ xuất sắc IELTS 6.5+",
            coreSubjectAlert: {
                subject: "Ngoại ngữ chuyên sâu & Vốn tiếng Việt giàu có",
                reason: "Phải giỏi cả ngoại ngữ lẫn tiếng mẹ đẻ, am hiểu sâu thành ngữ và văn cảnh văn hóa bản địa."
            },
            schoolAdvice: {
                abilityFit: "💡 Xét tuyển chứng chỉ ngoại ngữ",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Ngôn ngữ cơ sở & Phát âm chuẩn", desc: "Ngữ âm - Âm vị học, Ngữ pháp chuyên sâu, Kỹ năng Nghe - Nói - Đọc - Viết học thuật." },
                    { year: "Năm 2", stage: "Văn hóa & Ngôn ngữ học đối chiếu", desc: "Đất nước học (Anh/Mỹ/Trung/Nhật), Ngữ nghĩa học, Dẫn luận ngôn ngữ học, Ngoại ngữ 2." },
                    { year: "Năm 3", stage: "Lý thuyết & Kỹ hành dịch thuật", desc: "Lý thuyết dịch thuật, Dịch văn bản kinh tế - thương mại, Dịch đuổi (Consecutive Interpreting)." },
                    { year: "Năm 4", stage: "Dịch cabin & Thực tập dịch thuật", desc: "Dịch song song (Simultaneous/Cabin), Dịch hội nghị quốc tế, Thực tập tại cơ quan ngoại giao/doanh nghiệp." }
                ],
                plainExplanation: "Dịch cabin song song, hiệu đính văn bản chuyên ngành qua Trados, DeepL.",
                tools: ["Trados Studio (CAT Tool)", "MemoQ", "Grammarly Business", "DeepL Pro", "Tai nghe chống ồn chuyên dụng dịch Cabin"],
                skills: [
                    { icon: "🗣️", name: "Dịch cabin song song" },
                    { icon: "📚", name: "Biên dịch chuyên ngành" },
                    { icon: "🌍", name: "Hiệu đính bản dịch" },
                    { icon: "💻", name: "Công cụ Trados" }
                ]
            },
            harshRealities: [
                { icon: "🎧", title: "Áp lực dịch cabin tức thì căng thẳng đến nghẹt thở.", desc: "Áp lực dịch cabin tức thì căng thẳng đến nghẹt thở." },
                { icon: "🤖", title: "AI dịch thuật thay thế phân khúc dịch tài liệu đơn giản.", desc: "AI dịch thuật thay thế phân khúc dịch tài liệu đơn giản." },
                { icon: "📖", title: "Phải học liên tục từ vựng chuyên ngành kỹ thuật sâu.", desc: "Phải học liên tục từ vựng chuyên ngành kỹ thuật sâu." }
            ],
            salary: {
                entry: "8 – 13 Triệu / tháng",
                experienced: "25 – 45 Triệu / tháng",
                multiplier: "×3.0",
                note: "⚠️ Chỉ tham khảo: thù lao dịch cabin theo ngày",
                entryBarPercent: 30,
                expBarPercent: 86
            },
            closingQuestion: "Điểm môn Ngoại ngữ của bạn có thường đạt từ 8.5 trở lên để tự tin theo đuổi nghề dịch thuật chuyên nghiệp không?"
        },

        "Logistics & Quản trị chuỗi cung ứng": {
            id: "logistics",
            name: "Logistics & Quản trị chuỗi cung ứng",
            combos: [
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Phổ biến", isPrimary: true },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Phổ biến", isPrimary: false },
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Nhiều trường kỹ thuật", isPrimary: false },
                { code: "D07", subjects: "Toán · Hóa học · Tiếng Anh", tag: "Mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Phổ biến", isPopular: true },
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Ưu tiên", isPopular: true },
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Tiếng Anh & tư duy",
            coreSubjectAlert: {
                subject: "Tiếng Anh thương mại & Toán tối ưu hóa",
                reason: "Giao dịch hãng tàu quốc tế bằng tiếng Anh; tư duy số học giúp tối ưu chi phí kho vận toàn cầu."
            },
            schoolAdvice: {
                abilityFit: "💡 Chọn trường kinh tế hoặc hàng hải",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Kinh tế vận tải", desc: "Toán cao cấp, Kinh tế vi mô, Nhập môn Logistics & Chuỗi cung ứng, Địa lý vận tải." },
                    { year: "Năm 2", stage: "Nghiệp vụ Ngoại thương & Kho bãi", desc: "Quản trị kho hàng & tồn kho, Vận tải đa phương thức, Giao nhận hàng hóa quốc tế, Incoterms." },
                    { year: "Năm 3", stage: "Chuỗi cung ứng & Hải quan", desc: "Thủ tục khai báo Hải quan điện tử, Thu mua (Procurement), Quản trị chuỗi cung ứng toàn cầu, Phần mềm ERP." },
                    { year: "Năm 4", stage: "Thực tập hãng tàu & Cảng biển", desc: "Thực tập tại công ty Forwarder / Hãng tàu / Cảng biển ICD, Đồ án giải pháp chuỗi cung ứng." }
                ],
                plainExplanation: "Quản trị kho vận, làm thủ tục hải quan qua ECUS5-VNACCS, SAP ERP.",
                tools: ["Phần mềm Khai hải quan ECUS5-VNACCS", "Hệ thống quản lý kho WMS", "Hệ thống quản lý vận tải TMS", "SAP ERP", "Excel Solver"],
                skills: [
                    { icon: "🚢", name: "Khai báo hải quan" },
                    { icon: "📦", name: "Kho bãi WMS" },
                    { icon: "🤝", name: "Đàm phán cước tàu" },
                    { icon: "🌐", name: "Xử lý đơn hàng" }
                ]
            },
            harshRealities: [
                { icon: "🚢", title: "Áp lực trễ chuyến tàu, tắc cảng và đền bù hư hỏng.", desc: "Áp lực trễ chuyến tàu, tắc cảng và đền bù hư hỏng." },
                { icon: "🌙", title: "Trực theo dõi tàu lệch múi giờ quốc tế lúc nửa đêm.", desc: "Trực theo dõi tàu lệch múi giờ quốc tế lúc nửa đêm." },
                { icon: "🏭", title: "Làm việc tại kho bãi và bến cảng nhiều khói bụi.", desc: "Làm việc tại kho bãi và bến cảng nhiều khói bụi." }
            ],
            salary: {
                entry: "8 – 14 Triệu / tháng",
                experienced: "28 – 50 Triệu / tháng",
                multiplier: "×3.2",
                note: "⚠️ Chỉ tham khảo: giám đốc cung ứng lương cao",
                entryBarPercent: 32,
                expBarPercent: 88
            },
            closingQuestion: "Điểm môn Tiếng Anh và Toán của bạn có đạt từ 7.5 trở lên để đàm phán hợp đồng chuỗi cung ứng quốc tế không?"
        },

        "Hàng không & Hàng hải": {
            id: "hk_hh",
            name: "Hàng không & Hàng hải",
            combos: [
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Kỹ thuật Hàng không/Hàng hải", isPrimary: true },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Quản lý hoạt động bay/Cảng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến", isPopular: true },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên", isPopular: true },
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Một số ngành", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Sức khỏe loại 1 & ICAO",
            coreSubjectAlert: {
                subject: "Sức khỏe loại 1 & Tiếng Anh chuẩn ICAO",
                reason: "Tiêu chuẩn sức khỏe phi công/thuyền trưởng rất khắt khe; tiếng Anh bắt buộc để đàm thoại vô tuyến."
            },
            schoolAdvice: {
                abilityFit: "💡 Cần chuẩn bị chi phí bay lớn",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 – 5 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Khí động lực học", desc: "Toán cao cấp, Vật lý, Khí động học đại cương, Luật hàng không/hàng hải quốc tế." },
                    { year: "Năm 2", stage: "Hệ thống máy bay & Dẫn đường", desc: "Kết cấu máy bay/tàu thủy, Thiết bị dẫn đường vô tuyến, Khí tượng hàng không/hàng hải." },
                    { year: "Năm 3", stage: "Quản lý bay & Buồng lái giả lập", desc: "Huấn luyện buồng lái mô phỏng (Simulator), Quy trình kiểm soát không lưu (ATC), Xử lý khẩn nguy." },
                    { year: "Năm 4-5", stage: "Thực hành bay/Đi biển & Bằng lái", desc: "Huấn luyện thực hành bay lấy chứng chỉ CPL/ATPL hoặc đi thực tập thực tế trên các tàu viễn dương." }
                ],
                plainExplanation: "Điều khiển máy bay, hoa tiêu hàng hải qua buồng lái mô phỏng Simulator.",
                tools: ["Buồng lái mô phỏng bay (Full Flight Simulator)", "Hệ thống radar kiểm soát không lưu ATC", "Bản đồ hàng hải điện tử ECDIS", "Hệ thống định vị GPS/GLONASS"],
                skills: [
                    { icon: "✈️", name: "Buồng lái bay" },
                    { icon: "🧠", name: "Xử lý khẩn nguy" },
                    { icon: "📻", name: "Vô tuyến ICAO" },
                    { icon: "🧭", name: "Định vị hải trình" }
                ]
            },
            harshRealities: [
                { icon: "💰", title: "Chi phí đào tạo phi công tốn kém hàng tỷ đồng.", desc: "Chi phí đào tạo phi công tốn kém hàng tỷ đồng." },
                { icon: "✈️", title: "Xa nhà dài ngày, lệch múi giờ liên tục mệt mỏi.", desc: "Xa nhà dài ngày, lệch múi giờ liên tục mệt mỏi." },
                { icon: "🩺", title: "Kiểm tra sức khỏe định kỳ nghiêm ngặt hàng năm.", desc: "Kiểm tra sức khỏe định kỳ nghiêm ngặt hàng năm." }
            ],
            salary: {
                entry: "15 – 30 Triệu / tháng",
                experienced: "60 – 120+ Triệu / tháng",
                multiplier: "×3.5",
                note: "⚠️ Chỉ tham khảo: cơ trưởng thu nhập rất cao",
                entryBarPercent: 45,
                expBarPercent: 98
            },
            closingQuestion: "Trình độ Tiếng Anh (chuẩn ICAO) và thể lực loại 1 của bạn có tự tin để vượt qua kỳ tuyển phi công không?"
        }
    };

    // Helper chuẩn hóa tìm kiếm ngành linh hoạt
    function normalizeStr(str) {
        if (!str) return '';
        return str.toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd').replace(/Đ/g, 'D')
            .replace(/[^a-z0-9]/g, ' ')
            .trim();
    }

    function getCareerInsight(careerName) {
        if (!careerName) {
            return getDefaultInsight('Chưa xác định');
        }

        // 1. Khớp chính xác theo key
        if (CAREER_INSIGHTS[careerName]) {
            return CAREER_INSIGHTS[careerName];
        }

        // 2. Khớp chuỗi mờ (fuzzy matching)
        const target = normalizeStr(careerName);
        for (const [key, data] of Object.entries(CAREER_INSIGHTS)) {
            const kNorm = normalizeStr(key);
            if (kNorm.includes(target) || target.includes(kNorm)) {
                return data;
            }
        }

        // 3. Khớp theo từ khóa đặc trưng
        if (target.includes('tin') || target.includes('phan mem') || target.includes('lap trinh') || target.includes('cntt') || target.includes('an toan thong tin')) {
            return CAREER_INSIGHTS["Công nghệ thông tin & Lập trình phần mềm"];
        }
        if (target.includes('khoa hoc may tinh') || target.includes('tri tue nhan tao') || target.includes('ai') || target.includes('du lieu')) {
            return CAREER_INSIGHTS["Khoa học máy tính & Trí tuệ nhân tạo (AI)"];
        }
        if (target.includes('kinh te') || target.includes('quan tri') || target.includes('marketing') || target.includes('kinh doanh') || target.includes('thuong mai')) {
            return CAREER_INSIGHTS["Kinh tế / Quản trị kinh doanh & Marketing"];
        }
        if (target.includes('tai chinh') || target.includes('ngan hang') || target.includes('ke toan') || target.includes('kiem toan')) {
            return CAREER_INSIGHTS["Tài chính - Ngân hàng & Kế toán - Kiểm toán"];
        }
        if (target.includes('y khoa') || target.includes('duoc') || target.includes('bac si') || target.includes('y te') || target.includes('suc khoe')) {
            return CAREER_INSIGHTS["Y khoa / Dược học & Khoa học sức khỏe"];
        }
        if (target.includes('dieu duong') || target.includes('y sinh')) {
            return CAREER_INSIGHTS["Điều dưỡng & Kỹ thuật Y sinh"];
        }
        if (target.includes('co dien tu') || target.includes('tu dong hoa') || target.includes('co khi') || target.includes('o to')) {
            return CAREER_INSIGHTS["Kỹ thuật / Cơ điện tử & Tự động hóa"];
        }
        if (target.includes('dien') || target.includes('dien tu') || target.includes('nang luong')) {
            return CAREER_INSIGHTS["Điện - Điện tử & Năng lượng tái tạo"];
        }
        if (target.includes('kien truc') || target.includes('noi that')) {
            return CAREER_INSIGHTS["Kiến trúc & Thiết kế nội thất"];
        }
        if (target.includes('xay dung') || target.includes('cau duong') || target.includes('du an')) {
            return CAREER_INSIGHTS["Xây dựng & Quản lý dự án"];
        }
        if (target.includes('nong nghiep') || target.includes('thuc pham')) {
            return CAREER_INSIGHTS["Nông nghiệp công nghệ cao & Công nghệ thực phẩm"];
        }
        if (target.includes('moi truong') || target.includes('sinh thai') || target.includes('ben vung')) {
            return CAREER_INSIGHTS["Môi trường & Khoa học bền vững"];
        }
        if (target.includes('luat') || target.includes('ngoai giao') || target.includes('xa hoi')) {
            return CAREER_INSIGHTS["Luật / Ngoại giao & Khoa học xã hội"];
        }
        if (target.includes('cong an') || target.includes('quan doi') || target.includes('canh sat') || target.includes('an ninh')) {
            return CAREER_INSIGHTS["Công an & Quân đội"];
        }
        if (target.includes('su pham') || target.includes('giao duc') || target.includes('giao vien')) {
            return CAREER_INSIGHTS["Sư phạm & Quản lý giáo dục"];
        }
        if (target.includes('tam ly') || target.includes('tham van')) {
            return CAREER_INSIGHTS["Tâm lý học & Dịch vụ tham vấn / Xã hội"];
        }
        if (target.includes('truyen thong') || target.includes('bao chi') || target.includes('pr')) {
            return CAREER_INSIGHTS["Truyền thông / Báo chí & Quan hệ công chúng (PR)"];
        }
        if (target.includes('thiet ke') || target.includes('do hoa') || target.includes('my thuat') || target.includes('multimedia')) {
            return CAREER_INSIGHTS["Thiết kế đồ họa / Mỹ thuật số & Đa phương tiện"];
        }
        if (target.includes('am nhac') || target.includes('bieu dien') || target.includes('nghe thuat') || target.includes('san khau')) {
            return CAREER_INSIGHTS["Âm nhạc, Biểu diễn & Nghệ thuật sân khấu"];
        }
        if (target.includes('the thao') || target.includes('van dong') || target.includes('the chat')) {
            return CAREER_INSIGHTS["Thể thao & Khoa học vận động"];
        }
        if (target.includes('du lich') || target.includes('khach san') || target.includes('am thuc') || target.includes('f&b')) {
            return CAREER_INSIGHTS["Du lịch / Quản trị khách sạn & Dịch vụ F&B"];
        }
        if (target.includes('ngon ngu') || target.includes('bien dich') || target.includes('phien dich')) {
            return CAREER_INSIGHTS["Ngôn ngữ học & Biên phiên dịch quốc tế"];
        }
        if (target.includes('logistics') || target.includes('chuoi cung ung') || target.includes('xuat nhap khau')) {
            return CAREER_INSIGHTS["Logistics & Quản trị chuỗi cung ứng"];
        }
        if (target.includes('hang khong') || target.includes('hang hai') || target.includes('phi cong') || target.includes('thuyen truong')) {
            return CAREER_INSIGHTS["Hàng không & Hàng hải"];
        }

        // 4. Trả về cấu trúc mặc định an toàn nếu không khớp
        return getDefaultInsight(careerName);
    }

    function getDefaultInsight(name) {
        return {
            id: "general",
            name: name || "Ngành đào tạo chuyên môn",
            combos: [
                { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến nhất", isPrimary: true },
                { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên khối Kỹ thuật - Kinh tế", isPrimary: false },
                { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Tổ hợp mở rộng", isPrimary: false }
            ],
            admissionCombos: [
                { combo: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến nhất", isPopular: true },
                { combo: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên xét tuyển", isPopular: true },
                { combo: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Tổ hợp mở rộng", isPopular: false }
            ],
            coreSubjectWarning: "⚠️ Bắt buộc: Giỏi Toán & Ngoại ngữ nền",
            coreSubjectAlert: {
                subject: "Toán học & Tiếng Anh",
                reason: "Cần nắm vững kiến thức căn bản của các môn thế mạnh để đáp ứng yêu cầu đào tạo chuyên môn tại giảng đường đại học."
            },
            schoolAdvice: {
                abilityFit: "💡 Chọn trường có điểm chuẩn an toàn",
                admissionNotice: "📌 Tra ĐỀ ÁN TUYỂN SINH từng trường"
            },
            curriculum: {
                duration: "4 – 5 NĂM",
                timeline: [
                    { year: "Năm 1", stage: "Đại cương & Nền tảng", desc: "Toán cao cấp, Nhập môn ngành, Kỹ năng học đại học và Tiếng Anh căn bản." },
                    { year: "Năm 2", stage: "Cơ sở chuyên môn & Công cụ", desc: "Nguyên lý chuyên ngành, Làm quen công cụ và phần mềm thực tế." },
                    { year: "Năm 3", stage: "Chuyên sâu & Đồ án thực chiến", desc: "Nghiên cứu ứng dụng bài toán thực tế, Thực hành đồ án môn học theo nhóm." },
                    { year: "Năm 4-5", stage: "Thực tập & Tốt nghiệp", desc: "Thực tập tại doanh nghiệp đối tác, Khóa luận tốt nghiệp và đi làm." }
                ],
                plainExplanation: "Học kiến thức nền tảng, kỹ năng số thực chiến và thực tập doanh nghiệp.",
                tools: ["Bộ công cụ số chuyên ngành", "Phần mềm mô phỏng", "Nền tảng quản lý dự án số"],
                skills: [
                    { icon: "🧩", name: "Tư duy logic" },
                    { icon: "💻", name: "Kỹ năng số" },
                    { icon: "🤝", name: "Làm việc nhóm" },
                    { icon: "🌐", name: "Tiếng Anh tốt" }
                ]
            },
            harshRealities: [
                { icon: "⏰", title: "Áp lực tiến độ công việc và hạn chót dự án.", desc: "Áp lực tiến độ công việc và hạn chót dự án." },
                { icon: "🔄", title: "Yêu cầu tự học liên tục để không bị tụt hậu.", desc: "Yêu cầu tự học liên tục để không bị tụt hậu." },
                { icon: "⚖️", title: "Cân bằng thời gian giữa công việc và đời sống.", desc: "Cân bằng thời gian giữa công việc và đời sống." }
            ],
            salary: {
                entry: "8 – 13 Triệu / tháng",
                experienced: "25 – 45 Triệu / tháng",
                multiplier: "×3.0",
                note: "⚠️ Chỉ tham khảo: tùy năng lực và công ty",
                entryBarPercent: 30,
                expBarPercent: 85
            },
            closingQuestion: "Điểm các môn trong tổ hợp thế mạnh của bạn hiện tại có đạt từ 7.5 trở lên để an toàn xét tuyển không?"
        };
    }

    // Expose ra toàn cục window
    if (typeof window !== 'undefined') {
        window.CAREER_INSIGHTS_DATA = CAREER_INSIGHTS;
        window.getCareerInsight = getCareerInsight;
        window.CAREER_CONSULTATION_KB = CAREER_INSIGHTS; // Alias cho Chatbot
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            CAREER_INSIGHTS_DATA: CAREER_INSIGHTS,
            getCareerInsight: getCareerInsight
        };
    }
})();

