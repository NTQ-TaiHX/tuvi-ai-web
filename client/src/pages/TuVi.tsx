import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Layout from "@/components/Layout";
import ShareButtons from "@/components/ShareButtons";
import { Star, Loader2, Info, Sparkles, Download, ArrowLeft, Eye, ChevronRight } from "lucide-react";
import { Streamdown } from "streamdown";
import { exportTuViToPDF } from "@/lib/pdfExport";
import { toast } from "sonner";
import { formatDateVN, convertISOToVN } from "@/lib/dateUtils";

const BIRTH_HOURS = [
  { value: "ty", label: "Giờ Tý (23:00 - 01:00)" },
  { value: "suu", label: "Giờ Sửu (01:00 - 03:00)" },
  { value: "dan", label: "Giờ Dần (03:00 - 05:00)" },
  { value: "mao", label: "Giờ Mão (05:00 - 07:00)" },
  { value: "thin", label: "Giờ Thìn (07:00 - 09:00)" },
  { value: "ti", label: "Giờ Tỵ (09:00 - 11:00)" },
  { value: "ngo", label: "Giờ Ngọ (11:00 - 13:00)" },
  { value: "mui", label: "Giờ Mùi (13:00 - 15:00)" },
  { value: "than", label: "Giờ Thân (15:00 - 17:00)" },
  { value: "dau", label: "Giờ Dậu (17:00 - 19:00)" },
  { value: "tuat", label: "Giờ Tuất (19:00 - 21:00)" },
  { value: "hoi", label: "Giờ Hợi (21:00 - 23:00)" },
];

// Palace colors for visual distinction
const PALACE_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  "Mệnh": { bg: "bg-red-50", border: "border-red-200", text: "text-red-700" },
  "Phụ Mẫu": { bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700" },
  "Phúc Đức": { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700" },
  "Điền Trạch": { bg: "bg-yellow-50", border: "border-yellow-200", text: "text-yellow-700" },
  "Quan Lộc": { bg: "bg-lime-50", border: "border-lime-200", text: "text-lime-700" },
  "Nô Bộc": { bg: "bg-green-50", border: "border-green-200", text: "text-green-700" },
  "Thiên Di": { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700" },
  "Tật Ách": { bg: "bg-teal-50", border: "border-teal-200", text: "text-teal-700" },
  "Tài Bạch": { bg: "bg-cyan-50", border: "border-cyan-200", text: "text-cyan-700" },
  "Tử Tức": { bg: "bg-sky-50", border: "border-sky-200", text: "text-sky-700" },
  "Phu Thê": { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700" },
  "Huynh Đệ": { bg: "bg-indigo-50", border: "border-indigo-200", text: "text-indigo-700" },
};

interface TuviFormData {
  fullName: string;
  birthDate: string;
  birthHour: string;
  gender: "male" | "female";
  calendarType: "lunar" | "solar";
}

interface PalaceDetailModalProps {
  palace: any;
  isOpen: boolean;
  onClose: () => void;
}

function PalaceDetailModal({ palace, isOpen, onClose }: PalaceDetailModalProps) {
  if (!palace) return null;
  
  const colors = PALACE_COLORS[palace.name] || { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700" };
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center`}>
              <Star className={`w-5 h-5 ${colors.text}`} />
            </div>
            <div>
              <span className={`font-bold ${colors.text}`}>{palace.name}</span>
              <span className="text-gray-400 text-sm ml-2">{palace.nameChinese}</span>
            </div>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-gray-600">{palace.description}</p>
          
          {/* Main Stars */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              Chính Tinh
            </h4>
            <div className="flex flex-wrap gap-2">
              {palace.mainStars?.filter((s: any) => s.type === "main").map((star: any, i: number) => (
                <span
                  key={i}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                    star.nature === "good"
                      ? "bg-green-100 text-green-700 border border-green-200"
                      : star.nature === "bad"
                      ? "bg-red-100 text-red-700 border border-red-200"
                      : "bg-gray-100 text-gray-700 border border-gray-200"
                  }`}
                >
                  {star.name}
                  {star.nature === "good" && " ⭐"}
                </span>
              ))}
            </div>
          </div>
          
          {/* Secondary Stars */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" />
              Phụ Tinh
            </h4>
            <div className="flex flex-wrap gap-2">
              {palace.mainStars?.filter((s: any) => s.type === "secondary").map((star: any, i: number) => (
                <span
                  key={i}
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    star.nature === "good"
                      ? "bg-green-50 text-green-600"
                      : star.nature === "bad"
                      ? "bg-red-50 text-red-600"
                      : "bg-gray-50 text-gray-600"
                  }`}
                >
                  {star.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TuviChart({ chart, input }: { chart: any; input: TuviFormData }) {
  const [selectedPalace, setSelectedPalace] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handlePalaceClick = (palace: any) => {
    setSelectedPalace(palace);
    setIsModalOpen(true);
  };

  // Render a single palace cell
  const renderPalaceCell = (palace: any, index: number, delay: number) => {
    const colors = PALACE_COLORS[palace?.name] || { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700" };
    const mainStars = palace?.mainStars?.filter((s: any) => s.type === "main") || [];
    const secondaryStars = palace?.mainStars?.filter((s: any) => s.type === "secondary") || [];
    
    return (
      <div 
        key={index} 
        className={`relative min-h-[120px] md:min-h-[150px] p-2 md:p-3 rounded-xl border-2 ${colors.border} ${colors.bg} cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] hover:-translate-y-1 animate-fade-in-up group`}
        style={{ animationDelay: `${delay}ms` }}
        onClick={() => handlePalaceClick(palace)}
      >
        {/* Palace name */}
        <div className={`font-bold text-sm md:text-base ${colors.text} mb-0.5`}>
          {palace?.name}
        </div>
        <div className="text-[10px] text-gray-400 mb-2">{palace?.nameChinese}</div>
        
        {/* Main stars */}
        <div className="space-y-1 mb-2">
          {mainStars.slice(0, 2).map((star: any, i: number) => (
            <div
              key={i}
              className={`text-[10px] md:text-xs px-1.5 py-0.5 rounded font-medium inline-block mr-1 ${
                star.nature === "good"
                  ? "bg-green-200 text-green-800"
                  : star.nature === "bad"
                  ? "bg-red-200 text-red-800"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              {star.name}
            </div>
          ))}
        </div>
        
        {/* Secondary stars count */}
        {secondaryStars.length > 0 && (
          <div className="text-[9px] text-gray-400">
            +{secondaryStars.length} phụ tinh
          </div>
        )}
        
        {/* View detail indicator */}
        <div className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Eye className="w-3 h-3 text-gray-400" />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Chart Info */}
      <div className="result-card">
        <div className="result-header">
          <div className="result-icon">
            <Info className="w-8 h-8 text-purple-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Thông Tin Lá Số</h3>
            <p className="text-gray-500">Chi tiết thông tin cơ bản của lá số</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="animate-fade-in-up animate-delay-100">
            <span className="text-sm text-gray-500">Họ tên</span>
            <p className="font-semibold text-gray-900">{input.fullName}</p>
          </div>
          <div className="animate-fade-in-up animate-delay-200">
            <span className="text-sm text-gray-500">Ngày sinh (Âm lịch)</span>
            <p className="font-semibold text-gray-900">
              {chart.lunarDate.day}/{chart.lunarDate.month}/{chart.lunarDate.year}
            </p>
          </div>
          <div className="animate-fade-in-up animate-delay-300">
            <span className="text-sm text-gray-500">Thiên Can - Địa Chi</span>
            <p className="font-semibold text-gray-900">{chart.heavenlyStem} {chart.earthlyBranch}</p>
          </div>
          <div className="animate-fade-in-up animate-delay-400">
            <span className="text-sm text-gray-500">Mệnh</span>
            <p className="font-semibold text-purple-600">{chart.element}</p>
          </div>
        </div>
      </div>

      {/* Improved Chart Grid */}
      <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-purple-600" />
          Lá Số Tử Vi
          <span className="text-sm font-normal text-gray-500">(Click vào cung để xem chi tiết)</span>
        </h3>
        
        <div className="grid grid-cols-4 gap-2 md:gap-3">
          {/* Row 1: Palaces 3, 2, 1, 0 (Tỵ, Ngọ, Mùi, Thân) */}
          {[3, 2, 1, 0].map((idx, i) => renderPalaceCell(chart.palaces[idx], idx, i * 50))}

          {/* Row 2 */}
          {renderPalaceCell(chart.palaces[4], 4, 200)}
          
          {/* Center area */}
          <div className="col-span-2 row-span-2 flex items-center justify-center bg-gradient-to-br from-purple-100 via-indigo-50 to-purple-100 rounded-xl border-2 border-purple-300 animate-scale-in animate-delay-300 relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-2 left-2 w-8 h-8 border-2 border-purple-400 rounded-full" />
              <div className="absolute bottom-2 right-2 w-6 h-6 border-2 border-indigo-400 rounded-full" />
              <div className="absolute top-1/2 left-1/4 w-4 h-4 bg-purple-300 rounded-full" />
            </div>
            
            <div className="text-center p-4 relative z-10">
              <div className="text-lg md:text-2xl font-bold text-purple-800 mb-2">
                {input.fullName}
              </div>
              <div className="text-sm text-gray-600 mb-3">
                {chart.heavenlyStem} {chart.earthlyBranch}
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-white font-semibold shadow-lg animate-pulse-glow">
                <Star className="w-4 h-4" />
                Mệnh {chart.element}
              </div>
              <div className="mt-3 text-xs text-gray-500">
                {chart.lunarDate.day}/{chart.lunarDate.month}/{chart.lunarDate.year} (Âm lịch)
              </div>
            </div>
          </div>
          
          {renderPalaceCell(chart.palaces[5], 5, 250)}

          {/* Row 3 */}
          {renderPalaceCell(chart.palaces[6], 6, 300)}
          {renderPalaceCell(chart.palaces[7], 7, 350)}

          {/* Row 4: Palaces 8, 9, 10, 11 */}
          {[8, 9, 10, 11].map((idx, i) => renderPalaceCell(chart.palaces[idx], idx, 400 + i * 50))}
        </div>
        
        {/* Legend */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex flex-wrap gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-green-200" />
              <span>Cát tinh (Tốt)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-red-200" />
              <span>Hung tinh (Xấu)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-gray-200" />
              <span>Trung tính</span>
            </div>
          </div>
        </div>
      </div>

      {/* Palace Detail Modal */}
      <PalaceDetailModal 
        palace={selectedPalace} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}

function TuviForm({ onSubmit, isLoading }: { onSubmit: (data: TuviFormData) => void; isLoading: boolean }) {
  const [formData, setFormData] = useState<TuviFormData>({
    fullName: "",
    birthDate: "",
    birthHour: "ty",
    gender: "male",
    calendarType: "solar",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.birthDate) {
      toast.error("Vui lòng nhập đầy đủ thông tin");
      return;
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="fullName">Họ và tên</Label>
        <Input
          id="fullName"
          type="text"
          placeholder="Nhập họ và tên đầy đủ"
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          className="input-field"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="birthDate">Ngày sinh</Label>
        <Input
          id="birthDate"
          type="date"
          value={formData.birthDate}
          onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
          className="input-field"
        />
      </div>

      <div className="space-y-2">
        <Label>Loại lịch</Label>
        <RadioGroup
          value={formData.calendarType}
          onValueChange={(value) => setFormData({ ...formData, calendarType: value as "lunar" | "solar" })}
          className="flex gap-4"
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

      <div className="space-y-2">
        <Label>Giờ sinh</Label>
        <Select
          value={formData.birthHour}
          onValueChange={(value) => setFormData({ ...formData, birthHour: value })}
        >
          <SelectTrigger className="input-field">
            <SelectValue />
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

      <div className="space-y-2">
        <Label>Giới tính</Label>
        <RadioGroup
          value={formData.gender}
          onValueChange={(value) => setFormData({ ...formData, gender: value as "male" | "female" })}
          className="flex gap-4"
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

      <Button type="submit" className="btn-primary w-full" disabled={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Đang tính toán...
          </>
        ) : (
          <>
            <Star className="w-4 h-4 mr-2" />
            Xem Lá Số Tử Vi
          </>
        )}
      </Button>
    </form>
  );
}

export default function TuVi() {
  const { user } = useAuth();
  const [result, setResult] = useState<any>(null);
  const [formInput, setFormInput] = useState<TuviFormData | null>(null);

  const generateMutation = trpc.tuvi.generateChart.useMutation({
    onSuccess: (data: any) => {
      setResult(data);
      toast.success("Đã tạo lá số tử vi thành công!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Có lỗi xảy ra khi tạo lá số");
    },
  });

  const handleSubmit = (data: TuviFormData) => {
    setFormInput(data);
    generateMutation.mutate({
      fullName: data.fullName,
      birthDate: data.birthDate,
      birthHour: data.birthHour,
      gender: data.gender,
      calendarType: data.calendarType,
    });
  };

  const handleExportPDF = () => {
    if (!result || !formInput) return;
    
    try {
      exportTuViToPDF({
        fullName: formInput.fullName,
        birthDate: formInput.birthDate,
        palaces: result.chart.palaces,
        element: result.chart.element,
        heavenlyStem: result.chart.heavenlyStem,
        earthlyBranch: result.chart.earthlyBranch,
        aiAnalysis: result.aiAnalysis,
      });
      toast.success("Đã tải xuống file PDF");
    } catch (error) {
      toast.error("Không thể tạo file PDF");
    }
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-purple-50 to-white py-12">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-medium mb-6 animate-fade-in-down">
              <Star className="w-4 h-4 animate-spin-slow" />
              Thuật toán tử vi đẩu số chính xác
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 animate-fade-in-up">
              Xem Lá Số Tử Vi
            </h1>
            <p className="text-gray-600 animate-fade-in-up animate-delay-100">
              Khám phá chi tiết 12 cung trong lá số tử vi của bạn với thuật toán chính xác 
              và phân tích AI chuyên sâu.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container">
          {!result ? (
            <div className="max-w-lg mx-auto animate-fade-in-up">
              <div className="result-card">
                <TuviForm onSubmit={handleSubmit} isLoading={generateMutation.isPending} />
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Action buttons */}
              <div className="flex flex-wrap justify-between items-center gap-4 animate-fade-in-down">
                <Button
                  variant="outline"
                  onClick={() => {
                    setResult(null);
                    setFormInput(null);
                  }}
                  className="btn-secondary"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Xem lá số khác
                </Button>
                <div className="flex gap-3">
                  <ShareButtons
                    title="Lá Số Tử Vi"
                    description={`Lá số tử vi của ${formInput?.fullName}`}
                    type="tuvi"
                    data={{
                      name: formInput?.fullName,
                      birthDate: convertISOToVN(formInput?.birthDate || ""),
                      cungMenh: result.chart.element,
                    }}
                  />
                  <Button
                    onClick={handleExportPDF}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Tải PDF
                  </Button>
                </div>
              </div>

              {/* Chart */}
              {formInput && <TuviChart chart={result.chart} input={formInput} />}

              {/* AI Analysis */}
              {result.aiAnalysis && (
                <div className="result-card animate-fade-in-up">
                  <div className="result-header">
                    <div className="result-icon bg-gradient-to-br from-purple-100 to-indigo-100">
                      <Sparkles className="w-8 h-8 text-purple-600 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Phân Tích AI</h3>
                      <p className="text-gray-500">Luận giải chi tiết từ trí tuệ nhân tạo</p>
                    </div>
                  </div>
                  <div className="prose prose-gray max-w-none">
                    <Streamdown>{result.aiAnalysis}</Streamdown>
                  </div>
                </div>
              )}

              {/* Palace Details Tabs */}
              <div className="result-card animate-fade-in-up animate-delay-200">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Info className="w-5 h-5 text-purple-600" />
                  Chi Tiết 12 Cung
                </h3>
                <Tabs defaultValue="menh" className="w-full">
                  <TabsList className="tab-list flex-wrap h-auto gap-1 mb-6">
                    {result.chart.palaces.map((palace: any, index: number) => {
                      const colors = PALACE_COLORS[palace.name] || { text: "text-purple-700" };
                      return (
                        <TabsTrigger
                          key={index}
                          value={palace.name.toLowerCase().replace(/\s+/g, '')}
                          className={`tab-trigger text-xs`}
                        >
                          {palace.name}
                        </TabsTrigger>
                      );
                    })}
                  </TabsList>
                  {result.chart.palaces.map((palace: any, index: number) => {
                    const colors = PALACE_COLORS[palace.name] || { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700" };
                    return (
                      <TabsContent
                        key={index}
                        value={palace.name.toLowerCase().replace(/\s+/g, '')}
                        className="mt-0 animate-fade-in"
                      >
                        <div className={`${colors.bg} rounded-xl p-6 border ${colors.border}`}>
                          <div className="flex items-center gap-3 mb-4">
                            <div className={`w-10 h-10 rounded-lg ${colors.bg} border ${colors.border} flex items-center justify-center`}>
                              <Star className={`w-5 h-5 ${colors.text}`} />
                            </div>
                            <div>
                              <h4 className={`font-bold ${colors.text}`}>{palace.name}</h4>
                              <p className="text-sm text-gray-500">{palace.nameChinese}</p>
                            </div>
                          </div>
                          <p className="text-gray-600 mb-4">{palace.description}</p>
                          
                          {/* Main Stars */}
                          <div className="mb-4">
                            <h5 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                              <Star className="w-4 h-4 text-amber-500" />
                              Chính Tinh
                            </h5>
                            <div className="flex flex-wrap gap-2">
                              {palace.mainStars?.filter((s: any) => s.type === "main").map((star: any, i: number) => (
                                <span
                                  key={i}
                                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 cursor-default ${
                                    star.nature === "good"
                                      ? "bg-green-100 text-green-700 border border-green-200"
                                      : star.nature === "bad"
                                      ? "bg-red-100 text-red-700 border border-red-200"
                                      : "bg-gray-100 text-gray-700 border border-gray-200"
                                  }`}
                                >
                                  {star.name}
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          {/* Secondary Stars */}
                          <div>
                            <h5 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-purple-500" />
                              Phụ Tinh
                            </h5>
                            <div className="flex flex-wrap gap-2">
                              {palace.mainStars?.filter((s: any) => s.type === "secondary").map((star: any, i: number) => (
                                <span
                                  key={i}
                                  className={`px-2 py-1 rounded text-xs font-medium ${
                                    star.nature === "good"
                                      ? "bg-green-50 text-green-600"
                                      : star.nature === "bad"
                                      ? "bg-red-50 text-red-600"
                                      : "bg-gray-50 text-gray-600"
                                  }`}
                                >
                                  {star.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                    );
                  })}
                </Tabs>
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
