import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Copy, Download, Music } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

/**
 * Design Philosophy: Minimalismo Moderno com Foco em Contraste
 * - Fundo preto profundo (#0A0E27) com verde Spotify (#1DB954)
 * - Tipografia forte (Poppins para títulos, Inter para corpo)
 * - Layout minimalista com espaçamento generoso
 * - Transições suaves e feedback visual imediato
 */

interface LinksData {
  links: string[];
}

export default function Home() {
  const [quantity, setQuantity] = useState<number>(1);
  const [generatedLinks, setGeneratedLinks] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [allLinks, setAllLinks] = useState<string[]>([]);
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set());

  // Carregar links do arquivo JSON
  useEffect(() => {
    const loadLinks = async () => {
      try {
        const response = await fetch("/links.json");
        const data: LinksData = await response.json();
        setAllLinks(data.links);
      } catch (error) {
        console.error("Erro ao carregar links:", error);
        toast.error("Erro ao carregar os links");
      }
    };
    loadLinks();
  }, []);

  // Função para gerar links aleatórios sem repetição
  const generateLinks = () => {
    if (allLinks.length === 0) {
      toast.error("Links não carregados ainda. Tente novamente.");
      return;
    }

    if (quantity > allLinks.length - usedIndices.size) {
      toast.error(`Apenas ${allLinks.length - usedIndices.size} links disponíveis sem repetição`);
      return;
    }

    setIsLoading(true);

    // Simular delay de processamento
    setTimeout(() => {
      const availableIndices: number[] = [];
      for (let i = 0; i < allLinks.length; i++) {
        if (!usedIndices.has(i)) {
          availableIndices.push(i);
        }
      }

      // Embaralhar e pegar os primeiros 'quantity' índices
      const selectedIndices: number[] = [];
      for (let i = 0; i < quantity; i++) {
        const randomIdx = Math.floor(Math.random() * availableIndices.length);
        selectedIndices.push(availableIndices[randomIdx]);
        availableIndices.splice(randomIdx, 1);
      }

      // Atualizar conjunto de índices usados
      const newUsedIndices = new Set(usedIndices);
      selectedIndices.forEach(idx => newUsedIndices.add(idx));
      setUsedIndices(newUsedIndices);

      // Gerar string com os links selecionados
      const links = selectedIndices.map(idx => allLinks[idx]).join("\n");
      setGeneratedLinks(links);
      setIsLoading(false);
      toast.success(`${quantity} link(s) gerado(s) com sucesso!`);
    }, 800);
  };

  const copyToClipboard = () => {
    if (!generatedLinks) {
      toast.error("Nenhum link para copiar");
      return;
    }
    navigator.clipboard.writeText(generatedLinks);
    toast.success("Links copiados para a área de transferência!");
  };

  const downloadLinks = () => {
    if (!generatedLinks) {
      toast.error("Nenhum link para baixar");
      return;
    }
    const element = document.createElement("a");
    const file = new Blob([generatedLinks], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = "spotify-links.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success("Links baixados com sucesso!");
  };

  const resetLinks = () => {
    setUsedIndices(new Set());
    setGeneratedLinks("");
    toast.success("Links resetados! Você pode gerar novos links.");
  };

  return (
    <div 
      className="min-h-screen flex flex-col"
      style={{
        backgroundImage: "url('/images/spotify-hero-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed"
      }}
    >
      {/* Overlay escuro para melhor legibilidade */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none" />
      
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Music className="w-10 h-10 text-[#1DB954]" />
            <h1 
              className="text-5xl md:text-6xl font-bold text-white"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Spotify Premium
            </h1>
          </div>
          <p 
            className="text-lg md:text-xl text-gray-300 mb-2"
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            Gerador de Links Trimensais
          </p>
          <p 
            className="text-sm text-gray-400"
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            Criado por <span className="text-[#1DB954] font-semibold">Vitor</span>
          </p>
        </div>

        {/* Main Card */}
        <Card className="w-full max-w-2xl bg-[#1a1f3a]/95 border-[#2d3748] shadow-2xl backdrop-blur-sm">
          <div className="p-8 md:p-10">
            {/* Input Section */}
            <div className="mb-8">
              <label 
                className="block text-sm font-semibold text-white mb-3"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                Quantidade de Links
              </label>
              <Input
                type="number"
                min="1"
                max={allLinks.length - usedIndices.size}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="bg-[#2d3748] border-[#4a5568] text-white placeholder-gray-500 focus:border-[#1DB954] focus:ring-[#1DB954]"
                placeholder="Digite a quantidade"
              />
              <p className="text-xs text-gray-400 mt-2" style={{ fontFamily: "Inter, sans-serif" }}>
                Links disponíveis: {allLinks.length - usedIndices.size} de {allLinks.length}
              </p>
            </div>

            {/* Generate Button */}
            <Button
              onClick={generateLinks}
              disabled={isLoading || allLinks.length === 0}
              className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-semibold py-3 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              {isLoading ? "Gerando..." : "Gerar Links"}
            </Button>

            {/* Output Section */}
            {generatedLinks && (
              <div className="mt-8 animate-fade-in">
                <label 
                  className="block text-sm font-semibold text-white mb-3"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  Links Gerados
                </label>
                <Textarea
                  value={generatedLinks}
                  readOnly
                  className="bg-[#2d3748] border-[#4a5568] text-white font-mono text-sm h-40 resize-none focus:border-[#1DB954] focus:ring-[#1DB954]"
                  placeholder="Os links aparecerão aqui"
                />
                
                {/* Action Buttons */}
                <div className="flex gap-3 mt-4 flex-wrap">
                  <Button
                    onClick={copyToClipboard}
                    className="flex-1 bg-[#1DB954] hover:bg-[#1ed760] text-black font-semibold py-2 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    <Copy className="w-4 h-4" />
                    Copiar
                  </Button>
                  <Button
                    onClick={downloadLinks}
                    className="flex-1 bg-[#4a5568] hover:bg-[#5a6578] text-white font-semibold py-2 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    <Download className="w-4 h-4" />
                    Baixar
                  </Button>
                  <Button
                    onClick={resetLinks}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 rounded-lg transition-all duration-300"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    Resetar
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Footer Info */}
        <div className="mt-12 text-center text-gray-400 text-sm" style={{ fontFamily: "Inter, sans-serif" }}>
          <p>⚡ Links gerados instantaneamente</p>
          <p className="mt-2">Desenvolvido com ❤️ por Vitor</p>
        </div>
      </div>
    </div>
  );
}
