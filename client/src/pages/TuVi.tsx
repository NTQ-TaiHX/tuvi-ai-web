import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Layout from "@/components/Layout";
import { Star, Loader2, Info, Sparkles, Download, ArrowLeft } from "lucide-react";
import { Streamdown } from "streamdown";
import { exportTuViToPDF } from "@/lib/pdfExport";
import { toast } from "sonner";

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

interface TuviFormData {
  fullName: string;
  birthDate: string;
  birthHour: string;
  gender: "male" | "female";
  calendarType: "lunar" | "solar";
}

function TuviChart({ chart, input }: { chart: any; input: TuviFormData }) {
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

      {/* Chart Grid */}
      <div className="grid grid-cols-4 gap-2">
        {/* Row 1 */}
        {chart.palaces.slice(0, 4).map((palace: any, index: number) => (
          <div 
            key={index} 
            className="palace-cell min-h-[100px] md:min-h-[130px] animate-fade-in-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="palace-cell-title">{palace?.name}</div>
            <div className="text-[10px] text-gray-400 mb-2">{palace?.nameChinese}</div>
            <div className="space-y-1">
              {palace?.mainStars?.slice(0, 3).map((star: any, i: number) => (
                <div
                  key={i}
                  className={`text-[10px] px-1.5 py-0.5 rounded transition-all duration-200 hover:scale-105 ${
                    star.nature === "good"
                      ? "bg-green-100 text-green-700"
                      : star.nature === "bad"
                      ? "bg-red-100 text-red-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {star.name}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Row 2 */}
        <div className="palace-cell min-h-[100px] md:min-h-[130px] animate-fade-in-up animate-delay-200">
          <div className="palace-cell-title">{chart.palaces[4]?.name}</div>
          <div className="text-[10px] text-gray-400 mb-2">{chart.palaces[4]?.nameChinese}</div>
          <div className="space-y-1">
            {chart.palaces[4]?.mainStars?.slice(0, 3).map((star: any, i: number) => (
              <div
                key={i}
                className={`text-[10px] px-1.5 py-0.5 rounded transition-all duration-200 hover:scale-105 ${
                  star.nature === "good"
                    ? "bg-green-100 text-green-700"
                    : star.nature === "bad"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {star.name}
              </div>
            ))}
          </div>
        </div>
        
        {/* Center area */}
        <div className="col-span-2 row-span-2 flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border-2 border-dashed border-purple-200 animate-scale-in animate-delay-300">
          <div className="text-center p-4">
            <div className="text-lg md:text-xl font-bold text-purple-700 mb-1">
              {input.fullName}
            </div>
            <div className="text-sm text-gray-500">
              {chart.heavenlyStem} {chart.earthlyBranch}
            </div>
            <div className="text-sm font-semibold text-amber-600 mt-2 animate-pulse-glow inline-block px-3 py-1 rounded-full bg-amber-50">
              Mệnh {chart.element}
            </div>
          </div>
        </div>
        
        <div className="palace-cell min-h-[100px] md:min-h-[130px] animate-fade-in-up animate-delay-300">
          <div className="palace-cell-title">{chart.palaces[5]?.name}</div>
          <div className="text-[10px] text-gray-400 mb-2">{chart.palaces[5]?.nameChinese}</div>
          <div className="space-y-1">
            {chart.palaces[5]?.mainStars?.slice(0, 3).map((star: any, i: number) => (
              <div
                key={i}
                className={`text-[10px] px-1.5 py-0.5 rounded transition-all duration-200 hover:scale-105 ${
                  star.nature === "good"
                    ? "bg-green-100 text-green-700"
                    : star.nature === "bad"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {star.name}
              </div>
            ))}
          </div>
        </div>

        {/* Row 3 */}
        <div className="palace-cell min-h-[100px] md:min-h-[130px] animate-fade-in-up animate-delay-400">
          <div className="palace-cell-title">{chart.palaces[6]?.name}</div>
          <div className="text-[10px] text-gray-400 mb-2">{chart.palaces[6]?.nameChinese}</div>
          <div className="space-y-1">
            {chart.palaces[6]?.mainStars?.slice(0, 3).map((star: any, i: number) => (
              <div
                key={i}
                className={`text-[10px] px-1.5 py-0.5 rounded transition-all duration-200 hover:scale-105 ${
                  star.nature === "good"
                    ? "bg-green-100 text-green-700"
                    : star.nature === "bad"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {star.name}
              </div>
            ))}
          </div>
        </div>
        
        <div className="palace-cell min-h-[100px] md:min-h-[130px] animate-fade-in-up animate-delay-500">
          <div className="palace-cell-title">{chart.palaces[7]?.name}</div>
          <div className="text-[10px] text-gray-400 mb-2">{chart.palaces[7]?.nameChinese}</div>
          <div className="space-y-1">
            {chart.palaces[7]?.mainStars?.slice(0, 3).map((star: any, i: number) => (
              <div
                key={i}
                className={`text-[10px] px-1.5 py-0.5 rounded transition-all duration-200 hover:scale-105 ${
                  star.nature === "good"
                    ? "bg-green-100 text-green-700"
                    : star.nature === "bad"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {star.name}
              </div>
            ))}
          </div>
        </div>

        {/* Row 4 */}
        {chart.palaces.slice(8, 12).map((palace: any, index: number) => (
          <div 
            key={index + 8} 
            className="palace-cell min-h-[100px] md:min-h-[130px] animate-fade-in-up"
            style={{ animationDelay: `${(index + 6) * 50}ms` }}
          >
            <div className="palace-cell-title">{palace?.name}</div>
            <div className="text-[10px] text-gray-400 mb-2">{palace?.nameChinese}</div>
            <div className="space-y-1">
              {palace?.mainStars?.slice(0, 3).map((star: any, i: number) => (
                <div
                  key={i}
                  className={`text-[10px] px-1.5 py-0.5 rounded transition-all duration-200 hover:scale-105 ${
                    star.nature === "good"
                      ? "bg-green-100 text-green-700"
                      : star.nature === "bad"
                      ? "bg-red-100 text-red-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {star.name}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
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
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="animate-fade-in-up">
        <Label htmlFor="fullName" className="form-label">Họ và tên</Label>
        <Input
          id="fullName"
          placeholder="Nhập họ và tên đầy đủ"
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          className="form-input"
          required
        />
      </div>

      <div className="animate-fade-in-up animate-delay-100">
        <Label htmlFor="birthDate" className="form-label">Ngày sinh</Label>
        <Input
          id="birthDate"
          type="date"
          value={formData.birthDate}
          onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
          className="form-input"
          required
        />
      </div>

      <div className="animate-fade-in-up animate-delay-200">
        <Label className="form-label">Loại lịch</Label>
        <RadioGroup
          value={formData.calendarType}
          onValueChange={(value: "lunar" | "solar") => setFormData({ ...formData, calendarType: value })}
          className="flex gap-6 mt-2"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="solar" id="solar" />
            <Label htmlFor="solar" className="cursor-pointer text-gray-700">Dương lịch</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="lunar" id="lunar" />
            <Label htmlFor="lunar" className="cursor-pointer text-gray-700">Âm lịch</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="animate-fade-in-up animate-delay-300">
        <Label htmlFor="birthHour" className="form-label">Giờ sinh</Label>
        <Select
          value={formData.birthHour}
          onValueChange={(value) => setFormData({ ...formData, birthHour: value })}
        >
          <SelectTrigger className="form-input">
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

      <div className="animate-fade-in-up animate-delay-400">
        <Label className="form-label">Giới tính</Label>
        <RadioGroup
          value={formData.gender}
          onValueChange={(value: "male" | "female") => setFormData({ ...formData, gender: value })}
          className="flex gap-6 mt-2"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="male" id="male" />
            <Label htmlFor="male" className="cursor-pointer text-gray-700">Nam</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="female" id="female" />
            <Label htmlFor="female" className="cursor-pointer text-gray-700">Nữ</Label>
          </div>
        </RadioGroup>
      </div>

      <Button type="submit" className="btn-primary w-full animate-fade-in-up animate-delay-500" disabled={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Đang tính toán...
          </>
        ) : (
          <>
            <Star className="w-5 h-5" />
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
      const birthHourLabel = BIRTH_HOURS.find(h => h.value === formInput.birthHour)?.label || formInput.birthHour;
      
      exportTuViToPDF({
        fullName: formInput.fullName,
        birthDate: formInput.birthDate,
        birthHour: birthHourLabel,
        gender: formInput.gender,
        calendarType: formInput.calendarType,
        palaces: result.chart.palaces.map((p: any) => ({
          name: p.name,
          position: p.position,
          mainStars: p.mainStars?.map((s: any) => s.name) || [],
          minorStars: p.minorStars?.map((s: any) => s.name) || [],
        })),
        aiAnalysis: result.aiAnalysis,
      });
      
      toast.success("Đã tải xuống PDF thành công!");
    } catch (error) {
      toast.error("Có lỗi khi tạo PDF. Vui lòng thử lại.");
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
                <Button
                  onClick={handleExportPDF}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all duration-200 hover:-translate-y-0.5"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Tải PDF
                </Button>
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

              {/* Palace Details */}
              <div className="result-card animate-fade-in-up animate-delay-200">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Chi Tiết 12 Cung</h3>
                <Tabs defaultValue="menh" className="w-full">
                  <TabsList className="tab-list flex-wrap h-auto gap-1 mb-6">
                    {result.chart.palaces.map((palace: any, index: number) => (
                      <TabsTrigger
                        key={index}
                        value={palace.name.toLowerCase().replace(/\s+/g, '')}
                        className="tab-trigger text-xs"
                      >
                        {palace.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {result.chart.palaces.map((palace: any, index: number) => (
                    <TabsContent
                      key={index}
                      value={palace.name.toLowerCase().replace(/\s+/g, '')}
                      className="mt-0 animate-fade-in"
                    >
                      <div className="bg-gray-50 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                            <Star className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">{palace.name}</h4>
                            <p className="text-sm text-gray-500">{palace.nameChinese}</p>
                          </div>
                        </div>
                        <p className="text-gray-600 mb-4">{palace.description}</p>
                        <div>
                          <h5 className="font-semibold text-gray-900 mb-2">Các sao trong cung:</h5>
                          <div className="flex flex-wrap gap-2">
                            {palace.mainStars?.map((star: any, i: number) => (
                              <span
                                key={i}
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-all duration-200 hover:scale-105 cursor-default ${
                                  star.nature === "good"
                                    ? "bg-green-100 text-green-700"
                                    : star.nature === "bad"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {star.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
