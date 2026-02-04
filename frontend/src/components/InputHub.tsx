import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Video, Upload, Link, Loader2, Zap, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { InputMode } from "@/types/api";

interface InputHubProps {
  onAnalyze: (data: { type: InputMode; content: string | File }) => void;
  isAnalyzing: boolean;
}

export const InputHub = ({ onAnalyze, isAnalyzing }: InputHubProps) => {
  const [mode, setMode] = useState<InputMode>("text");
  const [textInput, setTextInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (!droppedFile) return;

    if (mode === "video" && droppedFile.type.startsWith("video/")) {
      setFile(droppedFile);
    } else if (mode === "image" && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile);
    }
  }, [mode]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Basic validation per mode
      if (mode === "video" && !selectedFile.type.startsWith("video/")) return;
      if (mode === "image" && !selectedFile.type.startsWith("image/")) return;
      setFile(selectedFile);
    }
  };

  const handleSubmit = () => {
    if (mode === "text" && textInput.trim()) {
      onAnalyze({ type: "text", content: textInput.trim() });
    } else if ((mode === "video" || mode === "image") && file) {
      onAnalyze({ type: mode, content: file });
    }
  };

  const isValid = mode === "text" ? textInput.trim().length > 0 : file !== null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glow-card p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Input Hub</h2>
        
        {/* Mode toggle */}
        <div className="flex gap-1 p-1 rounded-lg bg-muted">
          <button
            onClick={() => setMode("text")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              mode === "text"
                ? "bg-primary text-primary-foreground shadow-lg"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <FileText className="w-4 h-4" />
            Text / Link
          </button>
          <button
            onClick={() => setMode("image")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              mode === "image"
                ? "bg-primary text-primary-foreground shadow-lg"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Image
          </button>
          <button
            onClick={() => setMode("video")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              mode === "video"
                ? "bg-primary text-primary-foreground shadow-lg"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Video className="w-4 h-4" />
            Video / Reel
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {mode === "text" ? (
          <motion.div
            key="text"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-4"
          >
            <div className="relative">
              <Link className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
              <Textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Paste article text, social media post, image caption, or URL to verify..."
                className="min-h-[150px] pl-10 bg-muted/50 border-border/50 focus:border-cyber-blue resize-none"
                disabled={isAnalyzing}
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={mode}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                isDragging
                  ? "border-cyber-blue bg-cyber-blue/10"
                  : file
                  ? "border-success bg-success/5"
                  : "border-border hover:border-muted-foreground"
              }`}
            >
              <input
                type="file"
                accept={mode === "video" ? "video/*" : mode === "image" ? "image/*" : undefined}
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isAnalyzing}
              />
              
              <div className="flex flex-col items-center gap-3">
                <div className={`p-4 rounded-full ${file ? "bg-success/20" : "bg-muted"}`}>
                  <Upload className={`w-8 h-8 ${file ? "text-success" : "text-muted-foreground"}`} />
                </div>
                
                {file ? (
                  mode === "image" && file.type.startsWith("image/") ? (
                    <div className="flex flex-col items-center gap-2">
                      <img src={URL.createObjectURL(file)} alt="preview" className="max-h-40 rounded-md shadow-sm" />
                      <p className="font-medium text-success">{file.name}</p>
                      <p className="text-sm text-muted-foreground">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <>
                      <p className="font-medium text-success">{file.name}</p>
                      <p className="text-sm text-muted-foreground">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </>
                  )
                ) : (
                  <>
                    <p className="font-medium">Drop file here</p>
                    <p className="text-sm text-muted-foreground">
                      {mode === "video" ? "or click to browse • MP4, MOV, WebM" : "or click to browse • PNG, JPG, WebP, HEIC"}
                    </p>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={handleSubmit}
        disabled={!isValid || isAnalyzing}
        className="w-full mt-6 h-12 text-base font-semibold bg-gradient-to-r from-cyber-blue to-cyber-glow hover:opacity-90 transition-opacity"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Zap className="w-5 h-5 mr-2" />
            Start Verification
          </>
        )}
      </Button>
    </motion.div>
  );
};
