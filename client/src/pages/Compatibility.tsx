import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import Layout from "@/components/Layout";
import ShareButtons from "@/components/ShareButtons";
import { Heart, Loader2, Sparkles, Users, Star, Hash, ArrowRight, Info } from "lucide-react";
import { Streamdown } from "streamdown";
import { toast } from "sonner";
import { convertISOToVN } from "@/lib/dateUtils";

interface PersonFormData {
  fullName: string;
  birthDate: string;
}

function ScoreCircle({ score, label, color }: { score: number; label: string; color: string }) {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-28">
        <svg className="w-28 h-28 transform -rotate-90">
          <circle
            cx="56"
            cy="56"
            r="45"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-gray-200"
          />
          <circle
            cx="56"
            cy="56"
            r="45"
            stroke={color}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold text-gray-900">{score}</span>
        </div>
      </div>
      <p className="text-sm font-medium text-gray-600 mt-2">{label}</p>
    </div>
  );
}

function PersonCard({ person, color }: { person: any; color: string }) {
  return (
    <div className={`p-6 rounded-2xl bg-gradient-to-br ${color} border animate-fade-in-up`}>
      <h3 className="font-bold text-lg text-gray-900 mb-4">{person.name}</h3>
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="text-gray-600">Năm sinh:</span>
          <span className="font-semibold">{person.birthYear}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Con giáp:</span>
          <span className="font-semibold">{person.zodiacVN}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Mệnh:</span>
          <span className="font-semibold">{person.element}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Số chủ đạo:</span>
          <span className="font-semibold text-purple-700">{person.lifePathNumber}</span>
        </div>
      </div>
    </div>
  );
}

export default function Compatibility() {
  const [person1, setPerson1] = useState<PersonFormData>({ fullName: "", birthDate: "" });
  const [person2, setPerson2] = useState<PersonFormData>({ fullName: "", birthDate: "" });
  const [result, setResult] = useState<any>(null);
  const [analysis, setAnalysis] = useState<string>("");
  const [showResult, setShowResult] = useState(false);

  const calculateMutation = trpc.compatibility.calculate.useMutation({
    onSuccess: (data) => {
      setResult(data);
      setShowResult(true);
    },
    onError: () => {
      toast.error("Có lỗi xảy ra, vui lòng thử lại");
    },
  });

  const analyzeMutation = trpc.compatibility.analyze.useMutation({
    onSuccess: (data) => {
      setResult(data.result);
      setAnalysis(typeof data.analysis === 'string' ? data.analysis : '');
      setShowResult(true);
    },
    onError: () => {
      toast.error("Có lỗi xảy ra khi phân tích AI");
    },
  });

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!person1.fullName || !person1.birthDate || !person2.fullName || !person2.birthDate) {
      toast.error("Vui lòng nhập đầy đủ thông tin cả hai người");
      return;
    }
    setAnalysis("");
    calculateMutation.mutate({ person1, person2 });
  };

  const handleAnalyze = () => {
    if (!person1.fullName || !person1.birthDate || !person2.fullName || !person2.birthDate) {
      toast.error("Vui lòng nhập đầy đủ thông tin cả hai người");
      return;
    }
    analyzeMutation.mutate({ person1, person2 });
  };

  const isLoading = calculateMutation.isPending || analyzeMutation.isPending;

  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-pink-50 to-white py-12">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-100 text-pink-700 text-sm font-medium mb-6 animate-fade-in-down">
              <Heart className="w-4 h-4" />
              Tương hợp tình duyên
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 animate-fade-in-up">
              Xem Độ Tương Hợp
            </h1>
            <p className="text-gray-600 animate-fade-in-up animate-delay-100">
              Khám phá mức độ hòa hợp giữa hai người dựa trên Tử Vi, Ngũ Hành và Thần Số Học.
              Nhận phân tích chi tiết và lời khuyên từ AI.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            {!showResult ? (
              <form onSubmit={handleCalculate} className="space-y-8 animate-fade-in-up">
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Person 1 */}
                  <div className="p-6 bg-white rounded-2xl border border-pink-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                        <Users className="w-5 h-5 text-pink-600" />
                      </div>
                      <h3 className="font-bold text-lg text-gray-900">Người thứ nhất</h3>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="name1" className="form-label">Họ và tên</Label>
                        <Input
                          id="name1"
                          type="text"
                          placeholder="Nhập họ tên đầy đủ"
                          value={person1.fullName}
                          onChange={(e) => setPerson1({ ...person1, fullName: e.target.value })}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="birth1" className="form-label">Ngày sinh</Label>
                        <Input
                          id="birth1"
                          type="date"
                          value={person1.birthDate}
                          onChange={(e) => setPerson1({ ...person1, birthDate: e.target.value })}
                          className="form-input"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Heart Icon */}
                  <div className="hidden md:flex items-center justify-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="w-12 h-12 rounded-full bg-pink-500 flex items-center justify-center shadow-lg animate-pulse-glow">
                      <Heart className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  {/* Person 2 */}
                  <div className="p-6 bg-white rounded-2xl border border-purple-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <Users className="w-5 h-5 text-purple-600" />
                      </div>
                      <h3 className="font-bold text-lg text-gray-900">Người thứ hai</h3>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="name2" className="form-label">Họ và tên</Label>
                        <Input
                          id="name2"
                          type="text"
                          placeholder="Nhập họ tên đầy đủ"
                          value={person2.fullName}
                          onChange={(e) => setPerson2({ ...person2, fullName: e.target.value })}
                          className="form-input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="birth2" className="form-label">Ngày sinh</Label>
                        <Input
                          id="birth2"
                          type="date"
                          value={person2.birthDate}
                          onChange={(e) => setPerson2({ ...person2, birthDate: e.target.value })}
                          className="form-input"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary"
                  >
                    {calculateMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Đang tính toán...
                      </>
                    ) : (
                      <>
                        <Heart className="w-4 h-4 mr-2" />
                        Xem Tương Hợp
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={isLoading}
                    className="bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white"
                  >
                    {analyzeMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        AI đang phân tích...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Phân Tích AI Chi Tiết
                      </>
                    )}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-8 animate-fade-in-up">
                {/* Back Button */}
                <Button
                  variant="ghost"
                  onClick={() => setShowResult(false)}
                  className="text-gray-600 hover:text-gray-900"
                >
                  <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
                  Xem lại
                </Button>

                {/* Person Cards */}
                <div className="grid md:grid-cols-2 gap-6">
                  <PersonCard 
                    person={result.person1} 
                    color="from-pink-50 to-pink-100 border-pink-200" 
                  />
                  <PersonCard 
                    person={result.person2} 
                    color="from-purple-50 to-purple-100 border-purple-200" 
                  />
                </div>

                {/* Overall Score */}
                <div className="p-8 bg-gradient-to-br from-pink-50 via-white to-purple-50 rounded-3xl border border-pink-100 text-center">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Điểm Tương Hợp Tổng Thể</h2>
                  
                  <div className="relative w-40 h-40 mx-auto mb-6">
                    <svg className="w-40 h-40 transform -rotate-90">
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        className="text-gray-200"
                      />
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        stroke="url(#gradient)"
                        strokeWidth="12"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 70}
                        strokeDashoffset={2 * Math.PI * 70 - (result.overallScore / 100) * 2 * Math.PI * 70}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                      />
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#ec4899" />
                          <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                        {result.overallScore}
                      </span>
                      <span className="text-sm text-gray-500">/100</span>
                    </div>
                  </div>

                  <p className="text-lg text-gray-700 max-w-xl mx-auto">
                    {result.overallDescription}
                  </p>
                </div>

                {/* Detailed Scores */}
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm text-center">
                    <ScoreCircle score={result.elementCompatibility.score} label="Ngũ Hành" color="#f59e0b" />
                    <p className="mt-4 text-sm font-medium text-amber-600">{result.elementCompatibility.type}</p>
                    <p className="mt-2 text-xs text-gray-500">{result.elementCompatibility.description}</p>
                  </div>
                  <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm text-center">
                    <ScoreCircle score={result.zodiacCompatibility.score} label="Con Giáp" color="#ec4899" />
                    <p className="mt-4 text-sm font-medium text-pink-600">{result.zodiacCompatibility.type}</p>
                    <p className="mt-2 text-xs text-gray-500">{result.zodiacCompatibility.description}</p>
                  </div>
                  <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm text-center">
                    <ScoreCircle score={result.numerologyCompatibility.score} label="Thần Số Học" color="#8b5cf6" />
                    <p className="mt-4 text-sm text-gray-500">{result.numerologyCompatibility.description}</p>
                  </div>
                </div>

                {/* Advice */}
                <div className="p-6 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100">
                  <h3 className="font-bold text-lg text-emerald-800 mb-4 flex items-center gap-2">
                    <Info className="w-5 h-5" />
                    Lời Khuyên
                  </h3>
                  <ul className="space-y-3">
                    {result.advice.map((advice: string, index: number) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-emerald-200 text-emerald-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                          {index + 1}
                        </span>
                        <span className="text-gray-700">{advice}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* AI Analysis */}
                {analysis && (
                  <div className="p-6 bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl border border-pink-100">
                    <h3 className="font-bold text-lg text-pink-800 mb-4 flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      Phân Tích AI Chi Tiết
                    </h3>
                    <div className="prose prose-gray max-w-none prose-sm">
                      <Streamdown>{analysis}</Streamdown>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-4 justify-center pt-4">
                  <ShareButtons
                    title="Xem Độ Tương Hợp"
                    description={`${result.person1.name} và ${result.person2.name} có độ tương hợp ${result.overallScore}/100`}
                    type="compatibility"
                    data={{
                      name: `${result.person1.name} & ${result.person2.name}`,
                      score: result.overallScore,
                    }}
                  />
                  {!analysis && (
                    <Button
                      onClick={handleAnalyze}
                      disabled={analyzeMutation.isPending}
                      className="bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white"
                    >
                      {analyzeMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Đang phân tích...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          Phân Tích AI Chi Tiết
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
