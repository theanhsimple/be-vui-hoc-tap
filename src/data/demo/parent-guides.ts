/**
 * Parent-facing skill texts and the placement activity for the dev seed.
 *
 * DRAFT CONTENT — pending education review (DECISIONS P-4). These are
 * everyday play ideas, not curriculum claims, and say nothing about school
 * admission. Keyed by skill slug; seed.test.ts checks every skill has one.
 */

export interface SkillGuide {
  /** What the skill is about, in one plain sentence. */
  summary: string;
  /** A short activity a parent can do at home without materials to buy. */
  homeActivity: string;
}

export const SKILL_GUIDES: Record<string, SkillGuide> = {
  "nk-ss": {
    summary:
      "So sánh số đến 25, dấu >, <, =, số liền trước / liền sau / ở giữa, làm quen số chẵn.",
    homeActivity:
      "Đi cầu thang cùng bé, dừng ở một bậc và hỏi: bậc trước là số mấy, bậc sau là số mấy?",
  },
  "nk-pt": {
    summary: "Cộng, trừ trong phạm vi 10 và tính hai bước liền nhau đến 20.",
    homeActivity:
      "Đặt vài viên kẹo lên bàn, thêm hoặc bớt vài viên và để bé tự đếm lại kết quả.",
  },
  "iq-ql": {
    summary:
      "Quy luật hình và màu dài hơn (AAB, AABB, ABBA), quy luật số đếm cách 2.",
    homeActivity:
      "Xếp thìa, đũa theo quy luật “thìa, đũa, đũa” rồi để bé xếp tiếp.",
  },
  "ei-mt": {
    summary:
      "Toán bằng tiếng Anh: bigger / smaller, before / after / between, even, plus, take away.",
    homeActivity:
      "Hỏi bé bằng tiếng Anh khi chia đồ ăn: “Which is bigger?”, “Two plus one?”.",
  },
  "iq-cn": {
    summary:
      "Toán tư duy với cái cân: bên nặng hơn bị kéo xuống, cân thăng bằng thì hai bên nặng bằng nhau, đổi vật này lấy vật kia.",
    homeActivity:
      "Cầm hai món đồ ở hai tay, để bé đoán và thử xem tay nào nặng hơn.",
  },
  "iq-mc": {
    summary:
      "Mê cung: nhìn trước lối đi, tránh ngõ cụt và quay lại khi đi nhầm.",
    homeActivity:
      "Vẽ một mê cung đơn giản trên giấy và để bé dùng ngón tay dẫn đường.",
  },
  "mg-dk": {
    summary:
      "Tìm điểm khác nhau: so từng ô của hai bảng tranh để tìm chỗ bị thay đổi.",
    homeActivity:
      "Bày vài món đồ, bé nhắm mắt, đổi chỗ hoặc thay một món rồi hỏi bé cái gì khác đi.",
  },
  "st-tt": {
    summary:
      "Kể chuyện theo tranh: xếp bốn bức tranh theo thứ tự việc xảy ra trước, sau.",
    homeActivity:
      "Khi nấu ăn hay tưới cây, hỏi bé: việc gì làm trước, việc gì làm sau?",
  },
  "af-adv": {
    summary: "Thứ tự bảng chữ cái, chữ có dấu và âm đầu khó hơn (c / ch).",
    homeActivity:
      "Hát bài bảng chữ cái, dừng ở một chữ và hỏi bé chữ tiếp theo là gì.",
  },
  "nk-adv": {
    summary: "Tách – gộp số trong phạm vi 10, so sánh bằng dấu, đếm cách 2.",
    homeActivity:
      "Chia 6 viên sỏi vào hai tay, mở một tay và đố bé tay kia có mấy viên.",
  },
  "iq-adv": {
    summary: "Quy luật dài, phân loại nhiều thứ cùng lúc, suy luận về hình.",
    homeActivity:
      "Đổ lẫn đồ chơi ra sàn và nhờ bé nhặt tất cả những thứ cùng một nhóm.",
  },
  "mg-adv": {
    summary: "Ghi nhớ nhiều thẻ, nhiều hình và thứ tự dài.",
    homeActivity:
      "Chơi “ai mất gì”: bày 6 món, che lại, lấy bớt hai món và hỏi bé.",
  },
  "ei-adv": {
    summary: "Số đếm tiếng Anh đến 10 và nhận ra cả nhóm từ cùng loại.",
    homeActivity: "Đếm bậc cầu thang bằng tiếng Anh cùng bé: one, two … ten.",
  },
  "st-adv": {
    summary: "Nề nếp bốn bước, làm theo hướng dẫn dài và đếm đồ dùng.",
    homeActivity:
      "Giao cho bé một nhiệm vụ bốn bước (cất giày, rửa tay, lấy cốc, ngồi vào bàn).",
  },
  "ca-adv": {
    summary: "Thử thách tổng hợp mức khó nhất.",
    homeActivity:
      "Khen nỗ lực của bé hơn là kết quả; làm lại cùng bé một câu bé thấy khó.",
  },
  "af-s1": {
    summary: "Nhận ra hình dáng một số chữ cái quen thuộc.",
    homeActivity:
      "Cùng bé tìm chữ cái trên bao bì, biển hiệu khi đi đường, rồi đọc to tên chữ.",
  },
  "af-s2": {
    summary: "Nghe và nhận ra âm đầu của một tiếng.",
    homeActivity:
      "Chơi “tiếng gì bắt đầu bằng…”: bố mẹ nói một âm, bé kể tên đồ vật trong nhà có âm đó.",
  },
  "nk-s1": {
    summary: "Đếm số lượng đồ vật và nhận ra con số.",
    homeActivity:
      "Nhờ bé đếm số bát, số đũa khi dọn bữa, mỗi lần chạm vào một đồ vật.",
  },
  "nk-s2": {
    summary: "Nhận biết hình dạng và so sánh nhiều hơn, ít hơn.",
    homeActivity:
      "Tìm đồ vật hình tròn, hình vuông trong nhà; chia kẹo thành hai đĩa và hỏi đĩa nào nhiều hơn.",
  },
  "iq-s1": {
    summary: "Nhận ra quy luật lặp lại của màu sắc và hình.",
    homeActivity:
      "Xếp đồ chơi theo quy luật (đỏ – xanh – đỏ – xanh…) và để bé đặt món tiếp theo.",
  },
  "iq-s2": {
    summary: "Phân loại đồ vật và tìm điểm khác biệt.",
    homeActivity:
      "Cùng bé xếp quần áo theo màu hoặc theo người dùng, rồi hỏi vì sao bé xếp như vậy.",
  },
  "mg-s1": {
    summary: "Ghi nhớ vị trí để tìm các cặp giống nhau.",
    homeActivity:
      "Úp vài cặp thìa, cốc giống nhau dưới khăn và cùng bé lật tìm cặp.",
  },
  "mg-s2": {
    summary: "Quan sát, ghi nhớ và kể lại điều vừa thấy.",
    homeActivity:
      "Đặt 3–4 đồ vật lên bàn, che lại, lấy bớt một món và hỏi bé món nào đã biến mất.",
  },
  "ei-s1": {
    summary: "Làm quen tên một số màu bằng tiếng Anh.",
    homeActivity:
      "Khi mặc đồ, hỏi bé màu áo bằng tiếng Anh (red, blue, yellow…) như một trò chơi.",
  },
  "ei-s2": {
    summary: "Làm quen tên con vật và đồ vật bằng tiếng Anh.",
    homeActivity:
      "Chỉ vào đồ chơi con vật, nói tên tiếng Anh và để bé nhắc lại theo.",
  },
  "st-s1": {
    summary: "Nhận ra đồ dùng học tập và công dụng của chúng.",
    homeActivity:
      "Để bé tự chuẩn bị một chiếc túi nhỏ với bút, sách, và kể mỗi món dùng để làm gì.",
  },
  "st-s2": {
    summary: "Làm quen nề nếp hằng ngày và làm theo hướng dẫn.",
    homeActivity:
      "Đưa cho bé hướng dẫn hai bước (“cất giày rồi rửa tay”) và khen khi bé làm theo.",
  },
  "ca-s1": {
    summary: "Kết hợp đếm, chữ cái và quy luật trong một bài.",
    homeActivity:
      "Chọn một trò bé đã thích trong tuần và chơi lại cùng bé, để bé làm “cô giáo” giải thích.",
  },
  "ca-s2": {
    summary: "Kết hợp ghi nhớ, so sánh và tiếng Anh trong một bài.",
    homeActivity:
      "Hỏi bé điều bé thích nhất trong bài thử thách và cùng nghĩ một câu đố tương tự.",
  },
};

/** The placement activity (observations per learning world, not a test). */
export const PLACEMENT_ASSESSMENT = {
  slug: "first-discovery",
  title: "Cùng khám phá",
  intro:
    "Một hoạt động chơi ngắn khoảng 5 phút để little hiểu bé đang quen thuộc với những gì. Không có điểm số và không có đúng sai hiện ra cho bé.",
  questionSlugs: [
    "af-l1-q2",
    "af-l2-q2",
    "nk-l1-q2",
    "nk-l3-q2",
    "iq-l1-q1",
    "iq-l3-q1",
    "mg-l3-q1",
    "st-l1-q1",
  ],
} as const;
