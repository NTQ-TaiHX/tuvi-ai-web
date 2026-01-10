import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Layout from "@/components/Layout";
import ShareButtons from "@/components/ShareButtons";
import TuViChartDetailed from "@/components/TuViChartDetailed";
import { IndicatorsRadarChart } from "@/components/IndicatorsRadarChart";
import { Star, Loader2, Sparkles, Download, ArrowLeft } from "lucide-react";
import { Streamdown } from "streamdown";
import { exportTuViToPDF } from "@/lib/pdfExport";
import { toast } from "sonner";

const BIRTH_HOURS = [
  { value: "ty", label: "Tý (23h - 01h)" },
  { value: "suu", label: "Sửu (01h - 03h)" },
  { value: "dan", label: "Dần (03h - 05h)" },
  { value: "mao", label: "Mão (05h - 07h)" },
  { value: "thin", label: "Thìn (07h - 09h)" },
  { value: "ti", label: "Tỵ (09h - 11h)" },
  { value: "ngo", label: "Ngọ (11h - 13h)" },
  { value: "mui", label: "Mùi (13h - 15h)" },
  { value: "than", label: "Thân (15h - 17h)" },
  { value: "dau", label: "Dậu (17h - 19h)" },
  { value: "tuat", label: "Tuất (19h - 21h)" },
  { value: "hoi", label: "Hợi (21h - 23h)" },
];

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const YEARS = Array.from({ length: 100 }, (_, i) => 2025 - i);

// Map palace name to grid position (4x4 layout)
const PALACE_GRID_POSITIONS: Record<string, { row: number; col: number }> = {
  "Huynh Đệ": { row: 0, col: 0 },
  "Mệnh": { row: 0, col: 1 },
  "Phụ Mẫu": { row: 0, col: 2 },
  "Phúc Đức": { row: 0, col: 3 },
  "Phu Thê": { row: 1, col: 0 },
  "Điền Trạch": { row: 1, col: 3 },
  "Tử Tức": { row: 2, col: 0 },
  "Quan Lộc": { row: 2, col: 3 },
  "Tài Bạch": { row: 3, col: 0 },
  "Tật Ách": { row: 3, col: 1 },
  "Thiên Di": { row: 3, col: 2 },
  "Nô Bộc": { row: 3, col: 3 },
};

// Chinese names for palaces
const PALACE_CHINESE: Record<string, string> = {
  "Mệnh": "命",
  "Phụ Mẫu": "父母",
  "Phúc Đức": "福德",
  "Điền Trạch": "田宅",
  "Quan Lộc": "官祿",
  "Nô Bộc": "奴僕",
  "Thiên Di": "遷移",
  "Tật Ách": "疾厄",
  "Tài Bạch": "財帛",
  "Tử Tức": "子息",
  "Phu Thê": "夫妻",
  "Huynh Đệ": "兄弟",
};

// Địa Chi for each palace position
const PALACE_BRANCHES = ["Tỵ", "Ngọ", "Mùi", "Thân", "Thìn", "Dậu", "Mão", "Tuất", "Dần", "Sửu", "Tý", "Hợi"];

interface TuviFormData {
  fullName: string;
  birthDay: number;
  birthMonth: number;
  birthYear: number;
  birthHour: string;
  gender: "male" | "female";
  calendarType: "lunar" | "solar";
}

// Component hiển thị một cung trong lá số
function PalaceCell({ palace, branch, index }: { palace: any; branch: string; index: number }) {
  const mainStars = palace?.mainStars?.filter((s: any) => s.type === "main") || [];
  const secondaryStars = palace?.mainStars?.filter((s: any) => s.type === "secondary") || [];
  
  // Tìm chính tinh chính
  const primaryStar = mainStars[0];
  
  return (
    <div className="border border-amber-700 bg-amber-50/50 p-1.5 md:p-2 min-h-[140px] md:min-h-[160px] relative">
      {/* Header: Địa Chi + Tên Cung + Số */}
      <div className="flex justify-between items-start mb-1">
        <span className="text-[10px] text-gray-500">{branch}</span>
        <div className="text-right">
          <span className="font-bold text-amber-800 text-xs md:text-sm">{palace?.name}</span>
          {primaryStar && (
            <span className={`ml-1 text-[10px] ${primaryStar.nature === "good" ? "text-red-600" : "text-green-700"}`}>
              {index + 1}
            </span>
          )}
        </div>
      </div>
      
      {/* Chính tinh - màu đỏ cho sao tốt */}
      <div className="mb-1">
        {primaryStar && (
          <div className={`font-bold text-xs md:text-sm ${primaryStar.nature === "good" ? "text-red-600" : "text-green-700"}`}>
            {primaryStar.name}
            {primaryStar.nature === "good" && <span className="text-amber-500 ml-0.5">(M)</span>}
          </div>
        )}
      </div>
      
      {/* Các sao khác */}
      <div className="space-y-0.5">
        {mainStars.slice(1, 4).map((star: any, i: number) => (
          <div 
            key={i} 
            className={`text-[9px] md:text-[10px] ${
              star.nature === "good" ? "text-red-500" : 
              star.nature === "bad" ? "text-green-600" : "text-gray-600"
            }`}
          >
            {star.name}
            {star.nature === "bad" && <span className="text-gray-400 ml-0.5">(Đ)</span>}
          </div>
        ))}
      </div>
      
      {/* Phụ tinh */}
      <div className="mt-1 flex flex-wrap gap-0.5">
        {secondaryStars.slice(0, 6).map((star: any, i: number) => (
          <span 
            key={i} 
            className={`text-[8px] md:text-[9px] ${
              star.nature === "good" ? "text-red-400" : 
              star.nature === "bad" ? "text-green-500" : "text-gray-500"
            }`}
          >
            {star.name}
          </span>
        ))}
      </div>
      
      {/* Góc dưới: Tràng sinh */}
      <div className="absolute bottom-1 left-1 text-[8px] text-gray-400">
        {palace?.trangSinh || ""}
      </div>
      
      {/* Góc dưới phải: Ngũ hành */}
      <div className="absolute bottom-1 right-1 text-[8px] text-gray-400">
        {palace?.nguHanh || ""}
      </div>
    </div>
  );
}

// Component hiển thị thông tin trung tâm lá số
function CenterInfo({ chart, input }: { chart: any; input: TuviFormData }) {
  return (
    <div className="col-span-2 row-span-2 border-2 border-amber-700 bg-gradient-to-br from-amber-100 to-orange-100 p-3 md:p-4 flex flex-col items-center justify-center relative">
      {/* Logo/Title */}
      <div className="text-center mb-3">
        <h2 className="text-lg md:text-xl font-bold text-amber-800">TỬ VI AI</h2>
        <p className="text-[10px] md:text-xs text-amber-600">Khám Phá Vận Mệnh</p>
      </div>
      
      {/* Thông tin cơ bản */}
      <div className="w-full space-y-1 text-xs md:text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Họ tên:</span>
          <span className="font-semibold text-amber-800">{input.fullName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Năm:</span>
          <span className="font-semibold">{input.birthYear}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Tháng:</span>
          <span className="font-semibold">{input.birthMonth} ({chart.lunarDate?.month || input.birthMonth})</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Ngày:</span>
          <span className="font-semibold">{input.birthDay} ({chart.lunarDate?.day || input.birthDay})</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Giờ:</span>
          <span className="font-semibold">{chart.heavenlyStem || ""} {chart.earthlyBranch || ""}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Âm dương:</span>
          <span className="font-semibold">{input.gender === "male" ? "Dương Nam" : "Âm Nữ"}</span>
        </div>
        
        <div className="border-t border-amber-300 my-2 pt-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Bản mệnh:</span>
            <span className="font-bold text-red-600">{chart.element}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Chủ mệnh:</span>
            <span className="font-semibold text-amber-700">{chart.chuMenh || "Liêm Trinh"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Chủ thân:</span>
            <span className="font-semibold text-amber-700">{chart.chuThan || "Thiên Lương"}</span>
          </div>
        </div>
      </div>
      
      {/* Ngũ hành */}
      <div className="mt-3 flex gap-2 text-xs">
        <span className="px-2 py-1 bg-yellow-200 text-yellow-800 rounded">Kim</span>
        <span className="px-2 py-1 bg-blue-200 text-blue-800 rounded">Thủy</span>
        <span className="px-2 py-1 bg-red-200 text-red-800 rounded">Hỏa</span>
        <span className="px-2 py-1 bg-amber-200 text-amber-800 rounded">Thổ</span>
        <span className="px-2 py-1 bg-green-200 text-green-800 rounded">Mộc</span>
      </div>
    </div>
  );
}

// Component lá số Tử Vi dạng bảng 4x4
function TuviChart({ chart, input }: { chart: any; input: TuviFormData }) {
  // Sắp xếp các cung theo vị trí grid
  const palaces = chart.palaces || [];
  
  // Tạo grid 4x4
  const grid: (any | null)[][] = [
    [null, null, null, null],
    [null, "center", "center", null],
    [null, "center", "center", null],
    [null, null, null, null],
  ];
  
  // Đặt các cung vào vị trí
  palaces.forEach((palace: any, index: number) => {
    const pos = PALACE_GRID_POSITIONS[palace.name];
    if (pos) {
      grid[pos.row][pos.col] = { ...palace, index };
    }
  });

  return (
    <div className="bg-amber-50 rounded-lg shadow-lg p-2 md:p-4 border-2 border-amber-600">
      <div className="grid grid-cols-4 gap-0.5 md:gap-1">
        {/* Row 0 */}
        <PalaceCell palace={grid[0][0]} branch="Tỵ" index={0} />
        <PalaceCell palace={grid[0][1]} branch="Ngọ" index={1} />
        <PalaceCell palace={grid[0][2]} branch="Mùi" index={2} />
        <PalaceCell palace={grid[0][3]} branch="Thân" index={3} />
        
        {/* Row 1 */}
        <PalaceCell palace={grid[1][0]} branch="Thìn" index={4} />
        <CenterInfo chart={chart} input={input} />
        <PalaceCell palace={grid[1][3]} branch="Dậu" index={5} />
        
        {/* Row 2 */}
        <PalaceCell palace={grid[2][0]} branch="Mão" index={6} />
        <PalaceCell palace={grid[2][3]} branch="Tuất" index={7} />
        
        {/* Row 3 */}
        <PalaceCell palace={grid[3][0]} branch="Dần" index={8} />
        <PalaceCell palace={grid[3][1]} branch="Sửu" index={9} />
        <PalaceCell palace={grid[3][2]} branch="Tý" index={10} />
        <PalaceCell palace={grid[3][3]} branch="Hợi" index={11} />
      </div>
    </div>
  );
}

export default function TuVi() {
  const { user, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState<TuviFormData>({
    fullName: "",
    birthDay: 1,
    birthMonth: 1,
    birthYear: 1990,
    birthHour: "ty",
    gender: "male",
    calendarType: "solar",
  });
  const [result, setResult] = useState<any>(null);
  const [showResult, setShowResult] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const calculateMutation = trpc.tuvi.generateChart.useMutation({
    onSuccess: (data: any) => {
      setResult(data);
      setShowResult(true);
    },
    onError: (error: any) => {
      toast.error("Có lỗi xảy ra: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim()) {
      toast.error("Vui lòng nhập họ và tên");
      return;
    }
    
    // Tạo birthDate từ các trường tách biệt
    const birthDate = `${formData.birthYear}-${String(formData.birthMonth).padStart(2, "0")}-${String(formData.birthDay).padStart(2, "0")}`;
    
    calculateMutation.mutate({
      fullName: formData.fullName,
      birthDate,
      birthHour: formData.birthHour,
      gender: formData.gender,
      calendarType: formData.calendarType,
    });
  };

  const handleExportPDF = async () => {
    if (!result) return;
    setIsExporting(true);
    try {
      const birthDate = `${formData.birthDay}/${formData.birthMonth}/${formData.birthYear}`;
      await exportTuViToPDF({
        fullName: formData.fullName,
        birthDate,
        gender: formData.gender === "male" ? "Nam" : "Nữ",
        palaces: result.chart?.palaces || [],
        element: result.chart?.element || "",
        heavenlyStem: result.chart?.heavenlyStem || "",
        earthlyBranch: result.chart?.earthlyBranch || "",
        aiAnalysis: result.aiAnalysis || "",
      });
      toast.success("Đã tải PDF thành công!");
    } catch (error) {
      toast.error("Có lỗi khi tạo PDF");
    } finally {
      setIsExporting(false);
    }
  };

  const handleBack = () => {
    setShowResult(false);
    setResult(null);
  };

  return (
    <Layout>
      <div className="container py-8 md:py-12">
        {!showResult ? (
          // Form nhập liệu
          <div className="max-w-2xl mx-auto animate-fade-in-up">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm mb-4">
                <Star className="w-4 h-4" />
                Thuật toán tử vi đẩu số chính xác
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                Xem Lá Số Tử Vi
              </h1>
              <p className="text-gray-600">
                Khám phá chi tiết 12 cung trong lá số tử vi của bạn với thuật toán chính xác và phân tích AI chuyên sâu.
              </p>
            </div>

            {/* Form */}
            <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border border-gray-100">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Họ và tên */}
                <div>
                  <Label htmlFor="fullName" className="text-gray-700 font-medium">
                    Họ và tên <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="Nhập họ tên đầy đủ"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="mt-2 h-12 bg-gray-50 border-gray-200 focus:bg-white"
                  />
                </div>

                {/* Ngày sinh - tách biệt */}
                <div>
                  <Label className="text-gray-700 font-medium">
                    Ngày sinh <span className="text-red-500">*</span>
                  </Label>
                  <div className="grid grid-cols-3 gap-3 mt-2">
                    <div>
                      <Label className="text-xs text-gray-500 mb-1 block">Ngày</Label>
                      <Select
                        value={String(formData.birthDay)}
                        onValueChange={(v) => setFormData({ ...formData, birthDay: parseInt(v) })}
                      >
                        <SelectTrigger className="h-12 bg-gray-50 border-gray-200">
                          <SelectValue placeholder="Ngày" />
                        </SelectTrigger>
                        <SelectContent>
                          {DAYS.map((d) => (
                            <SelectItem key={d} value={String(d)}>{d}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500 mb-1 block">Tháng</Label>
                      <Select
                        value={String(formData.birthMonth)}
                        onValueChange={(v) => setFormData({ ...formData, birthMonth: parseInt(v) })}
                      >
                        <SelectTrigger className="h-12 bg-gray-50 border-gray-200">
                          <SelectValue placeholder="Tháng" />
                        </SelectTrigger>
                        <SelectContent>
                          {MONTHS.map((m) => (
                            <SelectItem key={m} value={String(m)}>{m}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500 mb-1 block">Năm</Label>
                      <Select
                        value={String(formData.birthYear)}
                        onValueChange={(v) => setFormData({ ...formData, birthYear: parseInt(v) })}
                      >
                        <SelectTrigger className="h-12 bg-gray-50 border-gray-200">
                          <SelectValue placeholder="Năm" />
                        </SelectTrigger>
                        <SelectContent>
                          {YEARS.map((y) => (
                            <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Loại lịch */}
                <div>
                  <Label className="text-gray-700 font-medium">Loại lịch</Label>
                  <RadioGroup
                    value={formData.calendarType}
                    onValueChange={(v) => setFormData({ ...formData, calendarType: v as "lunar" | "solar" })}
                    className="flex gap-6 mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="solar" id="solar" />
                      <Label htmlFor="solar" className="cursor-pointer">Dương lịch</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="lunar" id="lunar" />
                      <Label htmlFor="lunar" className="cursor-pointer">Âm lịch</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Giờ sinh */}
                <div>
                  <Label className="text-gray-700 font-medium">Giờ sinh</Label>
                  <Select
                    value={formData.birthHour}
                    onValueChange={(v) => setFormData({ ...formData, birthHour: v })}
                  >
                    <SelectTrigger className="mt-2 h-12 bg-gray-50 border-gray-200">
                      <SelectValue placeholder="Chọn giờ sinh" />
                    </SelectTrigger>
                    <SelectContent>
                      {BIRTH_HOURS.map((hour) => (
                        <SelectItem key={hour.value} value={hour.value}>
                          {hour.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Giới tính */}
                <div>
                  <Label className="text-gray-700 font-medium">Giới tính</Label>
                  <RadioGroup
                    value={formData.gender}
                    onValueChange={(v) => setFormData({ ...formData, gender: v as "male" | "female" })}
                    className="flex gap-6 mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="male" id="male" />
                      <Label htmlFor="male" className="cursor-pointer">Nam</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="female" id="female" />
                      <Label htmlFor="female" className="cursor-pointer">Nữ</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Submit button */}
                <Button
                  type="submit"
                  className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white font-medium"
                  disabled={calculateMutation.isPending}
                >
                  {calculateMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Đang tính toán...
                    </>
                  ) : (
                    <>
                      <Star className="w-5 h-5 mr-2" />
                      Xem Lá Số Tử Vi
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        ) : (
          // Kết quả
          <div className="animate-fade-in-up">
            {/* Back button */}
            <Button
              variant="ghost"
              onClick={handleBack}
              className="mb-6 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Quay lại
            </Button>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3 mb-6">
              <Button
                onClick={handleExportPDF}
                disabled={isExporting}
                variant="outline"
                className="border-purple-200 text-purple-700 hover:bg-purple-50"
              >
                {isExporting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 mr-2" />
                )}
                Tải PDF
              </Button>
              <ShareButtons
                type="tuvi"
                title={`Lá số Tử Vi của ${formData.fullName}`}
                description={`Xem lá số tử vi chi tiết với mệnh ${result?.chart?.element || ""}`}
              />
            </div>

            {/* Lá số Tử Vi - Chi tiết */}
            {result?.chart && (
              <div className="mb-8">
                <TuViChartDetailed data={{
                  name: formData.fullName,
                  day: formData.birthDay,
                  month: formData.birthMonth,
                  year: formData.birthYear,
                  hour: formData.birthHour,
                  gender: formData.gender,
                  destiny: result.chart.element,
                  mainStar: result.chart.chuMenh,
                  palaces: result.chart.palaces || []
                }} />
              </div>
            )}

            {/* Indicators Radar Chart */}
            {result?.chart && (
              <div className="mb-8">
                <IndicatorsRadarChart
                  healthScore={result.chart.healthScore || 60}
                  financeScore={result.chart.financeScore || 65}
                  romanceScore={result.chart.romanceScore || 55}
                  careerScore={result.chart.careerScore || 70}
                />
              </div>
            )}

            {/* AI Analysis */}
            {result?.aiAnalysis && (
              <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Phân Tích AI</h3>
                    <p className="text-sm text-gray-500">Luận giải chi tiết từ trí tuệ nhân tạo</p>
                  </div>
                </div>
                <div className="prose prose-purple max-w-none">
                  <Streamdown>{result.aiAnalysis}</Streamdown>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
