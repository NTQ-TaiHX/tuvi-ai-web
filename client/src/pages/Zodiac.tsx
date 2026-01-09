import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { Sparkles, Moon, ArrowLeft, Loader2 } from "lucide-react";
import { Streamdown } from "streamdown";

const ZODIAC_ANIMALS = [
  { id: "rat", name: "Tý (Chuột)", emoji: "🐀", years: [1948, 1960, 1972, 1984, 1996, 2008, 2020] },
  { id: "ox", name: "Sửu (Trâu)", emoji: "🐂", years: [1949, 1961, 1973, 1985, 1997, 2009, 2021] },
  { id: "tiger", name: "Dần (Hổ)", emoji: "🐅", years: [1950, 1962, 1974, 1986, 1998, 2010, 2022] },
  { id: "rabbit", name: "Mão (Mèo)", emoji: "🐇", years: [1951, 1963, 1975, 1987, 1999, 2011, 2023] },
  { id: "dragon", name: "Thìn (Rồng)", emoji: "🐉", years: [1952, 1964, 1976, 1988, 2000, 2012, 2024] },
  { id: "snake", name: "Tỵ (Rắn)", emoji: "🐍", years: [1953, 1965, 1977, 1989, 2001, 2013, 2025] },
  { id: "horse", name: "Ngọ (Ngựa)", emoji: "🐴", years: [1954, 1966, 1978, 1990, 2002, 2014, 2026] },
  { id: "goat", name: "Mùi (Dê)", emoji: "🐐", years: [1955, 1967, 1979, 1991, 2003, 2015, 2027] },
  { id: "monkey", name: "Thân (Khỉ)", emoji: "🐒", years: [1956, 1968, 1980, 1992, 2004, 2016, 2028] },
  { id: "rooster", name: "Dậu (Gà)", emoji: "🐓", years: [1957, 1969, 1981, 1993, 2005, 2017, 2029] },
  { id: "dog", name: "Tuất (Chó)", emoji: "🐕", years: [1958, 1970, 1982, 1994, 2006, 2018, 2030] },
  { id: "pig", name: "Hợi (Lợn)", emoji: "🐷", years: [1959, 1971, 1983, 1995, 2007, 2019, 2031] },
];

type ZodiacAnimal = typeof ZODIAC_ANIMALS[number]["id"];

function Header() {
  return (
    <header className="sticky top-0 z-50 glass border-b border-border/50">
      <div className="container flex items-center h-16">
        <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span>Trang chủ</span>
        </Link>
        <div className="flex-1 flex justify-center">
          <div className="flex items-center gap-2">
            <Moon className="w-5 h-5 text-blue-500" />
            <span className="font-display text-lg font-semibold">Tử Vi 12 Con Giáp 2026</span>
          </div>
        </div>
        <div className="w-24" />
      </div>
    </header>
  );
}

function ZodiacCard({ 
  animal, 
  isSelected, 
  onClick 
}: { 
  animal: typeof ZODIAC_ANIMALS[number]; 
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <Card 
      className={`cursor-pointer transition-all hover:scale-105 ${
        isSelected 
          ? "ring-2 ring-primary border-primary bg-primary/5" 
          : "hover:border-primary/50"
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4 text-center">
        <div className="text-4xl mb-2">{animal.emoji}</div>
        <div className="font-semibold text-sm">{animal.name}</div>
        <div className="text-xs text-muted-foreground mt-1">
          {animal.years.slice(-3).join(", ")}...
        </div>
      </CardContent>
    </Card>
  );
}

export default function Zodiac() {
  const [selectedAnimal, setSelectedAnimal] = useState<ZodiacAnimal | null>(null);
  const [birthYear, setBirthYear] = useState("");
  const [result, setResult] = useState<any>(null);

  const zodiacFromYear = trpc.zodiac.fromYear.useQuery(
    { year: parseInt(birthYear) },
    { enabled: birthYear.length === 4 }
  );

  const forecastMutation = trpc.zodiac.forecast.useMutation({
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleYearChange = (year: string) => {
    setBirthYear(year);
    if (year.length === 4) {
      const yearNum = parseInt(year);
      if (yearNum >= 1900 && yearNum <= 2100) {
        // Auto-select zodiac based on year
        const index = (yearNum - 4) % 12;
        setSelectedAnimal(ZODIAC_ANIMALS[index].id as ZodiacAnimal);
      }
    }
  };

  const handleGetForecast = () => {
    if (selectedAnimal) {
      forecastMutation.mutate({ animal: selectedAnimal as any, year: 2026 });
    }
  };

  const selectedZodiac = ZODIAC_ANIMALS.find(z => z.id === selectedAnimal);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        <div className="max-w-6xl mx-auto">
          {!result ? (
            <div className="space-y-8">
              {/* Year Input */}
              <Card className="max-w-md mx-auto">
                <CardHeader className="text-center">
                  <CardTitle>Nhập năm sinh để tìm con giáp</CardTitle>
                  <CardDescription>
                    Hoặc chọn trực tiếp con giáp của bạn bên dưới
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <Input
                        type="number"
                        placeholder="VD: 1990"
                        value={birthYear}
                        onChange={(e) => handleYearChange(e.target.value)}
                        min="1900"
                        max="2100"
                      />
                    </div>
                    {zodiacFromYear.data && (
                      <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10">
                        <span className="text-2xl">
                          {ZODIAC_ANIMALS.find(z => z.id === zodiacFromYear.data.animal)?.emoji}
                        </span>
                        <span className="font-medium">{zodiacFromYear.data.vietnameseName}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Zodiac Grid */}
              <div>
                <h2 className="font-display text-2xl font-bold text-center mb-6">
                  Chọn Con Giáp Của Bạn
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                  {ZODIAC_ANIMALS.map((animal) => (
                    <ZodiacCard
                      key={animal.id}
                      animal={animal}
                      isSelected={selectedAnimal === animal.id}
                      onClick={() => setSelectedAnimal(animal.id as ZodiacAnimal)}
                    />
                  ))}
                </div>
              </div>

              {/* Get Forecast Button */}
              {selectedAnimal && (
                <div className="text-center">
                  <Card className="inline-block">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="text-5xl">
                          {selectedZodiac?.emoji}
                        </div>
                        <div className="text-left">
                          <div className="font-display text-xl font-bold">
                            {selectedZodiac?.name}
                          </div>
                          <div className="text-muted-foreground">
                            Dự báo vận mệnh năm 2026
                          </div>
                        </div>
                      </div>
                      <Button
                        onClick={handleGetForecast}
                        className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:opacity-90"
                        disabled={forecastMutation.isPending}
                      >
                        {forecastMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Đang tạo dự báo...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            Xem Dự Báo Năm 2026
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={() => setResult(null)}
                  className="gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Chọn con giáp khác
                </Button>
              </div>

              {/* Result Header */}
              <Card className="border-blue-200 dark:border-blue-800 overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-blue-500 to-cyan-600" />
                <CardHeader className="text-center">
                  <div className="text-6xl mb-4">
                    {ZODIAC_ANIMALS.find(z => z.id === result.animal)?.emoji}
                  </div>
                  <CardTitle className="font-display text-2xl">
                    Dự Báo {result.vietnameseName} Năm {result.year}
                  </CardTitle>
                  <CardDescription>
                    Phân tích chi tiết vận mệnh theo từng tháng
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Forecast Content */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-500" />
                    Dự Báo Chi Tiết
                  </CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm dark:prose-invert max-w-none">
                  <Streamdown>{result.forecast}</Streamdown>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
