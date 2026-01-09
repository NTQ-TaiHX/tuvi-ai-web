/**
 * Tử Vi (Purple Star Astrology) Service
 * Implements traditional Vietnamese astrology algorithms
 */

import type { TuviInput, TuviChart, Palace, Star, LunarDate } from "@shared/types";

// Thiên Can (Heavenly Stems)
const HEAVENLY_STEMS = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];

// Địa Chi (Earthly Branches)
const EARTHLY_BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

// Ngũ Hành (Five Elements)
const FIVE_ELEMENTS = ["Kim", "Thủy", "Hỏa", "Thổ", "Mộc"];

// Nạp Âm mapping for year element
const NAP_AM: Record<string, string> = {
  "Giáp Tý": "Kim", "Ất Sửu": "Kim", "Bính Dần": "Hỏa", "Đinh Mão": "Hỏa",
  "Mậu Thìn": "Mộc", "Kỷ Tỵ": "Mộc", "Canh Ngọ": "Thổ", "Tân Mùi": "Thổ",
  "Nhâm Thân": "Kim", "Quý Dậu": "Kim", "Giáp Tuất": "Hỏa", "Ất Hợi": "Hỏa",
  "Bính Tý": "Thủy", "Đinh Sửu": "Thủy", "Mậu Dần": "Thổ", "Kỷ Mão": "Thổ",
  "Canh Thìn": "Kim", "Tân Tỵ": "Kim", "Nhâm Ngọ": "Mộc", "Quý Mùi": "Mộc",
  "Giáp Thân": "Thủy", "Ất Dậu": "Thủy", "Bính Tuất": "Thổ", "Đinh Hợi": "Thổ",
  "Mậu Tý": "Hỏa", "Kỷ Sửu": "Hỏa", "Canh Dần": "Mộc", "Tân Mão": "Mộc",
  "Nhâm Thìn": "Thủy", "Quý Tỵ": "Thủy", "Giáp Ngọ": "Kim", "Ất Mùi": "Kim",
  "Bính Thân": "Hỏa", "Đinh Dậu": "Hỏa", "Mậu Tuất": "Mộc", "Kỷ Hợi": "Mộc",
  "Canh Tý": "Thổ", "Tân Sửu": "Thổ", "Nhâm Dần": "Kim", "Quý Mão": "Kim",
  "Giáp Thìn": "Hỏa", "Ất Tỵ": "Hỏa", "Bính Ngọ": "Thủy", "Đinh Mùi": "Thủy",
  "Mậu Thân": "Thổ", "Kỷ Dậu": "Thổ", "Canh Tuất": "Kim", "Tân Hợi": "Kim",
  "Nhâm Tý": "Mộc", "Quý Sửu": "Mộc", "Giáp Dần": "Thủy", "Ất Mão": "Thủy",
  "Bính Thìn": "Thổ", "Đinh Tỵ": "Thổ", "Mậu Ngọ": "Hỏa", "Kỷ Mùi": "Hỏa",
  "Canh Thân": "Mộc", "Tân Dậu": "Mộc", "Nhâm Tuất": "Thủy", "Quý Hợi": "Thủy",
};

// Main Stars (Chính Tinh)
const MAIN_STARS: Star[] = [
  { name: "Tử Vi", nameChinese: "紫微", type: "main", nature: "good" },
  { name: "Thiên Cơ", nameChinese: "天機", type: "main", nature: "good" },
  { name: "Thái Dương", nameChinese: "太陽", type: "main", nature: "good" },
  { name: "Vũ Khúc", nameChinese: "武曲", type: "main", nature: "good" },
  { name: "Thiên Đồng", nameChinese: "天同", type: "main", nature: "good" },
  { name: "Liêm Trinh", nameChinese: "廉貞", type: "main", nature: "neutral" },
  { name: "Thiên Phủ", nameChinese: "天府", type: "main", nature: "good" },
  { name: "Thái Âm", nameChinese: "太陰", type: "main", nature: "good" },
  { name: "Tham Lang", nameChinese: "貪狼", type: "main", nature: "neutral" },
  { name: "Cự Môn", nameChinese: "巨門", type: "main", nature: "neutral" },
  { name: "Thiên Tướng", nameChinese: "天相", type: "main", nature: "good" },
  { name: "Thiên Lương", nameChinese: "天梁", type: "main", nature: "good" },
  { name: "Thất Sát", nameChinese: "七殺", type: "main", nature: "bad" },
  { name: "Phá Quân", nameChinese: "破軍", type: "main", nature: "bad" },
];

// Secondary Stars (Phụ Tinh)
const SECONDARY_STARS: Star[] = [
  { name: "Văn Xương", nameChinese: "文昌", type: "secondary", nature: "good" },
  { name: "Văn Khúc", nameChinese: "文曲", type: "secondary", nature: "good" },
  { name: "Tả Phụ", nameChinese: "左輔", type: "secondary", nature: "good" },
  { name: "Hữu Bật", nameChinese: "右弼", type: "secondary", nature: "good" },
  { name: "Thiên Khôi", nameChinese: "天魁", type: "secondary", nature: "good" },
  { name: "Thiên Việt", nameChinese: "天鉞", type: "secondary", nature: "good" },
  { name: "Lộc Tồn", nameChinese: "祿存", type: "secondary", nature: "good" },
  { name: "Thiên Mã", nameChinese: "天馬", type: "secondary", nature: "good" },
  { name: "Hóa Lộc", nameChinese: "化祿", type: "secondary", nature: "good" },
  { name: "Hóa Quyền", nameChinese: "化權", type: "secondary", nature: "good" },
  { name: "Hóa Khoa", nameChinese: "化科", type: "secondary", nature: "good" },
  { name: "Hóa Kỵ", nameChinese: "化忌", type: "secondary", nature: "bad" },
  { name: "Kình Dương", nameChinese: "擎羊", type: "secondary", nature: "bad" },
  { name: "Đà La", nameChinese: "陀羅", type: "secondary", nature: "bad" },
  { name: "Hỏa Tinh", nameChinese: "火星", type: "secondary", nature: "bad" },
  { name: "Linh Tinh", nameChinese: "鈴星", type: "secondary", nature: "bad" },
  { name: "Địa Không", nameChinese: "地空", type: "secondary", nature: "bad" },
  { name: "Địa Kiếp", nameChinese: "地劫", type: "secondary", nature: "bad" },
];

// Palace names
const PALACE_NAMES = [
  { name: "Mệnh", chinese: "命宮" },
  { name: "Phụ Mẫu", chinese: "父母宮" },
  { name: "Phúc Đức", chinese: "福德宮" },
  { name: "Điền Trạch", chinese: "田宅宮" },
  { name: "Quan Lộc", chinese: "官祿宮" },
  { name: "Nô Bộc", chinese: "奴僕宮" },
  { name: "Thiên Di", chinese: "遷移宮" },
  { name: "Tật Ách", chinese: "疾厄宮" },
  { name: "Tài Bạch", chinese: "財帛宮" },
  { name: "Tử Tức", chinese: "子息宮" },
  { name: "Phu Thê", chinese: "夫妻宮" },
  { name: "Huynh Đệ", chinese: "兄弟宮" },
];

/**
 * Convert solar date to lunar date
 * This is a simplified algorithm - for production, use a proper lunar calendar library
 */
export function solarToLunar(year: number, month: number, day: number): LunarDate {
  // Simplified conversion - in production, use a proper library like lunar-calendar
  // This is an approximation based on typical lunar-solar differences
  const lunarOffset = Math.floor((month * 30 + day - 22) / 29.5);
  let lunarMonth = month;
  let lunarDay = day;
  let lunarYear = year;
  
  // Adjust for lunar calendar (approximately 11 days behind solar)
  lunarDay = day - 11;
  if (lunarDay <= 0) {
    lunarMonth = month - 1;
    if (lunarMonth <= 0) {
      lunarMonth = 12;
      lunarYear = year - 1;
    }
    lunarDay = 30 + lunarDay;
  }
  
  return {
    year: lunarYear,
    month: lunarMonth,
    day: lunarDay,
    isLeapMonth: false,
  };
}

/**
 * Get Heavenly Stem for a year
 */
export function getHeavenlyStem(year: number): string {
  return HEAVENLY_STEMS[(year - 4) % 10];
}

/**
 * Get Earthly Branch for a year
 */
export function getEarthlyBranch(year: number): string {
  return EARTHLY_BRANCHES[(year - 4) % 12];
}

/**
 * Get the element (Ngũ Hành) for a year based on Nạp Âm
 */
export function getYearElement(year: number): string {
  const stem = getHeavenlyStem(year);
  const branch = getEarthlyBranch(year);
  const key = `${stem} ${branch}`;
  return NAP_AM[key] || "Thổ";
}

/**
 * Calculate Mệnh position based on birth month and hour
 */
function calculateMenhPosition(lunarMonth: number, birthHourIndex: number): number {
  // Traditional formula: Mệnh = Dần + (tháng sinh - 1) - (giờ sinh)
  // Position 0 = Tý, Position 2 = Dần
  const danPosition = 2; // Dần is at position 2
  let menhPosition = (danPosition + lunarMonth - 1 - birthHourIndex + 12) % 12;
  return menhPosition;
}

/**
 * Calculate Tử Vi star position based on lunar day and element
 */
function calculateTuViPosition(lunarDay: number, element: string): number {
  // Simplified calculation - actual algorithm is more complex
  const elementOffset: Record<string, number> = {
    "Thủy": 0, "Mộc": 2, "Kim": 4, "Thổ": 6, "Hỏa": 8
  };
  const offset = elementOffset[element] || 0;
  return (lunarDay + offset) % 12;
}

/**
 * Place main stars in palaces
 */
function placeMainStars(tuViPosition: number): Map<number, Star[]> {
  const starPlacements = new Map<number, Star[]>();
  
  // Initialize empty arrays for each palace
  for (let i = 0; i < 12; i++) {
    starPlacements.set(i, []);
  }
  
  // Tử Vi group placement (Tử Vi, Thiên Cơ, Thái Dương, Vũ Khúc, Thiên Đồng, Liêm Trinh)
  const tuViGroup = [0, 11, 10, 9, 8, 7]; // Relative positions from Tử Vi
  const tuViStars = MAIN_STARS.slice(0, 6);
  
  tuViGroup.forEach((offset, index) => {
    const position = (tuViPosition + offset + 12) % 12;
    const stars = starPlacements.get(position) || [];
    stars.push(tuViStars[index]);
    starPlacements.set(position, stars);
  });
  
  // Thiên Phủ group placement (Thiên Phủ, Thái Âm, Tham Lang, Cự Môn, Thiên Tướng, Thiên Lương, Thất Sát, Phá Quân)
  const thienPhuPosition = (12 - tuViPosition + 4) % 12;
  const thienPhuGroup = [0, 1, 2, 3, 4, 5, 6, 10];
  const thienPhuStars = MAIN_STARS.slice(6);
  
  thienPhuGroup.forEach((offset, index) => {
    const position = (thienPhuPosition + offset) % 12;
    const stars = starPlacements.get(position) || [];
    if (thienPhuStars[index]) {
      stars.push(thienPhuStars[index]);
      starPlacements.set(position, stars);
    }
  });
  
  return starPlacements;
}

/**
 * Place secondary stars based on year stem and branch
 */
function placeSecondaryStars(yearStem: string, yearBranch: string, birthHourIndex: number): Map<number, Star[]> {
  const starPlacements = new Map<number, Star[]>();
  
  for (let i = 0; i < 12; i++) {
    starPlacements.set(i, []);
  }
  
  // Văn Xương position based on birth hour
  const vanXuongPositions = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 11];
  const vanXuongPos = vanXuongPositions[birthHourIndex];
  starPlacements.get(vanXuongPos)?.push(SECONDARY_STARS[0]);
  
  // Văn Khúc position based on birth hour
  const vanKhucPositions = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1];
  const vanKhucPos = vanKhucPositions[birthHourIndex];
  starPlacements.get(vanKhucPos)?.push(SECONDARY_STARS[1]);
  
  // Lộc Tồn position based on year stem
  const locTonPositions: Record<string, number> = {
    "Giáp": 2, "Ất": 3, "Bính": 5, "Đinh": 6, "Mậu": 5,
    "Kỷ": 6, "Canh": 7, "Tân": 8, "Nhâm": 11, "Quý": 0
  };
  const locTonPos = locTonPositions[yearStem] ?? 0;
  starPlacements.get(locTonPos)?.push(SECONDARY_STARS[6]);
  
  // Thiên Mã position based on year branch
  const thienMaPositions: Record<string, number> = {
    "Tý": 2, "Sửu": 11, "Dần": 8, "Mão": 5,
    "Thìn": 2, "Tỵ": 11, "Ngọ": 8, "Mùi": 5,
    "Thân": 2, "Dậu": 11, "Tuất": 8, "Hợi": 5
  };
  const thienMaPos = thienMaPositions[yearBranch] ?? 0;
  starPlacements.get(thienMaPos)?.push(SECONDARY_STARS[7]);
  
  // Add some sát tinh (malefic stars) based on year branch
  const kinhDuongPos = (locTonPos + 1) % 12;
  const daLaPos = (locTonPos + 11) % 12;
  starPlacements.get(kinhDuongPos)?.push(SECONDARY_STARS[12]);
  starPlacements.get(daLaPos)?.push(SECONDARY_STARS[13]);
  
  return starPlacements;
}

/**
 * Get palace element based on position
 */
function getPalaceElement(position: number): string {
  const elements = ["Thủy", "Thổ", "Mộc", "Mộc", "Thổ", "Hỏa", "Hỏa", "Thổ", "Kim", "Kim", "Thổ", "Thủy"];
  return elements[position];
}

/**
 * Generate complete Tử Vi chart
 */
export function generateTuviChart(input: TuviInput): TuviChart {
  // Parse birth date
  const [year, month, day] = input.birthDate.split("-").map(Number);
  
  // Convert to lunar if needed
  let lunarDate: LunarDate;
  if (input.calendarType === "solar") {
    lunarDate = solarToLunar(year, month, day);
  } else {
    lunarDate = { year, month, day, isLeapMonth: false };
  }
  
  // Get year stem and branch
  const heavenlyStem = getHeavenlyStem(lunarDate.year);
  const earthlyBranch = getEarthlyBranch(lunarDate.year);
  const element = getYearElement(lunarDate.year);
  
  // Get birth hour index
  const birthHourIndex = EARTHLY_BRANCHES.findIndex(
    b => b.toLowerCase() === input.birthHour.toLowerCase() || 
         input.birthHour.toLowerCase().includes(b.toLowerCase())
  );
  const hourIndex = birthHourIndex >= 0 ? birthHourIndex : 0;
  
  // Calculate positions
  const menhPosition = calculateMenhPosition(lunarDate.month, hourIndex);
  const tuViPosition = calculateTuViPosition(lunarDate.day, element);
  
  // Place stars
  const mainStarPlacements = placeMainStars(tuViPosition);
  const secondaryStarPlacements = placeSecondaryStars(heavenlyStem, earthlyBranch, hourIndex);
  
  // Build palaces
  const palaces: Palace[] = [];
  for (let i = 0; i < 12; i++) {
    const palaceIndex = (menhPosition + i) % 12;
    const branchIndex = (menhPosition + i) % 12;
    
    palaces.push({
      name: PALACE_NAMES[i].name,
      nameChinese: PALACE_NAMES[i].chinese,
      position: branchIndex,
      mainStars: mainStarPlacements.get(branchIndex) || [],
      secondaryStars: secondaryStarPlacements.get(branchIndex) || [],
      element: getPalaceElement(branchIndex),
    });
  }
  
  return {
    palaces,
    heavenlyStem,
    earthlyBranch,
    element,
    lunarDate,
  };
}

/**
 * Get interpretation prompt for AI analysis
 */
export function getTuviAnalysisPrompt(chart: TuviChart, input: TuviInput): string {
  const palaceDescriptions = chart.palaces.map(palace => {
    const mainStars = palace.mainStars.map(s => s.name).join(", ") || "Không có";
    const secondaryStars = palace.secondaryStars.map(s => s.name).join(", ") || "Không có";
    return `${palace.name} (${palace.nameChinese}): Chính tinh: ${mainStars}. Phụ tinh: ${secondaryStars}. Hành: ${palace.element}.`;
  }).join("\n");

  return `Bạn là một chuyên gia Tử Vi Đẩu Số với hơn 30 năm kinh nghiệm. Hãy phân tích chi tiết lá số tử vi sau:

THÔNG TIN NGƯỜI XEM:
- Họ tên: ${input.fullName}
- Ngày sinh (Âm lịch): ${chart.lunarDate.day}/${chart.lunarDate.month}/${chart.lunarDate.year}
- Giờ sinh: ${input.birthHour}
- Giới tính: ${input.gender === "male" ? "Nam" : "Nữ"}
- Thiên Can: ${chart.heavenlyStem}
- Địa Chi: ${chart.earthlyBranch}
- Mệnh: ${chart.element}

CÁC CUNG TRONG LÁ SỐ:
${palaceDescriptions}

Hãy phân tích chi tiết từng cung với các nội dung:
1. Ý nghĩa tổng quan của cung
2. Ảnh hưởng của các sao chính tinh và phụ tinh
3. Dự báo và lời khuyên cụ thể
4. Các giai đoạn quan trọng trong cuộc đời

Viết bằng tiếng Việt, văn phong trang trọng nhưng dễ hiểu. Phân tích sâu sắc và đưa ra những lời khuyên thiết thực.`;
}
